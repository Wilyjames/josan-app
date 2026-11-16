// ============================================================
//  PROJEKTIERUNG · LES TABLEAUX OFFICIELS DES ANNÄHERUNGSSTRECKEN
//
//  Sources (publiques, lues le 16.11.2026) :
//    · DGUV Regel 101-024 « Sicherungsmaßnahmen bei Arbeiten im Gleisbereich
//      von Eisenbahnen » (édition de janvier 2008), Anhang 4.1, 4.2 et 4.3 ;
//    · DGUV Fachbereich AKTUELL FBBAU-004 du 10.05.2024, qui étend l'Anhang
//      4.2 aux vitesses locales de 210 à 300 km/h et aux vitesses de chantier
//      de 140 à 200 km/h, sans changer une seule valeur de l'Anhang 4.2.
//
//  Ce fichier ne porte que des DONNÉES et leur lecture. Les valeurs sont
//  recopiées, pas recalculées : c'est le tableau qui fait foi. Le banc
//  prouve deux choses — que les Anhang 4.1 et 4.3 valent partout
//  v × t / 3,6 arrondi à la dizaine supérieure, et que le tableau des
//  Langsamfahrstellen suit un freinage de 1,6 m/s² à trois cases près, les
//  trois que la règle de 2008 arrondit autrement. La formule sert donc de
//  contre-épreuve à la recopie, jamais de source.
//
//  Règle de lecture (DGUV Regel 101-024, 4.5.9) : pour une vitesse que le
//  tableau ne porte pas, la vitesse immédiatement supérieure ; la
//  Sicherheitsfrist s'arrondit au multiple de 5 supérieur.
// ============================================================

export const QUELLE_4_1 = "DGUV Regel 101-024, Anhang 4.1";
export const QUELLE_4_3 = "DGUV Regel 101-024, Anhang 4.3";
export const QUELLE_4_2 = "DGUV Regel 101-024, Anhang 4.2, erweitert durch FBBAU-004 (10.05.2024)";

/** Les Sicherheitsfristen des tableaux, en secondes. */
export const FRISTEN = Object.freeze([10, 15, 20, 25, 30, 35, 40, 45]);

/** Anhang 4.1 — vitesse non réduite, jusqu'à 200 km/h. */
export const ANHANG_4_1 = Object.freeze({
  kmh: [200, 160, 140, 120, 100, 90, 80, 70, 60, 40, 25],
  meter: [
    [560, 450, 390, 340, 280, 250, 230, 200, 170, 120, 70],
    [840, 670, 590, 500, 420, 380, 340, 300, 250, 170, 110],
    [1120, 890, 780, 670, 560, 500, 450, 390, 340, 230, 140],
    [1390, 1120, 980, 840, 700, 630, 560, 490, 420, 280, 180],
    [1670, 1340, 1170, 1000, 840, 750, 670, 590, 500, 340, 210],
    [1950, 1560, 1370, 1170, 980, 880, 780, 690, 590, 390, 250],
    [2230, 1780, 1560, 1340, 1120, 1000, 890, 780, 670, 450, 280],
    [2500, 2000, 1750, 1500, 1250, 1130, 1000, 880, 750, 500, 320],
  ],
});

/** Anhang 4.3 — vitesse non réduite, grandes vitesses. */
export const ANHANG_4_3 = Object.freeze({
  kmh: [280, 250, 230, 200, 180, 160],
  meter: [
    [780, 700, 640, 560, 500, 450],
    [1170, 1050, 960, 840, 750, 670],
    [1560, 1390, 1280, 1120, 1000, 890],
    [1950, 1740, 1600, 1390, 1250, 1120],
    [2340, 2090, 1920, 1670, 1500, 1340],
    [2730, 2440, 2240, 1950, 1750, 1560],
    [3120, 2780, 2560, 2230, 2000, 1780],
    [3500, 3130, 2880, 2500, 2250, 2000],
  ],
});

/** Les vitesses locales du tableau des Langsamfahrstellen, de gauche à droite. */
export const LA_SPALTEN = Object.freeze([300, 290, 280, 270, 260, 250, 240, 230, 220, 210, 200, 160, 140, 120, 100, 90, 80, 70, 60]);

// Une ligne par Sicherheitsfrist (10 à 45 s), une valeur par vitesse locale à
// partir de 300 km/h ; « 220x16 » = 220 répété seize fois. La ligne s'arrête
// où le tableau s'arrête : à la première vitesse locale qui ne dépasse plus
// celle du chantier.
const ROH={
50:["220x16,210,190,170","390x14,360,340,320,290,250","600x12,590,550,500,470,430,380,340","850x11,820,780,720,640,590,540,480,420","1140x10,1130,1050,980,890,780,720,650,580,500","1470x7,1460,1450,1430,1410,1270,1170,1050,920,840,760,680,590","1840x4,1830,1820,1800,1780,1750,1720,1680,1490,1370,1220,1060,970,870,770,670","2250,2240,2230,2210,2190,2170,2130,2100,2060,2010,1960,1710,1560,1390,1190,1090,980,870,750"],
70:["280x14,260,250,220","480x12,470,440,400,370,340","710x11,700,660,610,540,500,450","990x11,920,860,780,680,620,560","1310x7,1300,1300,1280,1260,1140,1050,940,820,750,670","1670x4,1660,1650,1640,1620,1600,1570,1540,1370,1250,1110,960,870,780","2060,2060,2050,2040,2020,2000,1970,1940,1910,1870,1820,1590,1440,1280,1090,1000,890","2480,2460,2440,2420,2380,2350,2310,2260,2210,2160,2100,1810,1640,1440,1230,1120,1000"],
90:["330x13,320,280","560x10,550,550,530,480,420","820x11,780,720,650,560","1130x9,1120,1100,1000,920,820,700","1470x6,1460,1450,1430,1410,1380,1220,1110,980,840","1860x3,1850,1840,1820,1800,1770,1740,1700,1660,1440,1310,1150,970","2270,2260,2250,2220,2200,2170,2130,2090,2040,1990,1940,1660,1500,1320,1110","2690,2670,2630,2600,2560,2510,2460,2410,2350,2280,2210,1890,1690,1480,1250"],
110:["390x12,370,340","640x11,610,570,500","940x9,930,920,830,760,670","1270x6,1260,1250,1240,1220,1200,1060,960,840","1640x4,1630,1620,1600,1570,1550,1510,1480,1280,1150,1000","2050,2040,2030,2010,1990,1960,1930,1890,1850,1810,1750,1500,1340,1170","2470,2450,2420,2390,2350,2310,2260,2210,2160,2100,2030,1720,1540,1340","2880,2850,2810,2760,2710,2660,2600,2530,2460,2390,2310,1940,1730,1500"],
120:["420x10,410,410,380","680x11,630,580","990x9,980,960,860,770","1340x5,1330,1320,1310,1290,1270,1240,1080,970","1720x3,1710,1700,1680,1660,1630,1600,1560,1520,1300,1160","2140,2130,2110,2090,2060,2030,1990,1950,1900,1850,1800,1520,1360","2560,2530,2500,2460,2420,2380,2320,2270,2210,2140,2070,1740,1550","2970,2930,2890,2840,2780,2720,2660,2590,2510,2430,2350,1970,1750"],
130:["450x10,440,430,390","730x10,720,650,590","1050x7,1040,1030,1020,1000,870,780","1410x4,1400,1390,1380,1360,1340,1310,1280,1090,970","1810,1800,1800,1780,1760,1740,1710,1680,1640,1600,1550,1320,1170","2220,2210,2180,2160,2130,2090,2050,2000,1950,1890,1830,1540,1360","2640,2610,2570,2530,2490,2440,2380,2320,2250,2180,2110,1760,1560","3060,3010,2960,2910,2850,2780,2710,2640,2560,2480,2390,1980,1750"],
140:["470x11,440","770x9,760,750,660","1100x7,1090,1070,1050,1030,880","1480x3,1470,1460,1450,1430,1410,1380,1350,1310,1110","1890,1880,1870,1850,1820,1800,1760,1730,1680,1640,1580,1330","2300,2280,2250,2220,2190,2140,2100,2050,1990,1930,1860,1550","2720,2680,2640,2600,2550,2490,2430,2370,2300,2220,2140,1770","3140,3090,3030,2970,2910,2840,2760,2680,2600,2510,2420,2000"],
150:["500x11,450","810x8,800,790,780,670","1160x5,1150,1140,1130,1110,1080,1060,890","1550,1550,1540,1530,1520,1500,1480,1450,1410,1380,1330,1110","1960,1950,1930,1910,1880,1850,1810,1770,1720,1670,1610,1340","2380,2350,2320,2280,2240,2190,2140,2090,2030,1960,1890,1560","2800,2750,2710,2660,2600,2540,2480,2410,2330,2250,2170,1780","3210,3160,3100,3030,2960,2890,2810,2730,2640,2540,2440,2000"],
160:["530x10,520","850x8,830,820,800","1210x5,1200,1180,1160,1140,1110,1080","1620,1610,1600,1590,1570,1550,1520,1480,1450,1400,1360","2030,2010,1990,1960,1930,1890,1850,1800,1750,1690,1630","2450,2420,2380,2340,2290,2240,2180,2120,2060,1990,1910","2870,2820,2770,2710,2650,2590,2520,2440,2360,2280,2190","3280,3220,3160,3090,3010,2930,2850,2760,2670,2570,2470"],
170:["560x9,550,540","890x7,880,860,840,820","1270x3,1260,1250,1240,1220,1200,1170,1130,1090","1680,1670,1660,1640,1620,1590,1550,1520,1470,1420,1370","2100,2070,2050,2010,1980,1930,1890,1830,1780,1720,1650","2510,2480,2440,2390,2340,2280,2220,2150,2080,2010,1930","2930,2880,2820,2760,2700,2630,2550,2470,2390,2300,2210","3350,3280,3210,3140,3060,2980,2890,2790,2690,2590,2480"],
180:["580x9,570,550","930x6,920,900,880,860,830","1320x3,1310,1300,1280,1250,1220,1190,1150,1110","1740,1730,1710,1680,1660,1620,1580,1540,1490,1440,1380","2160,2130,2100,2060,2020,1970,1920,1860,1800,1730,1660","2570,2530,2490,2430,2380,2320,2250,2180,2110,2020,1940","2990,2940,2870,2810,2740,2660,2580,2500,2410,2320,2220","3410,3340,3260,3180,3100,3010,2920,2820,2720,2610,2500"],
190:["610x8,590,580,560","980x4,970,960,940,920,900,870,840","1380,1370,1370,1350,1330,1310,1280,1240,1210,1160,1110","1800,1780,1750,1730,1690,1650,1610,1560,1510,1450,1390","2210,2180,2140,2100,2050,2000,1940,1880,1820,1750,1670","2630,2580,2530,2480,2410,2350,2280,2200,2120,2040,1950","3050,2990,2920,2850,2780,2700,2610,2520,2430,2330,2220","3460,3390,3310,3230,3140,3040,2940,2840,2730,2620,2500"],
200:["640x6,630,620,610,590","1020x3,1010,1000,990,970,940,910,880","1430,1420,1410,1390,1360,1330,1300,1260,1220,1170","1850,1820,1800,1760,1720,1680,1630,1580,1520,1460","2260,2230,2180,2140,2080,2030,1970,1900,1830,1750","2680,2630,2570,2510,2450,2380,2300,2220,2130,2040","3100,3030,2960,2890,2810,2720,2630,2540,2440,2340","3510,3430,3350,3260,3170,3070,2970,2860,2750,2630"],
};

const auf = (s) => s.split(",").flatMap((t) => { const [w, n] = t.split("x"); return Array(n ? Number(n) : 1).fill(Number(w)); });

/** Anhang 4.2 étendu : vitesse au droit du chantier → lignes par Frist. */
export const LA_TABELLE = Object.freeze(Object.fromEntries(Object.entries(ROH).map(([la, zeilen]) => [la, zeilen.map(auf)])));

/** Les vitesses de chantier que le tableau porte, croissantes. */
export const LA_KMH = Object.freeze(Object.keys(LA_TABELLE).map(Number).sort((a, b) => a - b));

/** Toutes les vitesses des Anhang 4.1 et 4.3, croissantes. */
export const TABELLE_KMH = Object.freeze([...new Set([...ANHANG_4_1.kmh, ...ANHANG_4_3.kmh])].sort((a, b) => a - b));

const naechste = (liste, wert) => liste.find((x) => x >= wert - 1e-9) ?? null;

/** La Frist ramenée à une ligne du tableau : multiple de 5 supérieur. */
export function fristZeile(fristS) {
  const f = Math.ceil((fristS - 1e-9) / 5) * 5;
  return FRISTEN.includes(f) ? f : null;
}

/**
 * Annäherungsstrecke lue dans les Anhang 4.1 et 4.3.
 * @returns {{meter:number, vTabelleKmh:number, fristTabelleS:number, quelle:string} | {fehler:string}}
 */
export function ausTabelle(vKmh, fristS) {
  const v = naechste(TABELLE_KMH, vKmh);
  if (v == null) return { fehler: "geschwindigkeit_ueber_tabelle", vMaxKmh: TABELLE_KMH[TABELLE_KMH.length - 1] };
  const f = fristZeile(fristS);
  if (f == null) return { fehler: "frist_ausserhalb_tabelle" };
  const zeile = FRISTEN.indexOf(f);
  const in41 = ANHANG_4_1.kmh.indexOf(v);
  if (in41 >= 0) return { meter: ANHANG_4_1.meter[zeile][in41], vTabelleKmh: v, fristTabelleS: f, quelle: QUELLE_4_1 };
  return { meter: ANHANG_4_3.meter[zeile][ANHANG_4_3.kmh.indexOf(v)], vTabelleKmh: v, fristTabelleS: f, quelle: QUELLE_4_3 };
}

/**
 * Annäherungsstrecke quand la Langsamfahrstelle ne couvre QUE le chantier :
 * le train arrive à la vitesse locale et freine jusqu'à la vitesse réduite.
 * @param {number} vOrtKmh  vitesse localement autorisée (2.8)
 * @param {number} vLaKmh   vitesse au droit du chantier (2.9)
 */
export function ausLaTabelle(vOrtKmh, vLaKmh, fristS) {
  const la = naechste(LA_KMH, vLaKmh);
  if (la == null) return { fehler: "la_geschwindigkeit_ueber_tabelle", vMaxKmh: LA_KMH[LA_KMH.length - 1] };
  const f = fristZeile(fristS);
  if (f == null) return { fehler: "frist_ausserhalb_tabelle" };
  const zeile = LA_TABELLE[la][FRISTEN.indexOf(f)];
  // Les colonnes vont de 300 km/h vers le bas : la vitesse supérieure la plus
  // proche est la DERNIÈRE colonne qui vaut au moins la vitesse locale.
  let spalte = -1;
  for (let i = 0; i < zeile.length; i += 1) if (LA_SPALTEN[i] >= vOrtKmh - 1e-9) spalte = i;
  if (spalte < 0) return { fehler: "geschwindigkeit_ueber_tabelle", vMaxKmh: LA_SPALTEN[0] };
  return { meter: zeile[spalte], vTabelleKmh: LA_SPALTEN[spalte], vLaTabelleKmh: la, fristTabelleS: f, quelle: QUELLE_4_2 };
}
