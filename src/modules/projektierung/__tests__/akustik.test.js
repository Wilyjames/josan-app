// ============================================================
//  BANC · L'AUDIBILITÉ DU SIGNAL D'AVERTISSEMENT (akustik.js)
//
//  Chaque attendu est recalculé À LA MAIN dans le commentaire qui le précède.
//  Données inventées (siplaFixture.js) ; aucune personne, aucun chantier réel.
// ============================================================
import { describe, it, expect } from "vitest";
import { abgleich, abstandFuerPegel, abstandMax, akustik, AKUSTIK_CODES, katasterZeile, ketteStandorte, maschinenVon, pegelAmOrt, pegelInAbstand, pegelSumme, pegelVerlauf } from "../akustik.js";
import { akustikParameter, HAUS_MASCHINEN_START, KATASTER_MASCHINEN, PARAMETER_AKUSTIK, QUELLEN_AKUSTIK } from "../akustikDaten.js";
import { AKUSTIK_TEXT } from "../hinweisTextAkustik.js";
import { siplaModell } from "../siplaModell.js";
import { planen } from "../logic.js";
import { schulfall } from "./siplaFixture.js";

const W = akustikParameter().werte;
const P = { ...W, eM: 6.5 };
const blatt = (mehr = {}) => ({ blattArt: "warnsystem", schutzgleise: ["ngl1"], warnsignalpegelDbA: 120, warngeber: { gesamt: 2, jeRichtung: 1, abstandM: 30, abdeckungM: 60 }, ...mehr });
const planMit = (b, laengeM = 60) => ({ blaetter: [b], arbeitsstelle: { laengeM, wandernd: false } });
const modellMit = (...maschinen) => ({ abschnitte1: [{ maschinen: maschinen.map(([maschine, dbA]) => ({ anzahl: 1, maschine, dbA })) }] });
const codes = (r) => r.hinweise.map((h) => h.code);

describe("① la source ponctuelle : L(d) = L0 − 20·log10(d/d0)", () => {
  it("120 dB(A) à 1 m, 10 m, 2 m, 100 m", () => {
    expect(pegelInAbstand(120, 1)).toBe(120);
    // 20·log10(10) = 20 → 100
    expect(pegelInAbstand(120, 10)).toBeCloseTo(100, 9);
    // 20·log10(2) = 6,0206 → 113,9794
    expect(pegelInAbstand(120, 2)).toBeCloseTo(113.9794, 4);
    expect(pegelInAbstand(120, 100)).toBeCloseTo(80, 9);
  });
  it("en deçà de d0 le niveau nominal reste ; une entrée absente rend null", () => {
    expect(pegelInAbstand(120, 0.2)).toBe(120);
    expect(pegelInAbstand(null, 5)).toBeNull();
    expect(pegelInAbstand(120, -1)).toBeNull();
  });
  it("les paramètres d0 et k changent la loi (source linéaire : 10 par décade)", () => {
    expect(pegelInAbstand(120, 10, { abnahmeJeDekadeDb: 10 })).toBeCloseTo(110, 9);
    // d0 = 2 m : à 20 m, une décade → 100
    expect(pegelInAbstand(120, 20, { bezugsabstandM: 2 })).toBeCloseTo(100, 9);
  });
  it("la distance qui laisse un niveau donné : 120 → 100 à 10 m", () => {
    expect(abstandFuerPegel(120, 100)).toBeCloseTo(10, 9);
    // 10^(26/20) = 19,9526
    expect(abstandFuerPegel(126, 100)).toBeCloseTo(19.9526, 4);
  });
});

describe("② la somme de plusieurs Warngeber", () => {
  it("deux fois 100 = 103,01 ; 100 et 90 = 100,41", () => {
    // 10·log10(2·10^10) = 100 + 3,0103
    expect(pegelSumme([100, 100])).toBeCloseTo(103.0103, 4);
    // 10·log10(1,1·10^10) = 100 + 0,4139
    expect(pegelSumme([100, 90])).toBeCloseTo(100.4139, 4);
    expect(pegelSumme([])).toBeNull();
  });
  it("au milieu de deux Warngeber : le plus proche seul, ou la somme (+3,01)", () => {
    const st = ketteStandorte(60, 2, 30);
    expect(st).toEqual([15, 45]);
    // d = √(15² + 6,5²) = √267,25 = 16,3478 ; 20·log10 = 24,2692 ; 120 − 24,2692 = 95,7308
    const o = pegelAmOrt(30, st, 120, P);
    expect(o.naechsterDbA).toBeCloseTo(95.7308, 3);
    expect(o.summeDbA).toBeCloseTo(98.7411, 3);
    expect(o.pegelDbA).toBe(o.naechsterDbA);
    expect(pegelAmOrt(30, st, 120, { ...P, summierung: "energetisch" }).pegelDbA).toBeCloseTo(98.7411, 3);
    // Sous un Warngeber : d = e = 6,5 ; 20·log10(6,5) = 16,2583 → 103,7417
    expect(pegelAmOrt(15, st, 120, P).naechsterDbA).toBeCloseTo(103.7417, 3);
  });
  it("la courbe va de 0 à la longueur ; son creux est aux bouts et au milieu", () => {
    const k = pegelVerlauf(60, [15, 45], 120, P);
    expect(k).toHaveLength(61);
    expect(k[0].xM).toBe(0);
    expect(k[60].xM).toBe(60);
    expect(k[0].pegelDbA).toBeCloseTo(95.7308, 3);
    expect(k[30].pegelDbA).toBeCloseTo(95.7308, 3);
    expect(Math.max(...k.map((x) => x.pegelDbA))).toBeCloseTo(103.7417, 3);
  });
});

describe("③ l'écart maximal admissible", () => {
  it("126 dB(A), requis 100 : 2·√(19,9526² − 6,5²) = 37,7 m, borné à 30 m par le diagramme", () => {
    // 19,9526² = 398,107 ; − 42,25 = 355,857 ; √ = 18,864 ; × 2 = 37,728
    expect(abstandMax(126, 100, P)).toEqual({ erreichbar: true, abstandM: 37.7, begrenztM: 30 });
  });
  it("120 dB(A), requis 100 : d = 10 ; 2·√(100 − 42,25) = 15,1 m", () => {
    // √57,75 = 7,5993 ; × 2 = 15,199 → arrondi vers le bas 15,1
    expect(abstandMax(120, 100, P)).toEqual({ erreichbar: true, abstandM: 15.1, begrenztM: 15.1 });
  });
  it("120 dB(A) contre une Stopfmaschine (106 + 3 = 109) : d = 10^(11/20) = 3,55 m < e → inatteignable", () => {
    expect(abstandMax(120, 109, P)).toEqual({ erreichbar: false, abstandM: 0, begrenztM: 0 });
  });
  it("la somme énergétique accorde un écart plus grand que le plus proche seul", () => {
    const s = abstandMax(120, 100, { ...P, summierung: "energetisch" });
    expect(s.erreichbar).toBe(true);
    expect(s.abstandM).toBeGreaterThan(15.1);
    // À cet écart, le niveau au milieu tient juste le requis.
    const st = Array.from({ length: 80 }, (_, i) => (i - 39.5) * s.abstandM);
    expect(pegelAmOrt(0, st, 120, { ...P, summierung: "energetisch" }).pegelDbA).toBeGreaterThanOrEqual(100);
  });
});

describe("④ le modèle contre les exemples écrits de la source", () => {
  it("126/30 m → source 97, modèle 98,73 ; 116/20 m → source 90, modèle 91,47", () => {
    // 126 − 24,2692 − 3 = 98,7308 ; d = √(10² + 6,5²) = 11,9269 ; 20·log10 = 21,5306 ; 116 − 21,5306 − 3 = 91,4694
    const a = abgleich(W);
    expect(a.zeilen.map((z) => [z.pegelDbA, z.abstandM, z.quelleDbA, z.modellDbA, z.abweichungDb])).toEqual([[126, 30, 97, 98.73, 1.73], [116, 20, 90, 91.47, 1.47]]);
    expect(a.maxDb).toBe(1.73);
  });
});

describe("⑤ les données : sources, bornes, liste de la maison vide", () => {
  it("chaque paramètre porte une source ; les valeurs non lues restent vides", () => {
    for (const p of Object.values(PARAMETER_AKUSTIK)) expect(typeof p.quelle).toBe("string");
    expect(PARAMETER_AKUSTIK.ueberStoerschallDb).toMatchObject({ wert: 3, min: 3 });
    expect(PARAMETER_AKUSTIK.bezugsabstandM.wert).toBe(1);
    expect(HAUS_MASCHINEN_START).toEqual([]);
    expect(QUELLEN_AKUSTIK.bgbau_c432.url).toMatch(/^https:\/\/www\.bgbau\.de\//);
    expect(QUELLEN_AKUSTIK.db_stoerschallkataster.url).toMatch(/^https:\/\/www\.dbinfrago\.com\//);
  });
  it("hors bornes : le défaut reste et l'écart sort", () => {
    const r = akustikParameter({ ueberStoerschallDb: 1 }, { abnahmeJeDekadeDb: 15, gibtEsNicht: 4 });
    expect(r.werte.ueberStoerschallDb).toBe(3);
    expect(r.werte.abnahmeJeDekadeDb).toBe(15);
    expect(r.herkunft.abnahmeJeDekadeDb).toBe(2);
    expect(r.verstoesse.map((v) => v.code)).toEqual(["akustik_parameter_ausserhalb", "akustik_parameter_unbekannt"]);
  });
  it("le Störschallkataster : 29 lignes, la Stopfmaschine à 106, pas de confusion avec la Handstopfmaschine", () => {
    expect(KATASTER_MASCHINEN).toHaveLength(29);
    expect(katasterZeile("Stopfmaschine").dbA).toBe(106);
    expect(katasterZeile("Handstopfmaschine").dbA).toBe(108);
    expect(katasterZeile("Schotterpflug").dbA).toBe(113);
    expect(katasterZeile("Messwagen")).toBeNull();
  });
});

describe("⑥ le verdict par feuille", () => {
  it("Zweiwegebagger 91 dB(A), 120 dB(A) tous les 30 m : requis 94, creux 95,73, réserve 1,73 → reicht (à la limite du modèle)", () => {
    const r = akustik(modellMit(["Zweiwegebagger", 91]), planMit(blatt()), undefined);
    expect(r.stoerschallDbA).toBe(91);
    expect(r.erforderlichDbA).toBe(94);
    expect(r.blaetter[0]).toMatchObject({ gleis: "ngl1", pegelDbA: 120, abstandM: 30, anzahl: 2, laengeM: 60, standorte: [15, 45], minPegelDbA: 95.73, reserveDb: 1.73, abstandMaxM: 30, urteil: "reicht" });
    expect(codes(r)).toEqual(["akustik_wahrnehmbarkeitsprobe"]);
  });
  it("92 dB(A) : réserve 0,73 < 1,73 d'écart du modèle → knapp", () => {
    const r = akustik(modellMit(["Bagger", 92]), planMit(blatt()), undefined);
    expect(r.blaetter[0]).toMatchObject({ reserveDb: 0.73, urteil: "knapp" });
    expect(codes(r)).toContain("akustik_knapp");
  });
  it("97 dB(A) : requis 100, réserve −4,27, écart au plus 15,1 m → 60 m / 15 m = 4 Warngeber, 2 de plus", () => {
    const r = akustik(modellMit(["Bandspeicher", 97]), planMit(blatt()), undefined);
    expect(r.blaetter[0]).toMatchObject({ reserveDb: -4.27, abstandMaxM: 15.1, erreichbar: true, zusaetzlich: 2, urteil: "reicht_nicht" });
    const h = r.hinweise.find((x) => x.code === "akustik_signal_reicht_nicht");
    expect(h).toMatchObject({ gleis: "ngl1", abstandM: 30, abstandMaxM: 15.1, zusaetzlich: 2 });
    expect(AKUSTIK_TEXT[h.code](h)).toContain("höchstens 15,1 m");
  });
  it("Stopfmaschine 106 dB(A) : au-dessus de 97, et la chaîne côté champ ne suffit à aucun écart", () => {
    const r = akustik(modellMit(["Stopfmaschine", 106]), planMit(blatt()), undefined);
    expect(r.blaetter[0]).toMatchObject({ urteil: "reicht_nicht", erreichbar: false, abstandMaxM: null, zusaetzlich: null });
    expect(codes(r)).toEqual(["akustik_spitze_ueber_feldkette", "akustik_kollektiv_reicht_nicht", "akustik_wahrnehmbarkeitsprobe"]);
  });
  it("la même machine avec sa propre Warnanlage ne compte plus ; le niveau saisi remplace celui de la feuille", () => {
    const m = modellMit(["Stopfmaschine", 106], ["Zweiwegebagger", 91]);
    const r = akustik(m, planMit(blatt()), { eigeneWarnanlage: { Stopfmaschine: true }, pegelDbA: 126 });
    expect(r.stoerschallDbA).toBe(91);
    // 126 − 24,2692 = 101,7308 ; − 94 = 7,73
    expect(r.blaetter[0]).toMatchObject({ pegelDbA: 126, reserveDb: 7.73, urteil: "reicht" });
  });
  it("le troisième gleis compte pour 100 dB(A) ; une machine saisie s'ajoute", () => {
    const r = akustik(modellMit(["Zweiwegebagger", 91]), planMit(blatt()), { drittesGleis: true, maschinen: [{ name: "Schraubmaschine", dbA: 85 }] });
    expect(r.stoerschallDbA).toBe(100);
    expect(r.maschinen.map((x) => [x.name, x.herkunft, x.dbA, x.katasterDbA])).toEqual([["Zweiwegebagger", "sipla", 91, 91], ["Schraubmaschine", "eingabe", 85, 90]]);
    expect(codes(r)).toContain("akustik_unter_kataster");
  });
  it("rien n'est supposé : sans bruit, sans niveau, sans Warngeber → offen et un Hinweis", () => {
    expect(akustik(modellMit(["Messwagen", 0]), planMit(blatt()), undefined)).toMatchObject({ stoerschallDbA: null, blaetter: [{ urteil: "offen" }] });
    expect(codes(akustik(modellMit(["Messwagen", 0]), planMit(blatt()), undefined))).toEqual(["akustik_maschine_ohne_pegel", "akustik_stoerschall_fehlt"]);
    expect(codes(akustik(modellMit(["Bagger", 91]), planMit(blatt({ warnsignalpegelDbA: null })), undefined))).toEqual(["akustik_pegel_fehlt"]);
    expect(codes(akustik(modellMit(["Bagger", 91]), planMit(blatt({ warngeber: null })), undefined))).toEqual(["akustik_warngeber_fehlen"]);
    expect(akustik(modellMit(["Bagger", 91]), { blaetter: [{ blattArt: "sicherungsposten" }] }, undefined).blaetter).toEqual([]);
    expect(akustik(undefined, undefined, undefined).hinweise).toEqual([]);
  });
  it("chaîne plus courte que l'Arbeitsstelle : seule la zone couverte est jugée, et c'est dit", () => {
    const r = akustik(modellMit(["Bagger", 91]), planMit(blatt(), 200), undefined);
    expect(r.blaetter[0].laengeM).toBe(60);
    expect(r.hinweise.find((h) => h.code === "akustik_kette_kuerzer_als_arbeitsstelle")).toMatchObject({ laengeM: 200, abdeckungM: 60, art: "pruefen" });
  });
  it("un réglage de la maison (marge 5 dB) passe par haus.akustik.parameter", () => {
    const r = akustik(modellMit(["Bagger", 91]), planMit(blatt()), undefined, { haus: { akustik: { parameter: { ueberStoerschallDb: 5 } } } });
    expect(r.erforderlichDbA).toBe(96);
    expect(r.blaetter[0].urteil).toBe("reicht_nicht");
  });
});

describe("⑦ du Sicherungsplan au verdict, d'un trait", () => {
  it("le cas d'école avec une Stopfmaschine : une ligne par feuille de Warnsystem, tous les codes ont une phrase", () => {
    const modell = siplaModell(schulfall({ abschnitt1: { maschinen: [["1", "Stopfmaschine", "106"]] } }));
    const plan = planen(modell);
    const r = akustik(modell, plan, undefined);
    expect(maschinenVon(modell)).toEqual([{ name: "Stopfmaschine", anzahl: 1, herkunft: "sipla", dbA: 106, eigeneWarnanlage: false, katasterDbA: 106 }]);
    expect(r.blaetter).toHaveLength(plan.blaetter.filter((b) => b.blattArt === "warnsystem").length);
    for (const h of r.hinweise) expect(AKUSTIK_TEXT[h.code], h.code).toBeDefined();
  });
  it("chaque code a sa phrase allemande, et chaque phrase son code", () => {
    expect(Object.keys(AKUSTIK_TEXT).sort()).toEqual([...AKUSTIK_CODES].sort());
    for (const c of AKUSTIK_CODES) {
      const t = AKUSTIK_TEXT[c];
      expect(typeof (typeof t === "function" ? t({ parameter: "x", maschine: "y", reserveDb: -1 }) : t)).toBe("string");
    }
  });
});
