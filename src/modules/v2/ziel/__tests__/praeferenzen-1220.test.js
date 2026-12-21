// 7.3 « Préférences à optimiser si plusieurs choix restent » : véhicule, matériel, projet, bureau — K-CONCEPT-FIN-C lot 22,
// clé concept:v2_praeferenzen_1220. Décision du Chef (20.12, 21:22Z) : critère de départage SEULEMENT, jamais une contrainte dure ;
// sans saisie, aucun effet : le classement est identique à l'octet. Données fictives (E…, B…, P…, V…, F…).
// Prouve : (1) sans saisie / saisie vide / clé AUS : zielSuche = témoin figé ./alt/varianten-alt.js, à l'octet, sur 200 mondes ;
// (2) avec saisie : aucun critère 8.2 ne change (couverture, volume, réserve, coûts, changements, état) — seul le choix entre
// solutions à égalité ; (3) cas chiffrés véhicule / matériel / bureau, projet sans effet, coût et admissibilité gardés ;
// (4) porte : AUS rien lu, même objet ; AN lecture à la demande seulement ; (5) besoin SQL (banc statique) ; (6) pureté.
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import fs from "node:fs";
import { resolve } from "node:path";
import { zielSuche } from "../varianten.js";
import { zielSuche as altZielSuche } from "./alt/varianten-alt.js";
import { saisieRang, praeferenzenNormal, praeferenzIndex, gehalten, praeferenzenText, PROJEKT_OHNE_WIRKUNG } from "../praeferenzenSaisie1220.js";
import { mandatMitPraeferenzen, sucheMitPraeferenzen, praeferenzenAn, praeferenzenFuer, praeferenzenLesen, praeferenzenAnstossen, V2_PRAEFERENZEN, PRAEF_RPC, _praeferenzenLeeren } from "../../szenario/praeferenzen1220.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { praeferenzenRpcLesen } from "../../ansicht/inverse/praeferenzenTor1220.js";

function zufall(seed) {                                   // mulberry32 : déterministe
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.int = (n) => Math.floor(f() * n);
  f.wahl = (l) => l[f.int(l.length)];
  return f;
}
const T0 = 29_570_000;
const seg = (h, d) => ({ von: T0 + h * 60, bis: T0 + (h + d) * 60 });
const FENSTER = [seg(0, 8), seg(4, 8), seg(8, 8), seg(20, 8)];
const FUNK = ["SI", "SA", "R"];
const IMMER = [seg(-1, 40)];

/** Un monde tiré : personnes, véhicules et radios, plusieurs choix équivalents possibles ; et une saisie tirée. */
function welt(seed) {
  const r = zufall(seed);
  const n = 1 + r.int(3);
  const engagements = Array.from({ length: n }, (_, i) => ({
    engagementId: `E${i}`, baustelle: `B${i}`, segment: r.wahl(FENSTER), fest: r() < 0.5, teilbar: false,
    posten: FUNK.filter(() => r() < 0.4).map((f) => ({ funktion: f, anzahl: 1, pflicht: true })).concat([{ funktion: "R", anzahl: 1, pflicht: true }]),
    ...(r() < 0.6 ? { fahrzeuge: 1 } : {}), ...(r() < 0.5 ? { artikel: [{ artikel: "Funkgerät", anzahl: 1 + r.int(2) }] } : {}),
  }));
  const personen = Array.from({ length: 3 + r.int(4) }, (_, i) => {
    const verst = r() < 0.25;
    return { typ: "person", id: `P${i}`, verfuegbar: IMMER, eigenschaften: {
      funktionen: FUNK.filter(() => r() < 0.5).concat(r() < 0.6 ? ["R"] : []), zulaessig: engagements.filter(() => r() < 0.8).map((e) => e.baustelle),
      hebel: verst ? "verstaerkung" : "intern", bestaetigt: !verst || r() < 0.5, ...(verst ? { kosten: { betrag: 100 * (1 + r.int(4)), quelle: "Testdaten" } } : {}) } };
  });
  const fz = Array.from({ length: 1 + r.int(3) }, (_, i) => ({ typ: "fahrzeug", id: `V${i}`, verfuegbar: IMMER,
    eigenschaften: { plaetze: 3 + r.int(4), hebel: "intern", bestaetigt: true, ...(r() < 0.2 ? { kosten: { betrag: 80, quelle: "Testdaten" } } : {}) } }));
  const funk = Array.from({ length: 1 + r.int(4) }, (_, i) => ({ typ: "artikel", id: `F${i}`, verfuegbar: IMMER, eigenschaften: { artikel: "Funkgerät", hebel: "intern", bestaetigt: true } }));
  const ressourcen = [...personen, ...fz, ...funk];
  const bestehend = engagements.filter(() => r() < 0.3).map((e) => ({ ressourceId: r.wahl(personen).id, engagementId: e.engagementId, segment: e.segment, rolle: "R" }));
  const mandat = { id: `m${seed}`, geschuetzt: engagements.filter((e) => e.fest).map((e) => e.engagementId), ziel: { neue: engagements.filter((e) => !e.fest).map((e) => e.engagementId) },
    ...(r() < 0.3 ? { robustheit: [{ id: "weg", art: "ressource_weg", ids: [r.wahl(personen).id] }] } : {}) };
  const saisie = Array.from({ length: 1 + r.int(4) }, () => {
    const art = r.wahl(["fahrzeug", "material", "projekt", "buero"]);
    const quelle = art === "fahrzeug" ? fz : art === "material" ? funk : personen;
    const bezug = r.int(3);
    return { art, ressource_id: r.wahl(quelle).id, ...(bezug === 1 ? { engagement_id: r.wahl(engagements).engagementId } : bezug === 2 ? { baustelle: r.wahl(engagements).baustelle } : {}) };
  });
  return { mandat, zustand: { engagements, ressourcen, bestehend, quellen: {} }, saisie };
}
const SEEDS = Array.from({ length: 200 }, (_, i) => 1220 + i * 11);
const kern = (v) => v && { key: v.key, abgedeckt: v.abgedeckt, volumen: v.volumen.minuten, kosten: [v.kosten.summe, v.kosten.bekannt, v.kosten.vollstaendig, v.kosten.fehlt.length], reserve: v.reserve.length, wechselGewicht: v.aenderungen + v.abhaengigkeiten.length, zustand: v.zustand };
const AN = () => true, AUS = () => false;

beforeEach(() => _praeferenzenLeeren());
afterEach(() => { schalterLeserSetzen(null); _praeferenzenLeeren(); });

describe("sans saisie ou clé AUS : identique à l'octet au témoin figé", () => {
  it.each(SEEDS)("monde %i : sans champ, liste vide, liste illisible, clé AUS (même objet)", (s) => {
    const { mandat, zustand, saisie } = welt(s);
    const alt = JSON.stringify(altZielSuche(mandat, zustand));
    expect(JSON.stringify(zielSuche(mandat, zustand))).toBe(alt);
    expect(JSON.stringify(zielSuche({ ...mandat, praeferenzenSaisie: [] }, zustand))).toBe(alt);
    expect(JSON.stringify(zielSuche({ ...mandat, praeferenzenSaisie: [{ art: "unbekannt", ressource_id: "P0" }, null] }, zustand))).toBe(alt);
    expect(mandatMitPraeferenzen(mandat, saisie, { an: AUS })).toBe(mandat);
    expect(mandatMitPraeferenzen(mandat, null, { an: AN })).toBe(mandat);
    expect(mandatMitPraeferenzen(mandat, [], { an: AN })).toBe(mandat);
  });
});

describe("avec saisie : départage seulement, aucun critère 8.2 ne change", () => {
  let geaendert = 0;
  it.each(SEEDS)("monde %i : couverture, volume, coûts, réserve, changements, état inchangés", (s) => {
    const { mandat, zustand, saisie } = welt(s);
    const a = zielSuche(mandat, zustand), b = sucheMitPraeferenzen(zielSuche, mandat, zustand, undefined, saisie, { an: AN });
    expect(b.varianten.map(kern)).toEqual(a.varianten.map(kern));
    expect(JSON.stringify(sucheMitPraeferenzen(zielSuche, mandat, zustand, undefined, saisie, { an: AUS }))).toBe(JSON.stringify(a));
    expect(b.satz).toBe(a.satz);
    expect(b.varianten.length).toBe(a.varianten.length);
    if (JSON.stringify(b.varianten.map((v) => v.zuteilungen)) !== JSON.stringify(a.varianten.map((v) => v.zuteilungen))) geaendert += 1;
  });
  it("SANS la garde, le départage par composante coûte de la réserve (mondes 2529, 3178) : la garde rend alors le résultat d'hier", () => {
    for (const s of [2529, 3178]) {
      const { mandat, zustand, saisie } = welt(s);
      const ohne = zielSuche(mandat, zustand);
      const roh = zielSuche(mandatMitPraeferenzen(mandat, saisie, { an: AN }), zustand);
      expect(roh.varianten.map((v) => v.reserve.length)).not.toEqual(ohne.varianten.map((v) => v.reserve.length));
      let n = 0;
      const gezaehlt = (m, z, o) => { n += 1; return zielSuche(m, z, o); };
      expect(JSON.stringify(sucheMitPraeferenzen(gezaehlt, mandat, zustand, undefined, saisie, { an: AN }))).toBe(JSON.stringify(ohne));
      expect(n).toBe(2);
    }
  });
  it("clé AUS ou saisie vide : UN seul appel de la recherche, avec le même objet mandat", () => {
    const { mandat, zustand, saisie } = welt(1220);
    for (const [liste, an] of [[saisie, AUS], [[], AN], [null, AN]]) {
      const vus = [];
      sucheMitPraeferenzen((m, z, o) => { vus.push(m); return zielSuche(m, z, o); }, mandat, zustand, undefined, liste, { an });
      expect(vus.length).toBe(1);
      expect(vus[0]).toBe(mandat);
    }
  });
  it("la saisie change effectivement des choix dans une partie des mondes (le départage agit)", () => {
    expect(geaendert).toBeGreaterThan(0);
    expect(geaendert).toBeLessThan(SEEDS.length);
  });
});

describe("cas chiffrés", () => {
  const SEG = seg(0, 8);
  const P = (id) => ({ typ: "person", id, verfuegbar: [SEG], eigenschaften: { funktionen: ["R"], zulaessig: ["B1"], hebel: "intern", bestaetigt: true } });
  const V = (id, e = {}) => ({ typ: "fahrzeug", id, verfuegbar: [SEG], eigenschaften: { plaetze: 5, hebel: "intern", bestaetigt: true, ...e } });
  const F = (id) => ({ typ: "artikel", id, verfuegbar: [SEG], eigenschaften: { artikel: "Funkgerät", hebel: "intern", bestaetigt: true } });
  const E1 = { engagementId: "E1", baustelle: "B1", segment: SEG, fest: true, posten: [{ funktion: "R", anzahl: 1, pflicht: true }], fahrzeuge: 1, artikel: [{ artikel: "Funkgerät", anzahl: 1 }] };
  const zustand = (extra = []) => ({ engagements: [E1], ressourcen: [P("P1"), P("P2"), V("V1"), V("V2"), F("F1"), F("F2"), ...extra], bestehend: [], quellen: {} });
  const m = { id: "m", geschuetzt: ["E1"], ziel: { neue: [] } };
  const wer = (r) => r.referenz.zuteilungen.map((z) => z.ressourceId).sort();
  const mit = (saisie, z = zustand()) => sucheMitPraeferenzen(zielSuche, m, z, undefined, saisie, { an: AN });
  it("sans saisie : l'ordre d'hier (alphabétique) — P1, V1, F1", () => {
    expect(wer(zielSuche(m, zustand()))).toEqual(["F1", "P1", "V1"]);
  });
  it("véhicule (portée Baustelle), matériel (portée Einsatz), bureau (sans portée) : la solution préférée passe devant", () => {
    expect(wer(mit([{ art: "fahrzeug", ressource_id: "V2", baustelle: "b1" }]))).toEqual(["F1", "P1", "V2"]);
    expect(wer(mit([{ art: "material", ressource_id: "F2", engagement_id: "E1" }]))).toEqual(["F2", "P1", "V1"]);
    expect(wer(mit([{ art: "buero", ressource_id: "P2" }]))).toEqual(["F1", "P2", "V1"]);
    expect(wer(mit([{ art: "fahrzeug", ressource_id: "V2" }, { art: "material", ressource_id: "F2" }, { art: "buero", ressource_id: "P2" }]))).toEqual(["F2", "P2", "V2"]);
  });
  it("projet : saisi, mais sans effet (aucune affectation ne porte de lot) ; dit tel quel", () => {
    expect(wer(mit([{ art: "projekt", ressource_id: "V2" }]))).toEqual(["F1", "P1", "V1"]);
    expect(praeferenzenText([{ art: "projekt", ressource_id: "X" }])).toEqual([PROJEKT_OHNE_WIRKUNG]);
  });
  it("mauvaise portée (autre Baustelle, autre Einsatz) ou mauvaise sorte (véhicule saisi comme matériel) : aucun effet", () => {
    expect(wer(mit([{ art: "fahrzeug", ressource_id: "V2", baustelle: "B9" }]))).toEqual(["F1", "P1", "V1"]);
    expect(wer(mit([{ art: "fahrzeug", ressource_id: "V2", engagement_id: "E9" }]))).toEqual(["F1", "P1", "V1"]);
    expect(wer(mit([{ art: "material", ressource_id: "V2" }]))).toEqual(["F1", "P1", "V1"]);
  });
  it("jamais une contrainte dure : un véhicule préféré mais trop petit ou indisponible n'est jamais pris ; un véhicule préféré plus cher perd (coût 8.2)", () => {
    const klein = zustand([V("V3", { plaetze: 0 })]);
    expect(wer(mit([{ art: "fahrzeug", ressource_id: "V3" }], klein))).toEqual(["F1", "P1", "V1"]);
    const weg = zustand([{ ...V("V3"), verfuegbar: [seg(10, 2)] }]);
    expect(wer(mit([{ art: "fahrzeug", ressource_id: "V3" }], weg))).toEqual(["F1", "P1", "V1"]);
    const teuer = { engagements: [E1], ressourcen: [P("P1"), V("V1"), V("V2", { kosten: { betrag: 90, quelle: "Testdaten" } }), F("F1")], bestehend: [], quellen: {} };
    expect(wer(mit([{ art: "fahrzeug", ressource_id: "V2" }], teuer))).toEqual(["F1", "P1", "V1"]);
  });
  it("le comparateur rend le signe du comparateur en place dès qu'il départage avant l'ordre alphabétique ; couverture différente : jamais la préférence", () => {
    const basis = (a, b) => a.x - b.x || (a.voll < b.voll ? -1 : a.voll > b.voll ? 1 : 0);
    const c = saisieRang([{ art: "buero", ressource_id: "P2" }], {}, basis);
    const bw = (x, voll, ids, abgedeckt = ["A"]) => ({ x, voll, abgedeckt, loesung: { zuteilungen: ids.map((id) => ({ ressourceId: id, engagementId: "A", rolle: "R" })) } });
    expect(c(bw(1, "b", ["P1"]), bw(2, "a", ["P2"]))).toBeLessThan(0);               // le comparateur en place décide
    expect(c(bw(1, "a", ["P1"]), bw(1, "b", ["P2"]))).toBeGreaterThan(0);            // égalité avant `voll` : la préférence décide
    expect(c(bw(1, "a", ["P1"], ["A"]), bw(1, "b", ["P2"], ["B"]))).toBeLessThan(0); // couverture différente : `voll`
    expect(c(bw(1, "a", ["P1"]), bw(1, "b", ["P3"]))).toBeLessThan(0);               // aucune préférence tenue : `voll`
    expect(saisieRang([], {}, basis)).toBe(null);
    expect(saisieRang([{ art: "x", ressource_id: "P" }], {}, basis)).toBe(null);
  });
  it("normalisation : doublons, sortes inconnues et lignes vides ignorés ; index en Map ; chaque préférence comptée une fois", () => {
    const l = praeferenzenNormal([{ art: "buero", ressource_id: "P2" }, { art: "buero", ressourceId: "P2" }, { art: "x", ressource_id: "P1" }, { art: "fahrzeug" }, null, { art: "fahrzeug", ressource_id: " V1 ", baustelle: "B1" }]);
    expect(l).toEqual([{ art: "buero", ressourceId: "P2", engagementId: null, baustelle: null }, { art: "fahrzeug", ressourceId: "V1", engagementId: null, baustelle: "B1" }]);
    const idx = praeferenzIndex(l);
    expect(idx instanceof Map).toBe(true);
    const z = [{ ressourceId: "P2", engagementId: "E1", rolle: "R" }, { ressourceId: "P2", engagementId: "E2", rolle: "R" }, { ressourceId: "V1", engagementId: "E1", rolle: "fahrzeug" }];
    expect(gehalten(z, idx, new Map([["E1", "b1"]]))).toBe(2);
    expect(gehalten(z, idx, new Map([["E1", "B2"]]))).toBe(1);
  });
});

describe("porte (szenario/praeferenzen1220.js)", () => {
  it("la clé : absente ou ≠ « an » → AUS", () => {
    schalterLeserSetzen(null); expect(praeferenzenAn()).toBe(false);
    schalterLeserSetzen(() => ({ [V2_PRAEFERENZEN]: "aus" })); expect(praeferenzenAn()).toBe(false);
    schalterLeserSetzen(() => ({ [V2_PRAEFERENZEN]: "an" })); expect(praeferenzenAn()).toBe(true);
  });
  it("AUS : praeferenzenFuer ne lit rien et rend null ; le mandat est le même objet", () => {
    let n = 0;
    expect(praeferenzenFuer({ an: AUS, anstossen: () => { n += 1; } })).toBe(null);
    expect(n).toBe(0);
    const m = { id: "m" };
    schalterLeserSetzen(() => ({}));
    expect(mandatMitPraeferenzen(m, [{ art: "buero", ressource_id: "P2" }])).toBe(m);
  });
  it("AN : 1re demande lance la lecture, la suivante rend la saisie ; au plus une lecture par 5 min", async () => {
    const appels = [];
    const sb = () => ({ rpc: async (name) => { appels.push(name); return { data: [{ art: "buero", ressource_id: "P2" }], error: null }; } });
    const lesen = () => praeferenzenLesen({ leser: () => praeferenzenRpcLesen({ client: sb }) });
    const anstossen = ({ jetzt }) => praeferenzenAnstossen({ jetzt, lesen });
    expect(praeferenzenFuer({ an: AN, jetzt: 1000, anstossen })).toBe(null);
    await praeferenzenAnstossen({ jetzt: 1000, lesen });
    await new Promise((r) => setTimeout(r, 0));
    expect(praeferenzenFuer({ an: AN, jetzt: 2000, anstossen })).toEqual([{ art: "buero", ressource_id: "P2" }]);
    expect(appels).toEqual([PRAEF_RPC]);
    praeferenzenFuer({ an: AN, jetzt: 1000 + 5 * 60 * 1000, anstossen });
    await new Promise((r) => setTimeout(r, 0)); await new Promise((r) => setTimeout(r, 0));
    expect(appels.length).toBe(2);
  });
  it("RPC absente, en erreur, sans client : null (« nicht gelesen »), jamais une liste inventée", async () => {
    expect(await praeferenzenLesen({ leser: () => praeferenzenRpcLesen({ client: () => null }) })).toBe(null);
    expect(await praeferenzenLesen({ leser: () => praeferenzenRpcLesen({ client: () => ({ rpc: async () => ({ data: null, error: { code: "PGRST202" } }) }) }) })).toBe(null);
    expect(await praeferenzenLesen({ leser: () => praeferenzenRpcLesen({ client: () => ({ rpc: async () => { throw new Error("x"); } }) }) })).toBe(null);
    expect(await praeferenzenLesen({ leser: null })).toBe(null);
  });
});

describe("besoin SQL (banc statique : pas de PGlite, ordre n°46)", () => {
  const d = new URL("../../../../../docs/plan-1217/compte3/besoins/", import.meta.url);
  const hin = fs.readFileSync(new URL("concept_v2_praeferenzen_1220.sql", d), "utf8");
  const rueck = fs.readFileSync(new URL("concept_v2_praeferenzen_1220.inverse.sql", d), "utf8");
  const code = (s) => s.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
  it("aller : table neuve sous RLS sans politique, sortes fermées, fonctions derrière la clé et les droits, auteur posé par le serveur", () => {
    const c = code(hin);
    expect(c).toMatch(/create table if not exists public\.v2_praeferenzen \(/);
    expect(c).toMatch(/check \(art in \('fahrzeug', 'material', 'projekt', 'buero'\)\)/);
    expect(c).toMatch(/enable row level security/);
    expect(c).not.toMatch(/create policy/i);
    expect(c).toMatch(/revoke all on table public\.v2_praeferenzen from public, anon, authenticated/);
    for (const f of ["v2_praeferenzen_an()", "v2_praeferenzen_lesen()", "v2_praeferenz_setzen(p_art text, p_ressource_id text, p_engagement_id text default null, p_baustelle text default null)", "v2_praeferenz_loeschen(p_id bigint)"])
      expect(c).toContain(`create or replace function public.${f}`);
    expect((c.match(/security definer set search_path = ''/g) || []).length).toBe(4);
    expect((c.match(/errcode = '55000'/g) || []).length).toBe(3);
    expect(c).toMatch(/hat_recht\('ansicht\.plan'\)/);
    expect(c).toMatch(/hat_recht\('schreiben\.plan'\)/);
    expect(c).toMatch(/auth\.uid\(\)/);
    expect(c).toMatch(/'concept:v2_praeferenzen_1220'/);
    expect(c).not.toMatch(/lohn|abwesen/i);
  });
  it("inverse : retire exactement ce que l'aller crée", () => {
    const crees = [...code(hin).matchAll(/create (?:table if not exists|or replace function) public\.([a-z0-9_]+)/g)].map((m) => m[1]).sort();
    const retires = [...code(rueck).matchAll(/drop (?:table|function) if exists public\.([a-z0-9_]+)/g)].map((m) => m[1]).sort();
    expect(retires).toEqual(crees);
  });
});

describe("garde-fous du lot", () => {
  it("pureté : praeferenzenSaisie1220.js n'importe rien ; aucune paie, ni supabase, ni réseau", () => {
    const r = reinheit(resolve(__dirname, "../praeferenzenSaisie1220.js"));
    expect(r.dateien.filter((x) => /lohn|AbwesenheitenView/i.test(x))).toEqual([]);
    expect(r.verboten).toEqual([]);
    expect(fs.readFileSync(resolve(__dirname, "../praeferenzenSaisie1220.js"), "utf8")).not.toMatch(/^import /m);
  });
  it("pureté : szenario/praeferenzen1220.js n'atteint aucun client de base (seule la porte ansicht/inverse/praeferenzenTor1220.js lit)", () => {
    const r = reinheit(resolve(__dirname, "../../szenario/praeferenzen1220.js"));
    expect(r.verboten).toEqual([]);
    expect(r.dateien.some((x) => /appTor\.js$/.test(x))).toBe(false);
  });
  it("plan.js : exactement une ligne pour la clé ; la fiche cite la décision du Chef", () => {
    const plan = fs.readFileSync(resolve(__dirname, "../../pilot/plan.js"), "utf8");
    expect(plan.split("\n").filter((l) => l.includes(`"${V2_PRAEFERENZEN}"`)).length).toBe(1);
    const fiche = fs.readFileSync(resolve(__dirname, "../../../../../docs/schalter/concept-v2-praeferenzen-1220.md"), "utf8");
    expect(fiche).toMatch(/Décision du Chef \(20\.12\.2026, 21:22Z/);
    expect(fiche).toMatch(/\*\*Profil\*\* :/);
  });
});
