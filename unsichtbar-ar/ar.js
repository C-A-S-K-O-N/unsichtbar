/* Unsichtbar · AR
   Pro Station: Papier breitet sich über dem Plakat aus, die Zeichnung zeichnet sich Strich für Strich,
   die Farbe läuft hinein, dann erscheinen Zahlen mit Pfeilen und Zettel mit den Texten.
   Antippen kreist eine Zahl ein und holt ihren Zettel gross nach vorne.
   Texte und Positionen stehen in inhalte.js, Zeiten in index.html unter "Einstellungen". */
(() => {
const T = AFRAME.THREE;
const DEMO = new URLSearchParams(location.search).has('demo');

// ---------- Kleine Animations-Engine ----------
const EASE = {
  linear: k => k,
  outCubic: k => 1 - Math.pow(1 - k, 3),
  inCubic: k => k * k * k,
  inOutCubic: k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
  outBack: k => 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2),
};
let tweens = [];
let now = 0;
const lerp = (a, b, k) => a + (b - a) * k;
const clamp01 = k => Math.max(0, Math.min(1, k));
const rand = (a, b) => a + Math.random() * (b - a);
const tiny = 0.0001;

// update(eased, roh) wird jedes Bild aufgerufen, done() am Schluss. Mit dem tag lassen sich Gruppen stoppen.
function tween(tag, { delay = 0, dur = 600, ease = 'outCubic', update, done }) {
  const tw = { tag, start: now + delay, dur, e: EASE[ease], update, done };
  tweens.push(tw);
  return tw;
}
const later = (tag, delay, fn) => tween(tag, { delay, dur: 1, update() {}, done: fn });
function stopTweens(prefix) { tweens = tweens.filter(t => !t.tag.startsWith(prefix)); }

const tickers = [];
AFRAME.registerComponent('fx-loop', {
  tick(t, dt) {
    now = t;
    for (const tw of tweens.slice()) {
      if (t < tw.start || !tweens.includes(tw)) continue;
      const raw = Math.min(1, (t - tw.start) / tw.dur);
      tw.update(tw.e(raw), raw);
      if (raw >= 1) {
        const i = tweens.indexOf(tw);
        if (i >= 0) tweens.splice(i, 1);
        if (tw.done) tw.done();
      }
    }
    const s = Math.min(dt || 16, 100) / 1000;
    for (const f of tickers) f(t / 1000, s);
  }
});

// ---------- Bewegungssensor: wie ist das Handy gerade gedreht? ----------
const gyro = { q: new T.Quaternion(), ok: false };
{
  const RAD = Math.PI / 180, e = new T.Euler(), qs = new T.Quaternion(), zee = new T.Vector3(0, 0, 1);
  const back = new T.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)); // Kamera schaut aus der Handy-Rückseite
  gyro.listen = () => window.addEventListener('deviceorientation', ev => {
    if (ev.alpha == null) return;
    const orient = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * RAD;
    e.set(ev.beta * RAD, ev.alpha * RAD, -ev.gamma * RAD, 'YXZ');
    gyro.q.setFromEuler(e).multiply(back).multiply(qs.setFromAxisAngle(zee, -orient));
    gyro.ok = true;
  });
}

// ---------- Inhalt folgt dem Plakat, ruhig gehalten ----------
// 1. Das Gyroskop gleicht jede Drehung des Handys sofort aus (zittert nicht).
// 2. Die Bilderkennung korrigiert nur sanft: kleine Abweichungen (Zittern) sehr langsam, grosse schnell.
// Ist das Plakat kurz weg, bleibt der Inhalt dank Gyroskop im Raum stehen.
AFRAME.registerComponent('follow-anchor', {
  schema: { anchor: { type: 'selector' } },
  init() {
    this.p = new T.Vector3(); this.q = new T.Quaternion(); this.s = new T.Vector3();
    this.tp = new T.Vector3(); this.tq = new T.Quaternion(); this.ts = new T.Vector3();
    this.gPrev = new T.Quaternion(); this.d = new T.Quaternion();
    this.hasPrev = false;
    this.el.object3D.matrixAutoUpdate = false;
    this.snap = true;
  },
  tick(t, dt) {
    if (!this.active) return;
    const a = this.data.anchor.object3D;
    const obj = this.el.object3D;
    const useGyro = TRACKING.gyro && gyro.ok;
    // Handy-Drehung seit dem letzten Bild rückgängig machen
    if (useGyro) {
      if (this.hasPrev && !this.snap) {
        this.d.copy(this.gPrev).invert().multiply(gyro.q).invert();
        this.p.applyQuaternion(this.d);
        this.q.premultiply(this.d);
      }
      this.gPrev.copy(gyro.q);
      this.hasPrev = true;
    }
    if (a.visible) {
      a.matrix.decompose(this.tp, this.tq, this.ts);
      if (this.snap) { this.p.copy(this.tp); this.q.copy(this.tq); this.s.copy(this.ts); this.snap = false; }
      else {
        // Wie weit liegt die Erkennung daneben? (in Plakatbreiten bzw. Bogenmass)
        const dist = this.p.distanceTo(this.tp) / Math.max(this.s.x, 1e-6);
        const move = clamp01(Math.max(dist / 0.15, this.q.angleTo(this.tq) / 0.25));
        // Werte gelten für 60 Bilder/s, bei weniger Bildern wird pro Bild entsprechend mehr nachgezogen
        const k60 = lerp(TRACKING.calm, TRACKING.fast, move * move);
        const k = 1 - Math.pow(1 - k60, Math.min(dt || 16.7, 100) / 16.7);
        this.p.lerp(this.tp, k); this.q.slerp(this.tq, k); this.s.lerp(this.ts, k);
      }
      obj.visible = true;
    } else if (!useGyro) {
      // Ohne Bewegungssensor: ausblenden statt am Bildschirm kleben (Video läuft weiter)
      obj.visible = false;
    }
    obj.matrix.compose(this.p, this.q, this.s);
    obj.matrixWorldNeedsUpdate = true;
  }
});

const $ = id => document.getElementById(id);
const hint = $('hint');

// ---------- Blatt mit Zeichnung ----------
// 01-tusche.png: Rot = Tusche, Grün = wann der Strich gezeichnet wird. 01-farbe.jpg: Papier mit Aquarell.
const BLATT_H = 297 / 210;
const RAUSCHEN = `
float zf(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float rau(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(zf(i), zf(i + vec2(1.0, 0.0)), f.x), mix(zf(i + vec2(0.0, 1.0)), zf(i + 1.0), f.x), f.y); }
uniform float uBild; uniform float uWackeln;
vec2 lebendig(vec2 uv) { return uv + (vec2(rau(uv * 16.0 + uBild * 7.3), rau(uv * 16.0 + 40.0 + uBild * 5.1)) - 0.5) * uWackeln; }`;
const VS = `varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const BLATT_FS = `varying vec2 vUv; uniform sampler2D uTusche; uniform sampler2D uFarbe;
uniform float uPapier; uniform float uStrich; uniform float uAqua;` + RAUSCHEN + `
void main() {
  float d = distance(vUv, vec2(0.5)) * 1.25 + (rau(vUv * 5.0) - 0.5) * 0.3 + (rau(vUv * 22.0) - 0.5) * 0.09;
  float papier = smoothstep(d - 0.012, d + 0.012, uPapier * 1.3 - 0.2);
  if (papier < 0.01) discard;
  float w = (1.0 - vUv.y) * 0.75 + rau(vUv * 4.0 + 9.0) * 0.35 + rau(vUv * 19.0) * 0.1;
  float nass = smoothstep(w - 0.05, w + 0.05, uAqua * 1.35 - 0.1);
  vec3 col = mix(vec3(0.965, 0.941, 0.886), texture2D(uFarbe, vUv).rgb, nass);
  vec2 t = texture2D(uTusche, lebendig(vUv)).rg;
  float wann = t.g / max(t.r, 0.02);
  float tusche = t.r * smoothstep(wann - 0.004, wann + 0.004, uStrich * 1.02 - 0.01);
  col = mix(col, vec3(0.114, 0.102, 0.110), tusche);
  gl_FragColor = vec4(col, papier);
}`;
// Zahlen, Pfeile und Kreise: werden von links nach rechts gezeichnet
const ZEICHEN_FS = `varying vec2 vUv; uniform sampler2D uMap; uniform float uT;` + RAUSCHEN + `
void main() {
  vec4 c = texture2D(uMap, lebendig(vUv));
  gl_FragColor = vec4(c.rgb, min(1.0, c.a * 2.0) * smoothstep(vUv.x - 0.03, vUv.x + 0.03, uT * 1.06 - 0.03));
}`;

// Zettel mit Text: ganzes Bild, uT blendet ein
const ZETTEL_FS = `varying vec2 vUv; uniform sampler2D uMap; uniform float uT;` + RAUSCHEN + `
void main() { vec4 c = texture2D(uMap, lebendig(vUv)); gl_FragColor = vec4(c.rgb, c.a * uT); }`;

const scene = document.getElementById('scene');
const loader = new T.TextureLoader();
const uBild = { value: 0 }, uWackeln = { value: WACKELN };
const maps = {}, laden = [];
function bild(name) {
  if (!maps[name]) {
    laden.push(new Promise(fertig => {
      maps[name] = loader.load('zeichnungen/' + name, t => { if (scene.renderer) scene.renderer.initTexture(t); fertig(); }, undefined, fertig);
    }));
    maps[name].anisotropy = 4;
  }
  return maps[name];
}
// Millimeter auf dem Blatt -> Plakat-Einheiten (1 = Plakatbreite)
const mm = (x, y, z) => new T.Vector3((x - 105) / 210, (148.5 - y) / 210, z);

function zeichen(name, x, y, breite, { z = 0.03, grad = 0, spiegeln = false } = {}) {
  const [w, h] = MASSE[name], b = breite / 210;
  const m = new T.Mesh(new T.PlaneGeometry(b, b * h / w), new T.ShaderMaterial({
    uniforms: { uMap: { value: bild(name + '.png') }, uT: { value: 0 }, uBild, uWackeln: { value: WACKELN * 5 } },
    vertexShader: VS, fragmentShader: ZEICHEN_FS, transparent: true, depthWrite: false, side: T.DoubleSide }));
  m.position.copy(mm(x, y, z));
  m.rotation.z = grad * Math.PI / 180;
  if (spiegeln) m.scale.x = -1;
  m.renderOrder = 2;
  return m;
}

// ---------- Zettel mit den Texten, schweben über und unter dem Plakat ----------
const ZETTEL_B = 0.6, ZETTEL_H = ZETTEL_B * 98 / 124;
function zettel(name, platz) {
  const m = new T.Mesh(new T.PlaneGeometry(ZETTEL_B, ZETTEL_H), new T.ShaderMaterial({
    uniforms: { uMap: { value: bild(name + '.webp') }, uT: { value: 0 }, uBild, uWackeln: { value: WACKELN * 0.3 } },
    vertexShader: VS, fragmentShader: ZETTEL_FS, transparent: true, depthWrite: false }));
  const oben = platz < 2, links = platz % 2 === 0;
  m.ruhe = { p: new T.Vector3(links ? -0.315 : 0.315, (oben ? 1 : -1) * (BLATT_H / 2 + 0.05 + ZETTEL_H / 2), 0.07),
             rx: oben ? 0.14 : -0.14, rz: (links ? 1 : -1) * (oben ? 0.03 : -0.025), s: 1 };
  m.vorne = { p: new T.Vector3(0, -0.04, 0.22), rx: 0, rz: 0, s: 1.55 };
  m.jetzt = { p: new T.Vector3(), rx: 0, rz: 0, s: tiny };
  m.renderOrder = 4;
  return m;
}
function setze(m, von, nach, k) {
  m.jetzt.p.lerpVectors(von.p, nach.p, k);
  for (const e of ['rx', 'rz', 's']) m.jetzt[e] = lerp(von[e], nach[e], k);
}
const kopie = o => ({ p: o.p.clone(), rx: o.rx, rz: o.rz, s: o.s });

// ---------- Station aufbauen ----------
function buildStation(st, i) {
  const tag = 'st' + i + ':';
  const root = document.createElement('a-entity');
  root.setAttribute('follow-anchor', 'anchor: #anchor' + i);
  root.setAttribute('visible', 'false');
  scene.appendChild(root);
  const R = root.object3D;
  const taps = [];

  if (DEMO) {   // Im Testmodus das Plakat selbst anzeigen
    const tex = loader.load(st.poster);
    tex.colorSpace = T.SRGBColorSpace;
    R.add(new T.Mesh(new T.PlaneGeometry(1, BLATT_H), new T.MeshBasicMaterial({ map: tex })));
  }

  const U = { uTusche: { value: bild(st.nr + '-tusche.png') }, uFarbe: { value: bild(st.nr + '-farbe.jpg') },
              uPapier: { value: 0 }, uStrich: { value: 0 }, uAqua: { value: 0 }, uBild, uWackeln };
  const blatt = new T.Mesh(new T.PlaneGeometry(1.01, 1.01 * BLATT_H),
    new T.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: BLATT_FS, transparent: true, depthWrite: false }));
  blatt.position.z = 0.006;
  blatt.renderOrder = 1;
  R.add(blatt);

  // Die zwei oberen Zahlen bekommen die Zettel über dem Plakat, die unteren die darunter, links und rechts wie auf dem Blatt
  const reihe = st.facts.map((f, k) => k).sort((a, b) => st.facts[a].zahl[2] - st.facts[b].zahl[2]);
  const plaetze = [reihe.slice(0, 2), reihe.slice(2)].flatMap(r => r.sort((a, b) => st.facts[a].zahl[1] - st.facts[b].zahl[1]));

  const marken = st.facts.map((f, k) => {
    const [name, x, y] = f.zahl, [pn, px, py, pb, grad, spiegeln] = f.pfeil;
    const [w, h] = MASSE[name], breite = 17 * w / h;
    const zahl = zeichen(name, x, y, breite), pfeil = zeichen(pn, px, py, pb, { z: 0.02, grad, spiegeln });
    // lange Zahlen bekommen den flachen, kurze den runden Kreis
    const kreis = w / h > 2 ? zeichen('kreis2', x, y, breite * 1.12, { z: 0.034 }) : zeichen('kreis4', x, y, breite * 1.12, { z: 0.034 });
    if (w / h > 2) kreis.scale.y = 1.45;
    R.add(zahl, pfeil, kreis);
    // unsichtbare, etwas grössere Fläche zum Antippen
    const flaeche = new T.Mesh(new T.PlaneGeometry(Math.max(breite, 26) / 210, 24 / 210),
      new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    flaeche.position.copy(mm(x, y, 0.04));
    R.add(flaeche);
    const z = zettel('notiz-' + (i + 1) + '-' + (k + 1), plaetze.indexOf(k));
    R.add(z);
    const m = { zahl, pfeil, kreis, z, k, bereit: false, offen: false, vorne: false, start: mm(x, y, 0.05) };
    flaeche.tipp = z.tipp = () => { if (m.bereit) antippen(m); };
    taps.push(flaeche, z);
    return m;
  });
  const t = m => m.material.uniforms.uT;

  // Zettel gross nach vorne holen oder zurücklegen
  function bewege(m, vorne) {
    if (m.vorne === vorne) return;
    m.vorne = vorne;
    m.z.renderOrder = vorne ? 6 : 5;
    const von = kopie(m.z.jetzt), nach = vorne ? m.z.vorne : m.z.ruhe;
    stopTweens(tag + 'z' + m.k);
    tween(tag + 'z' + m.k, { dur: 650, ease: 'inOutCubic', update: k => setze(m.z, von, nach, k), done: () => { if (!vorne) m.z.renderOrder = 4; } });
  }
  function antippen(m) {
    const auf = !m.vorne;
    marken.forEach(o => { if (o !== m) bewege(o, false); });
    bewege(m, auf);
    hint.classList.add('hidden');
    if (!m.offen) {
      m.offen = true;
      tween(tag, { dur: 550, ease: 'inOutCubic', update: k => { t(m.kreis).value = k; } });
    }
  }
  st.zurueck = () => marken.forEach(m => bewege(m, false));
  tickers.push(s => {
    if (!st.active) return;
    marken.forEach(({ z, k }) => {   // Zettel schweben ganz leicht
      const j = z.jetzt, ruhig = j.s > 1.2 ? 0.3 : 1;
      z.position.copy(j.p); z.position.y += Math.sin(s * 1.3 + k * 1.7) * 0.006 * ruhig;
      z.rotation.set(j.rx, 0, j.rz + Math.sin(s * 0.9 + k * 2.1) * 0.012 * ruhig);
      z.scale.setScalar(j.s);
    });
  });

  st.root = root; st.tag = tag; st.taps = taps;

  st.reset = () => {
    stopTweens(tag);
    U.uPapier.value = U.uStrich.value = U.uAqua.value = 0;
    marken.forEach(m => {
      m.bereit = m.offen = m.vorne = false; m.z.renderOrder = 4; m.z.jetzt.s = tiny;
      [m.zahl, m.pfeil, m.kreis, m.z].forEach(o => { t(o).value = 0; });
    });
  };

  st.intro = () => {
    const lauf = ([delay, dur], ease, u) => tween(tag, { delay, dur, ease, update: k => { u.value = k; } });
    lauf(TIMING.papier, 'outCubic', U.uPapier);
    lauf(TIMING.tusche, 'linear', U.uStrich);
    lauf(TIMING.farbe, 'linear', U.uAqua);
    marken.forEach((m, k) => {
      const start = TIMING.zahlen[0] + k * TIMING.zahlen[1];
      tween(tag, { delay: start, dur: 600, ease: 'linear', update: v => { t(m.zahl).value = v; } });
      tween(tag, { delay: start + 350, dur: 500, ease: 'inOutCubic', update: v => { t(m.pfeil).value = v; } });
      // der Zettel fliegt von der Zahl an seinen Platz
      const von = { p: m.start, rx: 0, rz: 0, s: 0.1 };
      tween(tag, { delay: start + 500, dur: 900, ease: 'outBack', update: (v, roh) => { setze(m.z, von, m.z.ruhe, v); t(m.z).value = clamp01(roh * 3); }, done: () => { m.bereit = true; } });
    });
  };
}
// Die Linien leben: sechsmal pro Sekunde liegt alles ein kleines bisschen anders, wie bei einem Zeichentrickfilm
tickers.push(s => { uBild.value = Math.floor(s * 6) % 12; });

// ---------- Antippen ----------
const strahl = new T.Raycaster(), punkt = new T.Vector2();
window.addEventListener('click', e => {
  const st = STATIONS.find(s => s.active);
  if (!st || !scene.canvas || e.target.closest('#bar, #demoBar, .screen')) return;
  const r = scene.canvas.getBoundingClientRect();
  punkt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
  strahl.setFromCamera(punkt, scene.camera);
  strahl.far = Infinity;
  const treffer = strahl.intersectObjects(st.taps, false)[0];
  if (treffer) treffer.object.tipp(); else st.zurueck();
});

// ---------- Ablauf ----------
const bar = $('bar'), scanning = $('scanning');
let hintShown = false;

function activate(st) {
  STATIONS.forEach(o => { if (o !== st && o.active) deactivate(o); });
  st.active = true;
  const follow = st.root.components['follow-anchor'];
  follow.snap = true; follow.active = true;
  st.root.setAttribute('visible', 'true');
  st.reset();
  st.intro();
  if (!hintShown) {
    later('hint', TIMING.tipp, () => { if (st.active) { hintShown = true; hint.classList.remove('hidden'); } });
    later('hint', TIMING.tipp + 4500, () => hint.classList.add('hidden'));
  }
}

function deactivate(st) {
  st.active = false;
  clearTimeout(st.timer); st.timer = null;
  stopTweens(st.tag); stopTweens('hint'); hint.classList.add('hidden');
  st.root.components['follow-anchor'].active = false;
  st.root.setAttribute('visible', 'false');
  updateUi();
}

function updateUi(lost) {
  const cur = STATIONS.find(s => s.active);
  if (!cur) { bar.classList.add('hidden'); if (!DEMO) scanning.classList.remove('hidden'); return; }
  scanning.classList.add('hidden');
  $('barTitle').src = 'zeichnungen/' + cur.titleImg + '.png';
  $('barTitle').alt = cur.title;
  $('barLost').textContent = lost ? 'Plakat wieder ins Bild nehmen' : '';
  bar.classList.remove('hidden');
}

function wire() {
  const fx = document.createElement('a-entity');
  fx.setAttribute('fx-loop', '');
  scene.appendChild(fx);
  STATIONS.forEach((st, i) => {
    st.active = false; st.timer = null;
    buildStation(st, i);
    const anchor = $('anchor' + i);
    anchor.addEventListener('targetFound', () => {
      if (st.active) { clearTimeout(st.timer); st.timer = null; }   // nur kurz verloren: einfach weiterlaufen lassen
      else activate(st);
      updateUi(false);
    });
    anchor.addEventListener('targetLost', () => {
      if (!st.active) return;
      updateUi(true);
      clearTimeout(st.timer);
      st.timer = setTimeout(() => deactivate(st), GRACE_MS);
    });
  });
}
// Shader und Bilder einmal vorbereiten, damit beim ersten Erkennen nichts kurz einfriert
function warmup() {
  const r = scene.renderer, cam = scene.camera;
  if (!r || !cam) return;
  const hidden = [];
  scene.object3D.traverse(o => { if (!o.visible) { hidden.push(o); o.visible = true; } });
  try {
    r.compile(scene.object3D, cam);
    if (r.initTexture) scene.object3D.traverse(o => {
      [].concat(o.material || []).forEach(mat => {
        const texs = Object.values(mat).concat(Object.values(mat.uniforms || {}).map(u => u.value));
        texs.forEach(v => { if (v && v.isTexture && !v.isVideoTexture && !(v.image instanceof HTMLVideoElement)) r.initTexture(v); });
      });
    });
  } finally {
    hidden.forEach(o => { o.visible = false; });
  }
}
if (scene.hasLoaded) { wire(); warmup(); } else scene.addEventListener('loaded', () => { wire(); warmup(); });

// ---------- Testmodus ohne Kamera: index.html?demo ----------
let demoIdx = -1, yaw = 0, pitch = 0, tYaw = 0, tPitch = 0;
const demoPos = new T.Vector3(0, 0.06, innerWidth < innerHeight ? -1.95 : -1.8), demoQ = new T.Quaternion(), demoE = new T.Euler(), one = new T.Vector3(1, 1, 1);
function showDemo(i) {
  STATIONS.forEach((st, j) => { if (j !== i) document.getElementById('anchor' + j).object3D.visible = false; });
  demoIdx = i;
  const a = document.getElementById('anchor' + i);
  a.object3D.matrix = new T.Matrix4().compose(demoPos, demoQ, one);
  a.object3D.visible = true;
  a.emit('targetFound');
  document.querySelectorAll('#demoBar button').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
}
function startDemo() {
  document.body.classList.add('demo');
  document.getElementById('demoBar').classList.remove('hidden');
  document.querySelectorAll('#demoBar button').forEach(b => b.addEventListener('click', () => showDemo(+b.dataset.i)));
  window.addEventListener('keydown', e => { if ('123'.includes(e.key)) showDemo(+e.key - 1); });
  // Maus bewegt das Plakat leicht, damit man die Tiefe sieht
  window.addEventListener('pointermove', e => {
    tYaw = (e.clientX / innerWidth - 0.5) * 0.7;
    tPitch = (e.clientY / innerHeight - 0.5) * 0.4;
  });
  tickers.push(() => {
    if (demoIdx < 0) return;
    yaw += (tYaw - yaw) * 0.08; pitch += (tPitch - pitch) * 0.08;
    demoQ.setFromEuler(demoE.set(pitch, yaw, 0));
    document.getElementById('anchor' + demoIdx).object3D.matrix.compose(demoPos, demoQ, one);
  });
  showDemo(0);
}

if (DEMO) $('startBtn').textContent = 'Test ohne Kamera starten';

const status = scanning.querySelector('p'), such = scanning.querySelector('.such');
function showError(detail) {
  $('errorDetail').textContent = detail || '';
  $('error').classList.remove('hidden');
}

$('startBtn').addEventListener('click', async () => {
  // Bewegungssensor: das iPhone fragt danach, das muss direkt im Tipp passieren
  const DOE = window.DeviceOrientationEvent;
  const motion = !TRACKING.gyro || !DOE ? Promise.resolve('aus')
    : DOE.requestPermission ? DOE.requestPermission().catch(() => 'denied') : Promise.resolve('granted');
  motion.then(r => { if (r === 'granted') gyro.listen(); });
  if (DEMO) {
    $('start').classList.add('hidden');
    startDemo();
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showError('Dieser Browser erlaubt hier keine Kamera. Öffne die Seite in Safari (iPhone) oder Chrome (Android) über https.');
    return;
  }
  // Kamera nur EINMAL öffnen und die Verbindung an MindAR weitergeben.
  // (Auf dem iPhone scheitert ein zweites Öffnen kurz nach dem Schliessen.)
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment' } });
  } catch (e) {
    showError('Fehler: ' + e.name + (e.message ? ' (' + e.message + ')' : ''));
    return;
  }
  const md = navigator.mediaDevices, original = md.getUserMedia.bind(md);
  md.getUserMedia = () => { md.getUserMedia = original; return Promise.resolve(stream); };
  $('start').classList.add('hidden');
  scanning.classList.remove('hidden');
  such.classList.add('hidden'); status.classList.remove('hidden');
  scene.addEventListener('arReady', () => { status.classList.add('hidden'); such.classList.remove('hidden'); }, { once: true });
  await Promise.race([Promise.all(laden), new Promise(r => setTimeout(r, 15000))]);   // erst suchen, wenn die Zeichnungen da sind
  const sys = scene.systems['mindar-image-system'];
  sys.start();
  // iPhone: das Kamerabild ausdrücklich stumm schalten und abspielen
  setTimeout(() => {
    const v = sys.video;
    if (!v) return;
    v.muted = true;
    v.play().catch(() => {});
  }, 50);
});

scene.addEventListener('arError', e => {
  showError('Fehler beim Start der Kamera' + (e.detail && e.detail.error ? ': ' + e.detail.error : ''));
});
})();
