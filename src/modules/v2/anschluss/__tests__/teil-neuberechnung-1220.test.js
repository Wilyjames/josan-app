// ============================================================
//  V2 · concept:v2_teil_neuberechnung_1220 (C3 ordre n°70, lot 2, 20.12.2026) — concept 16.4 l. 1244 : « ne recalculer que
//  les objets potentiellement modifiés et réutiliser les calculs stables pour une même version des données ».
//  ① clé AN : après un premier calcul (état A), un nouvel état B ne relance QUE les moteurs de domaine dont l'entrée a changé ;
//     le résultat est IDENTIQUE, à l'octet, au recalcul complet de B sur les mêmes données (lauf, v2Lage, Wochenplan,
//     Vergleich, Krise) ; une entrée illisible ou la carte des clés changée → tout est recalculé ;
//  ② clé AUS (absente, « aus », « AN », « », lecteur qui lève) : la référence = le même calcul, clé ABSENTE, dans le même
//     processus (aucun git, aucun fichier) ; égalité À L'OCTET ; rien n'est gardé ; l'appel de gesamtPruefen est celui d'avant ;
//     contre-épreuves.
//  Aucune écriture : calcul pur. Données INVENTÉES (_echtWelt.js, et une copie en ligne des données de la scène « voll »).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { echtStand } from "./_echtWelt.js";
import { lauf, echterPlan, echterVergleich, echteKrise, _laufLeeren, _laufZaehler } from "../echt.js";
import { v2Lage } from "../lage.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../werkzeugTor.js";
import { gesamtPruefen } from "../../szenario/gesamt.js";
import { V2_TEIL_NEUBERECHNUNG, teilNeuberechnungAn, teilStand, teilRechner, teilOption, genau, _teilLeeren } from "../teilRechnen1220.js";

const K = V2_TEIL_NEUBERECHNUNG;
const H = "2026-12-16";
const opt = { heute: H };
const AUS = [{ [K]: "aus" }, { [K]: "AN" }, { [K]: "" }];
// la carte de l'app est une copie GELÉE (backendFlag.js karteKopie) : le banc fait de même ; `offen` = une carte non gelée
const karte = (k) => { const f = Object.freeze({ ...k }); schalterLeserSetzen(() => f); };
const offen = (k) => { const f = { ...k }; schalterLeserSetzen(() => f); };
const WIRFT = () => schalterLeserSetzen(() => { throw new Error("x"); });

// la scène « voll » (domaenen-alle) recopiée : Fahrzeug, Unterkunft, Material, Büro
const FUHRPARK = (kennzeichen = "XX-1", status = "verfuegbar") => ({ fahrzeuge: [{ id: "F1", kennzeichen, status, sitze: 5, tuevBis: "2027-06-30" }],
  zuordnungen: [{ id: "z1", fahrzeugId: "F1", mitarbeiterId: "e05", von: "2026-12-17", bis: "2026-12-17" }] });
const HAEUSER = (plaetze = 1) => [{ id: "H1", name: "Haus Ost", baustelle: "Ost", plaetze, status: "Aktiv", belegungen: [] }];
const MATERIAL = (bestand = 1, name = "Funkgerät") => ({ inventar: [{ id: "A1", name, bestand }], bewegungen: [] });
const PLAN_BUERO = { funktionen: [{ funktion_id: "f1", name: "Disposition", zellen: { "2026-12-14": { art: "gehalten", traeger: [] }, "2026-12-15": { art: "ungedeckt", traeger: [] } } }], raenge: [], fenster: [] };
const WERKZEUGE = { materialVerlauf: () => [{ wi: 0, bi: 0, mi: 0, tag: "KW51-2026", dtag: 0, dateIso: "2026-12-14", name: "Funkgerät", menge: 2, artikelId: "A1", baustelle: "Nord" }],
  artikelStand: () => ({ imLager: 1, jeBaustelle: {}, defekt: 0, bestand: 1 }), fahrzeugNutzungssperre: () => null };
const voll = (o = {}) => echtStand({ fuhrpark: FUHRPARK(), unterkuenfte: HAEUSER(), material: MATERIAL(), vertretungsplan: PLAN_BUERO, ...o });
const ohneE05 = () => { const s = voll(); s.verf = { ...s.verf, e05: { "2026-12-14": "nein", "2026-12-15": "nein", "2026-12-16": "nein", "2026-12-17": "nein" } }; return s; };

// les changements : B part de A ; chacun touche UN domaine (ou aucun)
const FAELLE = {
  gleich: { a: voll, b: voll },
  fahrzeug: { a: voll, b: () => voll({ fuhrpark: FUHRPARK("XX-1", "werkstatt") }) },
  material: { a: voll, b: () => voll({ material: MATERIAL(1, "Kabeltrommel") }) },
  bestandOhneWirkung: { a: voll, b: () => voll({ material: MATERIAL(0) }) },   // le stock passe par l'outil artikelStand : l'entrée du moteur ne change pas
  betten: { a: voll, b: () => voll({ unterkuenfte: HAEUSER(2) }) },
  personal: { a: voll, b: ohneE05 },
  alles: { a: () => echtStand(), b: voll },
};

/** Tout ce que les écrans lisent du calcul de l'état S (chaînes). */
const bild = (S) => {
  const l = lauf(S, opt);
  return JSON.stringify({ g: l.g, a: l.a, welt: l.welt, pruef: l.pruef, woche: [...l.woche], buero: l.buero, v1: l.v1, von: l.von, bis: l.bis, gelesen: l.gelesen,
    lage: v2Lage(S, opt), plan: echterPlan(S, opt), vergleich: echterVergleich(S, opt), krise: echteKrise(S, opt) });
};
/** Le recalcul COMPLET de B (clé absente, rien en mémoire). */
const ganz = (f) => { karte({}); _laufLeeren(); return bild(f.b()); };
/** Clé `k` : A est calculé d'abord, puis B. */
const nachA = (k, f) => { karte(k); _laufLeeren(); lauf(f.a(), opt); const b = bild(f.b()); return b; };

beforeEach(() => { _laufLeeren(); _werkzeugeLeeren(); v2WerkzeugeSetzen(WERKZEUGE); karte({}); });
afterEach(() => { schalterLeserSetzen(null); _werkzeugeLeeren(); _laufLeeren(); });

describe("① clé AN : seuls les domaines touchés sont recalculés ; le résultat = le recalcul complet, à l'octet", () => {
  it("clé concept:v2_teil_neuberechnung_1220, AUS par défaut", () => {
    expect(K).toBe("concept:v2_teil_neuberechnung_1220");
    expect(teilNeuberechnungAn()).toBe(false);
    for (const k of AUS) { karte(k); expect(teilNeuberechnungAn()).toBe(false); }
    WIRFT(); expect(teilNeuberechnungAn()).toBe(false);
    karte({ [K]: "an" }); expect(teilNeuberechnungAn()).toBe(true);
  });
  it("le PREMIER calcul (rien en mémoire) : tout est calculé, résultat = complet", () => {
    for (const [n, f] of Object.entries(FAELLE)) {
      const R = ganz(f);
      karte({ [K]: "an" }); _laufLeeren();
      expect(bild(f.b()), n).toBe(R);
    }
  });
  for (const [n, f] of Object.entries(FAELLE)) {
    it(`A → B « ${n} » : identique au recalcul complet de B, à l'octet`, () => {
      const R = ganz(f);
      expect(nachA({ [K]: "an" }, f)).toBe(R);
    });
  }
  it("ce qui est recalculé et ce qui est repris, cas par cas", () => {
    const st = {};
    for (const [n, f] of Object.entries(FAELLE)) {
      karte({ [K]: "an" }); _laufLeeren(); lauf(f.a(), opt); lauf(f.b(), opt);
      st[n] = teilStand();
    }
    const D = ["personal", "fahrzeug", "betten", "material"];
    const nur = (...neu) => ({ neu, uebernommen: D.filter((d) => !neu.includes(d)) });
    expect(st).toEqual({
      gleich: nur(), fahrzeug: nur("fahrzeug"), material: nur("material"), bestandOhneWirkung: nur(), betten: nur("betten"),
      personal: nur("personal", "fahrzeug"),   // l'équipe change : le véhicule (qui dépend des équipes) est refait aussi
      alles: nur("fahrzeug", "betten", "material"),   // le personnel n'a pas changé : son calcul est repris
    });
    expect(st.personal.neu).toContain("personal");
  });
  it("la carte des clés change entre A et B (nouvel objet) : tout est recalculé ; résultat = complet", () => {
    const f = FAELLE.gleich;
    const R = (() => { karte({ "concept:v2_x_1220": "an" }); _laufLeeren(); return bild(f.b()); })();
    karte({ [K]: "an" }); _laufLeeren(); lauf(f.a(), opt);
    karte({ [K]: "an", "concept:v2_x_1220": "an" });
    expect(bild(f.b())).toBe(R);
    karte({ [K]: "an" }); _laufLeeren(); lauf(f.a(), opt);
    karte({ [K]: "an" }); lauf(f.b(), opt);
    expect(teilStand()).toEqual({ neu: ["personal", "fahrzeug", "betten", "material"], uebernommen: [] });
  });
  it("une carte NON gelée (elle pourrait changer sur place) : rien n'est repris ; résultat = complet", () => {
    for (const [n, f] of Object.entries(FAELLE)) {
      const R = ganz(f);
      offen({ [K]: "an" }); _laufLeeren(); lauf(f.a(), opt);
      expect(bild(f.b()), n).toBe(R);
      offen({ [K]: "an" }); _laufLeeren(); lauf(f.a(), opt); lauf(f.b(), opt);
      expect(teilStand().uebernommen, n).toEqual([]);
    }
  });
  it("aucune clé n'est lue pour décider (la carte est comparée par identité)", () => {
    const lese = new Set();
    const f = Object.freeze({ [K]: "an", "concept:v2_x_1220": "an" });
    const p = new Proxy(f, { get: (o, x) => { if (typeof x === "string") lese.add(x); return o[x]; } });
    schalterLeserSetzen(() => p); _laufLeeren();
    const T = teilRechner();
    T("personal", { a: 1 }, (x) => x.a); T("personal", { a: 1 }, (x) => x.a);
    expect(teilStand()).toEqual({ neu: ["personal"], uebernommen: ["personal"] });
    expect([...lese]).toEqual([]);
  });
  it("une entrée illisible (cycle) : le moteur tourne, rien n'est gardé ; les fonctions se comparent par identité", () => {
    karte({ [K]: "an" });
    const T = teilRechner();
    const zyk = { a: 1 }; zyk.selbst = zyk;
    let n = 0; const motor = (x) => { n += 1; return { x: x.a }; };
    expect(T("personal", zyk, motor)).toEqual({ x: 1 });
    expect(T("personal", zyk, motor)).toEqual({ x: 1 });
    expect(n).toBe(2);
    expect(teilStand()).toEqual({ neu: ["personal", "personal"], uebernommen: [] });
    const f1 = () => 1, f2 = () => 1;
    expect(genau({ f: f1 })).toBe(genau({ f: f1 }));
    expect(genau({ f: f1 })).not.toBe(genau({ f: f2 }));
    expect(genau({ a: undefined })).not.toBe(genau({}));
    expect(genau([NaN, -0, Infinity])).not.toBe(genau([null, 0, null]));
    expect(genau(new Set([1]))).not.toBe(genau([1]));
  });
  it("aucune écriture : le calcul ne touche pas l'état lu", () => {
    karte({ [K]: "an" });
    const S = voll(); const vor = JSON.stringify(S);
    lauf(voll(), opt); lauf(S, opt);
    expect(JSON.stringify(S)).toBe(vor);
  });
});

describe("② clé AUS = la référence (clé ABSENTE), à l'octet", () => {
  it("lauf + écrans, A puis B : AUS (« aus », « AN », « », lecteur qui lève) = la référence, dans chaque cas", () => {
    for (const [n, f] of Object.entries(FAELLE)) {
      const R = nachA({}, f);
      for (const k of AUS) expect(nachA(k, f), `${n} ${JSON.stringify(k)}`).toBe(R);
      WIRFT(); _laufLeeren(); lauf(f.a(), opt);
      expect(bild(f.b()), `${n} lecteur qui lève`).toBe(R);
    }
  });
  it("AUS : rien n'est gardé ni repris ; chaque calcul neuf passe par les moteurs (même compte qu'avant)", () => {
    for (const k of [{}, ...AUS]) {
      karte(k); _laufLeeren();
      lauf(voll(), opt); lauf(voll(), opt);
      expect(teilStand()).toEqual({ neu: [], uebernommen: [] });
      expect(_laufZaehler()).toBe(2);
      expect(teilOption()).toEqual({});
    }
  });
  it("gesamtPruefen : sans option, avec {} et avec { teil: null } → la même sortie à l'octet", () => {
    karte({}); _laufLeeren();
    const w = lauf(voll(), opt).welt;
    const R = JSON.stringify(gesamtPruefen(w));
    expect(JSON.stringify(gesamtPruefen(w, {}))).toBe(R);
    expect(JSON.stringify(gesamtPruefen(w, { teil: null }))).toBe(R);
    expect(JSON.stringify(gesamtPruefen(w, { teil: teilRechner() }))).toBe(R);
  });
  it("contre-épreuves : un octet changé rougit ; deux états différents ne donnent pas le même calcul", () => {
    const R = ganz(FAELLE.fahrzeug);
    expect(R + " ").not.toBe(R);
    expect(ganz(FAELLE.gleich)).not.toBe(R);
  });
});
