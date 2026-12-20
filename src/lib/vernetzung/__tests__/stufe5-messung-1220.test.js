// ============================================================
//  CONCEPT V2 · §14.6 niveau 5 (C3 20.12.2026, clé concept:v2_stufe5_messung_1220) — banc du lot.
//   ① clé AUS (absente = RÉFÉRENCE calculée ici, dans le même processus ; "aus", "AN", "1", true) : même résultat à l'octet
//      (JSON) et mêmes appels aux portes, niveaux 0 à 5, plusieurs Bereiche et plafonds — le niveau 5 reste plafonné à 4.
//   ② clé AN, niveau 5 disponible : l'ordre au serveur est EXACTEMENT celui de la référence (p_stufe 4), version antérieure,
//      mesure avant / après en lecture seule ; aucune autre porte appelée.
//   ③ refus : Projekte (jamais), Bereich inconnu, Bereich hors liste fermée, Kette, geste ou appelant plafonné, seuil hors bornes.
//   ④ illisible → « nicht gemessen », jamais 0 inventé.
//  Serveur simulé (mêmes états que la migration 20261217120400). Données de banc, aucune donnée de prod. UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { gesteRegistrieren, _bancGestenLeeren } from "../gesten.js";
import { stufeHandeln } from "../ausfuehren.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { STUFE5_SCHALTER, STUFE5_TEXT, STUFE5_BEREICHE, NICHT_GEMESSEN, stufe5An, stufe5Pruefen, messungZaehlen, stufe5Messen } from "../stufe5.js";

const SCHREIBEN = ["anlegen", "ja", "nein", "erledigt", "rueckgaengig", "rueckReservieren", "rueckAbschliessen"];
function server(vorab = []) {
  const db = []; let n = 0; const aufrufe = [];
  for (const v of vorab) db.push({ ...v });
  const p = {
    db, aufrufe,
    anlegen: vi.fn(async (a) => { aufrufe.push(["anlegen", a]); n += 1;
      const z = { id: `auftrag-${n}`, schluessel: a.p_schluessel, geste: a.p_geste, ablauf: a.p_ablauf, stufe: a.p_stufe,
        status: { 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" }[a.p_stufe] };
      db.push(z); return { ...z, neu: true }; }),
    lesen: vi.fn(async (a = {}) => { aufrufe.push(["lesen", a]); return db.filter((x) => !a.p_status || a.p_status.includes(x.status)).map((x) => ({ ...x })); }),
  };
  for (const k of SCHREIBEN.slice(1)) p[k] = vi.fn(async () => { aufrufe.push([k]); return { fehler: true, code: "banc" }; });
  return p;
}
const VOLL = { entwurf: (ctx) => ({ tage: ctx.tage ?? 3 }), ausfuehren: async () => ({ ok: 1 }), rueckgaengig: async () => {} };
function gesten() {
  gesteRegistrieren({ id: "b.plan", ablauf: "B.plan", text: "Plan-Geste", ...VOLL });
  gesteRegistrieren({ id: "b.projekte", ablauf: "D2.anschlaege.erinnern", text: "Projekte-Geste", ...VOLL });   // Bereich projekte (domaenen.gen.js)
  gesteRegistrieren({ id: "b.terrain", ablauf: "D1.ma-einreichen.antragEinreichen", text: "Terrain-Geste", ...VOLL, einspruchStunden: 48 });
  gesteRegistrieren({ id: "b.geld", ablauf: "D4.smart.bilanzWochenbild", text: "Geld-Geste", ...VOLL });
  gesteRegistrieren({ id: "b.unbekannt", ablauf: "B.unbekannt", text: "Unbekannt", ...VOLL });
  gesteRegistrieren({ id: "b.ohneRueck", ablauf: "B.plan", text: "Ohne Rückweg", entwurf: VOLL.entwurf, ausfuehren: VOLL.ausfuehren });
  gesteRegistrieren({ id: "b.deckel4", ablauf: "B.plan", text: "Gedeckelt", ...VOLL, deckel: 4, deckelGrund: "Akt" });
}
const ABLAUF_DOMAENE = { "B.plan": "plan" };
const quellen = (stufe, extra = {}) => ({ ablauf: { "B.plan": stufe, "D2.anschlaege.erinnern": stufe, "D1.ma-einreichen.antragEinreichen": stufe,
  "D4.smart.bilanzWochenbild": stufe, "B.unbekannt": stufe }, ablaufDomaene: ABLAUF_DOMAENE, ...extra });
const VERN = (k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER].includes(k);
const schluesselKarte = (wert) => (wert === undefined ? null : () => ({ [STUFE5_SCHALTER]: wert }));

async function lauf(eingabe, q, wert, vorab = []) {
  schalterLeserSetzen(schluesselKarte(wert));
  const S = server(vorab);
  const r = await stufeHandeln(eingabe, q, S);
  return { r, S, json: JSON.stringify(r), aufrufe: JSON.stringify(S.aufrufe) };
}

beforeEach(() => { _bancGestenLeeren(); gesten(); vernetzungLeserKarteSetzen(VERN); });
afterEach(() => { _bancGestenLeeren(); vernetzungLeserKarteSetzen(null); schalterLeserSetzen(null); });

const FAELLE = [];
for (const geste of ["b.plan", "b.projekte", "b.terrain", "b.geld", "b.unbekannt", "b.ohneRueck", "b.deckel4"])
  for (const stufe of [0, 1, 2, 3, 4, 5])
    for (const extra of [{}, { deckel: 4 }, { ausgeloestVon: "B.plan" }]) FAELLE.push({ geste, stufe, extra });

describe("① clé AUS : identique à la référence (clé absente), à l'octet", () => {
  it(`${FAELLE.length} cas × 4 valeurs ≠ "an" : même JSON, mêmes appels`, async () => {
    let n = 0;
    for (const { geste, stufe, extra } of FAELLE) {
      const e = { geste, schluessel: `k-${geste}-${stufe}`, ...extra };
      const ref = await lauf(e, quellen(stufe), undefined);
      for (const wert of ["aus", "AN", "1", true]) {
        const x = await lauf(e, quellen(stufe), wert);
        expect(x.json, `${geste} ${stufe} ${wert}`).toBe(ref.json);
        expect(x.aufrufe).toBe(ref.aufrufe);
        n += 1;
      }
    }
    expect(n).toBe(FAELLE.length * 4);
  });
  it("référence : le niveau 5 réglé agit comme le 4 (plafond d'aujourd'hui), aucune lecture de mesure", async () => {
    const ref = await lauf({ geste: "b.plan", schluessel: "k5" }, quellen(5), undefined);
    expect(ref.r).toMatchObject({ lief: true, stufe: 4, effekt: "einspruch_frist" });
    expect(ref.r.stufe5).toBeUndefined();
    expect(ref.S.lesen).not.toHaveBeenCalled();
    expect(ref.S.anlegen.mock.calls[0][0].p_stufe).toBe(4);
    expect(stufe5An()).toBe(false);
  });
  it("clé AN mais niveau < 5 : identique à la référence (aucun contrôle, aucune lecture)", async () => {
    for (const stufe of [0, 1, 2, 3, 4]) {
      const e = { geste: "b.plan", schluessel: `u${stufe}` };
      const ref = await lauf(e, quellen(stufe), undefined);
      const x = await lauf(e, quellen(stufe), "an");
      expect(x.json).toBe(ref.json); expect(x.aufrufe).toBe(ref.aufrufe);
    }
  });
});

describe("② clé AN, niveau 5 disponible", () => {
  it("ordre au serveur identique à la référence (p_stufe 4), version antérieure, mesure avant / après, aucune autre écriture", async () => {
    const vorab = [{ id: "alt-1", geste: "b.plan", status: "ausgefuehrt" }, { id: "alt-2", geste: "b.plan", status: "einspruch" }, { id: "alt-3", geste: "b.andere", status: "fehler" }];
    const e = { geste: "b.plan", schluessel: "k5", ctx: { tage: 2 } };
    const ref = await lauf(e, quellen(5), undefined, vorab);
    const x = await lauf(e, quellen(5), "an", vorab);
    expect(x.S.anlegen.mock.calls).toEqual(ref.S.anlegen.mock.calls);
    expect(x.S.anlegen.mock.calls[0][0]).toEqual({ p_geste: "b.plan", p_ablauf: "B.plan", p_schritt: null, p_entwurf: { tage: 2 }, p_stufe: 4, p_schluessel: "k5", p_einspruch_stunden: 24 });
    for (const k of SCHREIBEN.slice(1)) expect(x.S[k]).not.toHaveBeenCalled();
    expect(x.S.aufrufe.map((a) => a[0])).toEqual(["lesen", "anlegen", "lesen"]);
    expect(x.S.lesen.mock.calls).toEqual([[{}], [{}]]);
    const { stufe5, ...rest } = x.r;
    expect(JSON.stringify(rest)).toBe(ref.json);
    expect(stufe5).toEqual({
      stufe: 5, verfuegbar: true, gruende: [], bereich: "plan",
      schwellen: [{ name: "Einspruchsfrist", wert: 24, einheit: "Std.", min: 1, max: 168, imRahmen: true }],
      vorVersion: { stufe: 4, einspruchStunden: 24, quelle: "ablauf" },
      anpassung: STUFE5_TEXT.anpassung, server: STUFE5_TEXT.server,
      messung: {
        vorher: { gesamt: 2, jeStatus: { ausgefuehrt: 1, einspruch: 1 }, grundlage: "letzte 200 Aufträge" },
        nachher: { gesamt: 3, jeStatus: { ausgefuehrt: 1, einspruch: 1, einspruch_frist: 1 }, grundlage: "letzte 200 Aufträge" },
      },
    });
  });
  it("Bereich lu dans domaenen.gen.js (terrain), seuil propre du geste (48 Std.)", async () => {
    const x = await lauf({ geste: "b.terrain", schluessel: "t5" }, quellen(5), "an");
    expect(x.r.stufe5).toMatchObject({ verfuegbar: true, bereich: "terrain", vorVersion: { einspruchStunden: 48 } });
    expect(x.r.stufe5.schwellen[0]).toMatchObject({ wert: 48, imRahmen: true });
    expect(x.S.anlegen.mock.calls[0][0]).toMatchObject({ p_stufe: 4, p_einspruch_stunden: 48 });
  });
  it("liste fermée : Projekte, paie, argent n'y sont pas", () => {
    expect(STUFE5_BEREICHE).toEqual(["plan", "terrain", "ln", "res", "komm", "verw", "netz", "notation"]);
    expect(STUFE5_BEREICHE.includes("projekte")).toBe(false);
    expect(STUFE5_BEREICHE.includes("geld")).toBe(false);
  });
});

describe("③ refus : aucun effet de niveau 5, ordre identique à la référence", () => {
  const FALL = [
    ["Projekte (domaenen.gen.js)", { geste: "b.projekte" }, quellen(5), STUFE5_TEXT.projekte],
    ["Projekte (ablaufDomaene donné)", { geste: "b.plan" }, quellen(5, { ablaufDomaene: { "B.plan": "projekte" } }), STUFE5_TEXT.projekte],
    ["Bereich inconnu", { geste: "b.unbekannt" }, quellen(5), STUFE5_TEXT.bereichUngelesen],
    ["Bereich hors liste (geld)", { geste: "b.geld" }, quellen(5), STUFE5_TEXT.bereich],
    ["Kette : déclencheur", { geste: "b.plan", ausgeloestVon: "B.autre" }, quellen(5), STUFE5_TEXT.kette],
    ["appelant plafonné à 4", { geste: "b.plan", deckel: 4 }, quellen(5), STUFE5_TEXT.aufrufer],
    ["geste plafonné (deckel 4)", { geste: "b.deckel4" }, quellen(5), STUFE5_TEXT.geste],
  ];
  for (const [nom, e0, q, grund] of FALL) {
    it(nom, async () => {
      const e = { ...e0, schluessel: "r5" };
      const ref = await lauf(e, q, undefined);
      const x = await lauf(e, q, "an");
      expect(x.r.stufe5.verfuegbar).toBe(false);
      expect(x.r.stufe5.gruende).toContain(grund);
      expect(x.r.stufe5.messung).toBeUndefined();
      expect(x.S.lesen).not.toHaveBeenCalled();
      expect(x.aufrufe).toBe(ref.aufrufe);
      const { stufe5, ...rest } = x.r;
      expect(JSON.stringify(rest)).toBe(ref.json);
      expect(stufe5.stufe).toBe(5);
    });
  }
  it("Kette : niveau hérité (quelle « kette ») ou ligne posée par une Kette", () => {
    const g = { ausfuehren: () => {}, rueckgaengig: () => {}, deckel: null, einspruchStunden: 24 };
    const a = stufe5Pruefen({ r: { wirksam: 5, quelle: "kette" }, g, gesteDeckel: 4, ablauf: "B.plan", quellen: { ablaufDomaene: ABLAUF_DOMAENE }, kettenStufen: null });
    expect(a.gruende).toEqual([STUFE5_TEXT.kette]);
    const b = stufe5Pruefen({ r: { wirksam: 5, quelle: "ablauf" }, g, gesteDeckel: 4, ablauf: "B.plan", quellen: { ablaufDomaene: ABLAUF_DOMAENE }, kettenStufen: { "B.plan": { stufe: 5, quelle: "kette" } } });
    expect(b.gruende).toEqual([STUFE5_TEXT.kette]);
    const c = stufe5Pruefen({ r: { wirksam: 5, quelle: "ablauf" }, g, gesteDeckel: 4, ablauf: "B.plan", quellen: { ablaufDomaene: ABLAUF_DOMAENE }, kettenStufen: { "B.plan": { stufe: 5, quelle: "eigen" } } });
    expect(c.verfuegbar).toBe(true);
  });
  it("seuil hors bornes (200 Std.) : refusé ; geste sans Rückweg : refusé", () => {
    const g = { ausfuehren: () => {}, rueckgaengig: () => {}, deckel: null, einspruchStunden: 200 };
    const a = stufe5Pruefen({ r: { wirksam: 5, quelle: "ablauf" }, g, gesteDeckel: 4, ablauf: "B.plan", quellen: { ablaufDomaene: ABLAUF_DOMAENE }, kettenStufen: null });
    expect(a.gruende).toEqual([STUFE5_TEXT.schwelle]);
    expect(a.schwellen[0]).toMatchObject({ wert: 200, imRahmen: false, min: 1, max: 168 });
    const b = stufe5Pruefen({ r: { wirksam: 5, quelle: "ablauf" }, g: { ...g, einspruchStunden: 24, rueckgaengig: null }, gesteDeckel: 3, ablauf: "B.plan", quellen: { ablaufDomaene: ABLAUF_DOMAENE }, kettenStufen: null });
    expect(b.gruende).toEqual([STUFE5_TEXT.geste]);
  });
  it("geste sans Rückweg (plafond 3) : aucun contrôle de niveau 5, identique à la référence", async () => {
    const e = { geste: "b.ohneRueck", schluessel: "o5" };
    const ref = await lauf(e, quellen(5), undefined);
    const x = await lauf(e, quellen(5), "an");
    expect(x.json).toBe(ref.json); expect(x.aufrufe).toBe(ref.aufrufe);
  });
});

describe("④ « nicht gemessen », jamais 0 inventé", () => {
  it("lecture en erreur, liste illisible, porte absente", async () => {
    expect(await stufe5Messen({ lesen: async () => { throw new Error("x"); } }, "b.plan")).toBe(NICHT_GEMESSEN);
    expect(await stufe5Messen({ lesen: async () => ({ fehler: true }) }, "b.plan")).toBe(NICHT_GEMESSEN);
    expect(await stufe5Messen({}, "b.plan")).toBe(NICHT_GEMESSEN);
    expect(messungZaehlen(null, "b.plan")).toBe(NICHT_GEMESSEN);
  });
  it("dans stufeHandeln : mesure illisible des deux côtés, l'ordre part quand même comme au niveau 4", async () => {
    schalterLeserSetzen(schluesselKarte("an"));
    const S = server();
    S.lesen = vi.fn(async () => { throw new Error("weg"); });
    const r = await stufeHandeln({ geste: "b.plan", schluessel: "m5" }, quellen(5), S);
    expect(r.stufe5.messung).toEqual({ vorher: NICHT_GEMESSEN, nachher: NICHT_GEMESSEN });
    expect(r).toMatchObject({ lief: true, stufe: 4, effekt: "einspruch_frist" });
  });
  it("200 ordres lus : « ältere nicht gelesen » ; liste vide lue : 0 réel", () => {
    const l = Array.from({ length: 200 }, (_, i) => ({ geste: i % 2 ? "b.plan" : "x", status: "ausgefuehrt" }));
    expect(messungZaehlen(l, "b.plan")).toEqual({ gesamt: 100, jeStatus: { ausgefuehrt: 100 }, grundlage: STUFE5_TEXT.unvollstaendig });
    expect(messungZaehlen([], "b.plan")).toEqual({ gesamt: 0, jeStatus: {}, grundlage: STUFE5_TEXT.grundlage });
  });
  it("serveur en erreur : la mesure « après » reste « nicht gemessen », l'erreur est celle de la référence", async () => {
    const e = { geste: "b.plan", schluessel: "f5" };
    schalterLeserSetzen(null);
    const S0 = server(); S0.anlegen = vi.fn(async () => ({ fehler: true, code: "22023" }));
    const ref = await stufeHandeln(e, quellen(5), S0);
    schalterLeserSetzen(schluesselKarte("an"));
    const S1 = server(); S1.anlegen = vi.fn(async () => ({ fehler: true, code: "22023" }));
    const x = await stufeHandeln(e, quellen(5), S1);
    const { stufe5, ...rest } = x;
    expect(JSON.stringify(rest)).toBe(JSON.stringify(ref));
    expect(stufe5.messung.nachher).toBe(NICHT_GEMESSEN);
    expect(stufe5.messung.vorher).toEqual({ gesamt: 0, jeStatus: {}, grundlage: STUFE5_TEXT.grundlage });
  });
});
