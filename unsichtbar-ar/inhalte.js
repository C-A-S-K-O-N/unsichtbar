// ---------- Alle Texte der drei Stationen ----------
// Positionen in Millimetern auf dem Blatt (210 breit, 297 hoch, 0/0 = oben links).
// zahl:  Bild der Zahl (zeichnungen/z-…png) und Mitte x, y
// pfeil: Symbol, Mitte x, y, Breite in mm, Drehung in Grad (gegen den Uhrzeiger), spiegeln
const STATIONS = [
  { nr: '01', title: 'Lithium', titleImg: 't-lithium', poster: 'plakate/web/plakat-01.jpg',
    question: 'Was steckt in deinem Handy?',
    facts: [
      { big: 'über 40 %', text: 'der Lithiumvorkommen der Welt liegen im Salar de Atacama in Chile.', src: 'UMass Amherst',
        more: 'Der Lithiumverbrauch hat sich von 2021 bis 2024 verdoppelt.', moreSrc: 'IEA, via Skillings',
        zahl: ['z-1-1', 24, 122], pfeil: ['pfeil1', 45, 137, 24, -14, false] },
      { big: "2'000 l", text: 'Sole pro Sekunde pumpen die Minen dort aus dem Wüstenboden.', src: 'Danwatch',
        more: 'Im Salar wird mehr Wasser verbraucht, als wieder nachfliesst.', moreSrc: 'UMass Amherst',
        zahl: ['z-1-2', 186, 190], pfeil: ['pfeil2', 153, 181, 26, -8, true] },
      { big: 'bis 95 %', text: 'des Wassers lassen sie verdunsten, um das Lithium zu gewinnen.', src: 'Danwatch',
        more: 'In Toconao wird das Wasser knapp. Auch die Flamingos werden weniger.', moreSrc: 'Grist; NRDC',
        zahl: ['z-1-3', 184, 88], pfeil: ['pfeil4', 163, 103, 21, 8, true] },
      { big: 'über 70 %', text: 'des Kobalts für Akkus kommt aus der DR Kongo, auch aus Kinderarbeit.', src: 'US-Kongress; Theirworld',
        more: 'Laut Cobalt Institute ist der Anteil der Kleinminen 2024 auf unter 2 % gesunken.', moreSrc: 'Cobalt Institute',
        zahl: ['z-1-4', 24, 226], pfeil: ['pfeil1', 47, 213, 28, 6, false] },
    ] },

  { nr: '02', title: 'Fast Fashion', titleImg: 't-fashion', poster: 'plakate/web/plakat-02.jpg',
    question: 'Wer hat deine Kleider gemacht?',
    facts: [
      { big: "2'700 l", text: 'Wasser braucht ein Baumwoll-T-Shirt. So viel trinkst du in drei Jahren.', src: 'Łukasiewicz Institut',
        more: "Für ein Kilo Baumwolle braucht es rund 20'000 Liter Wasser.", moreSrc: 'Łukasiewicz Institut',
        zahl: ['z-2-1', 184, 238], pfeil: ['pfeil1', 163, 219, 28, -4, true] },
      { big: "8'000 l", text: 'Wasser braucht eine einzige Jeans.', src: 'Łukasiewicz Institut',
        more: 'Das sind etwa 50 volle Badewannen.', moreSrc: 'eigene Rechnung, 160 l pro Wanne',
        zahl: ['z-2-2', 26, 218], pfeil: ['pfeil1', 48, 201, 26, 8, false] },
      { big: "1'134", text: 'Menschen starben 2013 beim Einsturz der Textilfabrik Rana Plaza.', src: 'Fashion Revolution; ILO',
        more: "Am 24. April 2013 in Bangladesch. Rund 2'500 Menschen wurden verletzt.", moreSrc: 'ILO',
        zahl: ['z-2-3', 183, 164], pfeil: ['pfeil3', 161, 143, 23, 0, true] },
      { big: '93 %', text: 'der untersuchten Marken zahlen keinen existenzsichernden Lohn.', src: 'Fashion Checker',
        more: 'Existenzsichernd heisst: genug für Essen, Miete, Schule und Arzt.', moreSrc: '',
        zahl: ['z-2-4', 26, 158], pfeil: ['pfeil2', 51, 162, 24, -8, false] },
    ] },

  { nr: '03', title: 'Kakao & Kaffee', titleImg: 't-kakao', poster: 'plakate/web/plakat-03.jpg',
    question: 'Was ist dir deine Schokolade wert?',
    facts: [
      { big: 'über 60 %', text: "des Kakaos weltweit kommt aus Côte d'Ivoire und Ghana.", src: "Tony's Chocolonely",
        more: 'Die Schokoladenindustrie macht über 130 Milliarden Dollar Umsatz.', moreSrc: 'Pulitzer Center',
        zahl: ['z-3-1', 189, 164], pfeil: ['pfeil4', 158, 181, 26, -22, true] },
      { big: '6 %', text: 'vom Preis einer Milchschokolade bekommen die Kakaobauern.', src: 'Walk Free',
        more: 'Die Hersteller bekommen 33 %, also mehr als fünfmal so viel. In der Zeichnung ist es 1 von 16 Stücken.', moreSrc: 'Walk Free',
        zahl: ['z-3-2', 20, 134], pfeil: ['pfeil1', 41, 143, 22, -10, false] },
      { big: '1,56 Mio.', text: "Kinder arbeiten im Kakaoanbau in Ghana und Côte d'Ivoire.", src: 'Pulitzer Center',
        more: 'Die Zahl stammt von der Schweizer Plattform für nachhaltigen Kakao.', moreSrc: 'Pulitzer Center',
        zahl: ['z-3-3', 105, 266], pfeil: ['pfeil3', 78, 244, 21, 0, true] },
      { big: '7 bis 15 %', text: 'vom Preis einer Tasse Kaffee gehen an die Bauern.', src: 'University of Melbourne',
        more: 'Der grösste Teil bleibt bei Handel, Rösterei und Café.', moreSrc: 'University of Melbourne',
        zahl: ['z-3-4', 185, 42], pfeil: ['pfeil4', 170, 60, 16, 0, true] },
    ] },
];
