// ============================================================
//  BANC — SZENARIO S47 « Der Vorschlag, der aus dem Plan geboren wird »
//  (05.09.2026, correcteur ; mesure d'écran du 05.09, docs/AUTOPILOT/
//  SZENARIEN-100-LAUF/2026-09-05/47.json).
//
//  CE QUE LE MESUREUR A LU À L'ÉCRAN : « VORSCHLÄGE (0) » sur
//  Fahrgemeinschaft ▸ Vorschläge au 07.09.2026, alors qu'un Kasten KW37
//  existait sur `P-S41-BAHNHOF-NORD`. Cause nommée par le mesureur
//  lui-même : l'Unterkunft `P-UK-HAUS-LINDEN` — le Startpunkt attendu —
//  n'était PAS semée. Sans logement ni adresse, `startpunktVon` rend
//  `quelle: "unbekannt"` et §5 range l'homme dans « Adresse prüfen » au
//  lieu de l'escamoter : le moteur s'est tenu à sa doctrine.
//
//  ① LE FAUX ROUGE, MESURÉ : le SOL du scénario semé (l'Unterkunft, les
//     quatre hommes, le permis de Braun, la `-412`), la MÊME analyse rend
//     bien UN Vorschlag, quatre places, Braun au volant. Le « 0 » de
//     l'écran était un manque de sol, pas un défaut du calcul.
//
//  ② LE VRAI DÉFAUT, TROUVÉ EN REMESURANT : **une porte, un détour.**
//     `fgAnalyse` additionnait le détour UNE FOIS PAR TÊTE
//     (`mitfahrer.reduce((s, m) => s + m.umweg)`). Or les trois hommes de
//     `P-UK-HAUS-LINDEN` sont ramassés à UNE seule porte : le conducteur
//     s'y détourne une fois, pas trois. Le code connaissait déjà la
//     notion — `gleicheTuer` met le détour à 0 quand le passager dort chez
//     le CONDUCTEUR — mais ne l'appliquait pas ENTRE passagers. Le défaut
//     mord donc exactement sur le terrain de S47 : conducteur venu
//     d'ailleurs (Braun habite Hannover), passagers derrière une porte
//     commune.
//
//     Chiffré sur le sol de ce banc (Braun→Ziel 38,0 km ; Braun→Linden
//     6,0 km ; Linden→Ziel 41,8 km, donc un détour de 9,8 km) :
//         détour compté      3 × 9,8 = 29,4 km   au lieu de   9,8 km
//         km Fahrgemeinschaft      134,8 km      au lieu de   95,6 km
//         économie annoncée        192,0 km      au lieu de  231,2 km
//         départ recommandé          04:24       au lieu de   04:48
//     39,2 km d'économie perdus sur UN trajet — et ce nombre remonte à la
//     `FgStatistik` (§19.4), où plus personne ne peut le retracer. Les
//     24 minutes, elles, sont l'heure que quatre hommes lisent le matin ;
//     le §12 du fichier exige d'elle qu'elle dise VRAI.
//
//  CE BANC TIENT LES DEUX. Ne pas l'affaiblir : la ligne ② est la seule
//  garde entre le module et un retour du détour par tête.
// ============================================================
import { describe, it, expect } from "vitest";
import { fgAnalyse } from "../logic.js";

const DATUM = "2026-09-07";                 // le lundi de KW37
const BAUSTELLE = "P-S41-BAHNHOF-NORD";
const ZIEL = "Bahnhofplatz 1, 30159 Hannover";
const LINDEN = "Lindenweg 7, 30659 Hannover";
const BRAUN_HAUS = "Podbielskistr. 40, 30177 Hannover";

// Les distances du sol — une matrice fixe, jamais un géocodeur : le banc
// mesure le CALCUL, pas le réseau (logic.js §6, `dist` vient de l'appelant).
const KM = {
  [`${BRAUN_HAUS}|${ZIEL}`]: 38.0,
  [`${BRAUN_HAUS}|${LINDEN}`]: 6.0,
  [`${LINDEN}|${ZIEL}`]: 41.8,
};
const dist = (a, b) => {
  if (!a || !b) return null;
  if (a === b) return 0;
  const v = KM[`${a}|${b}`] ?? KM[`${b}|${a}`];
  return v === undefined ? null : v;
};

const MITARBEITER = [
  { id: "P-MA-BRAUN", name: "Kai Braun", start: BRAUN_HAUS },
  { id: "P-MA-KOWALSKI", name: "Marek Kowalski", start: "" },
  { id: "P-MA-YILMAZ", name: "Hasan Yılmaz", start: "" },
  { id: "P-MA-DUMITRU", name: "Ionuț Dumitru", start: "" },
];

// L'Unterkunft que le mesureur a cherchée en vain à l'écran — trois lits
// occupés du 07 au 18.09, exactement le terrain du scénario.
const UNTERKUENFTE = [{
  id: "P-UK-HAUS-LINDEN", name: "P-UK-HAUS-LINDEN", adresse: LINDEN,
  belegungen: ["P-MA-KOWALSKI", "P-MA-YILMAZ", "P-MA-DUMITRU"].map((maId) => ({
    maId, von: "2026-09-07", bis: "2026-09-18",
  })),
}];

// Règle 7 : Braun est le SEUL des quatre à porter un permis valable ce jour-là.
const FUEHRERSCHEINE = {
  "P-MA-BRAUN": { nummer: "HAN-4711", gueltigBis: "2029-03-12" },
};

const FAHRZEUGE = [{ id: "P-FZ-412", kennzeichen: "P-FZ-HAN-JS-412",
  typ: "auto", sitze: 4, status: "aktiv", verbrauch: 8.5 }];
const ZUORDNUNGEN = [{ mitarbeiterId: "P-MA-BRAUN", fahrzeugId: "P-FZ-412",
  von: "2026-09-01", bis: "2026-09-30" }];

// Le Kasten KW37 que le mesureur a bien trouvé au sol : quatre hommes,
// même chantier, 06:00–14:30.
const EINTRAEGE = MITARBEITER.map((m) => ({
  name: m.name, baustelle: BAUSTELLE, von: "06:00", bis: "14:30", status: "",
}));

const analyse = () => fgAnalyse({
  datum: DATUM, baustelle: BAUSTELLE, baustellenAdr: ZIEL,
  eintraege: EINTRAEGE, mitarbeiter: MITARBEITER, unterkuenfte: UNTERKUENFTE,
  fuehrerscheine: FUEHRERSCHEINE, zuordnungen: ZUORDNUNGEN, fahrzeuge: FAHRZEUGE,
  dist, sperreFn: () => null,
});

describe("S47 — le Vorschlag naît du plan (sol semé)", () => {
  it("① avec le sol du scénario, UN Vorschlag naît : 4 places, Braun au volant", () => {
    const r = analyse();
    expect(r.vorschlaege).toHaveLength(1);
    const v = r.vorschlaege[0];
    expect(v.fahrer.name).toBe("Kai Braun");
    expect(v.plaetze).toBe(4);
    expect(v.mitfahrer.map((m) => m.name).sort())
      .toEqual(["Hasan Yılmaz", "Ionuț Dumitru", "Marek Kowalski"]);
    // §5 : personne n'est escamoté — et personne n'a besoin de l'être ici.
    expect(r.adressePruefen).toHaveLength(0);
    expect(r.alleine).toHaveLength(0);
    expect(r.ohneFahrer).toHaveLength(0);
  });

  it("① le Startpunkt des trois est LU dans l'Unterkunft, jamais écrit par elle", () => {
    const v = analyse().vorschlaege[0];
    for (const m of v.mitfahrer) {
      expect(m.startQuelle).toBe("unterkunft");
      expect(m.unterkunftName).toBe("P-UK-HAUS-LINDEN");
    }
    expect(v.fahrer.startQuelle).toBe("wohnort");
  });

  it("② UNE PORTE, UN DÉTOUR — les trois de Linden ne se paient pas trois fois", () => {
    const v = analyse().vorschlaege[0];
    // Chaque passager porte bien SON détour affiché (9,8 km) …
    for (const m of v.mitfahrer) expect(m.umweg).toBe(9.8);
    // … mais le trajet n'en compte qu'UN : 2 × (38,0 + 9,8) = 95,6 km.
    expect(v.kmFahrgemeinschaft).toBe(95.6);
    // Référence : chacun sa voiture — 2 × (38,0 + 3 × 41,8) = 326,8 km.
    expect(v.kmReferenz).toBe(326.8);
    expect(v.kmErsparnis).toBe(231.2);
  });

  it("② l'heure de départ recommandée se calcule sur UN détour, pas sur trois", () => {
    const v = analyse().vorschlaege[0];
    // 06:00 − (38,0 + 9,8 km à 50 km/h = 57 min) − 15 min de marge = 04:48.
    expect(v.abfahrtEmpfohlen).toBe("04:48");
    expect(v.abfahrtVortag).toBe(false);
  });

  it("② deux portes distinctes comptent, elles, DEUX détours", () => {
    // Le correctif ne doit pas effacer un vrai second arrêt : Dumitru
    // déménage dans une seconde maison, le détour se paie une fois par
    // PORTE — donc deux fois ici.
    const HAUS2 = "Wiesenweg 3, 30659 Hannover";
    const uk2 = [
      { ...UNTERKUENFTE[0], belegungen: UNTERKUENFTE[0].belegungen.slice(0, 2) },
      { id: "P-UK-HAUS-WIESE", name: "P-UK-HAUS-WIESE", adresse: HAUS2,
        belegungen: [{ maId: "P-MA-DUMITRU", von: "2026-09-07", bis: "2026-09-18" }] },
    ];
    const dist2 = (a, b) => {
      if (a === b) return 0;
      if ((a === BRAUN_HAUS && b === HAUS2) || (b === BRAUN_HAUS && a === HAUS2)) return 7.0;
      if ((a === HAUS2 && b === ZIEL) || (b === HAUS2 && a === ZIEL)) return 41.0;
      if ((a === HAUS2 && b === LINDEN) || (b === HAUS2 && a === LINDEN)) return 2.0;
      return dist(a, b);
    };
    const v = fgAnalyse({
      datum: DATUM, baustelle: BAUSTELLE, baustellenAdr: ZIEL,
      eintraege: EINTRAEGE, mitarbeiter: MITARBEITER, unterkuenfte: uk2,
      fuehrerscheine: FUEHRERSCHEINE, zuordnungen: ZUORDNUNGEN, fahrzeuge: FAHRZEUGE,
      dist: dist2, sperreFn: () => null,
    }).vorschlaege[0];
    // Linden : 9,8 km ; Wiese : 7,0 + 41,0 − 38,0 = 10,0 km → 19,8 km en tout.
    expect(v.kmFahrgemeinschaft).toBe(2 * (38.0 + 19.8));
  });
});
