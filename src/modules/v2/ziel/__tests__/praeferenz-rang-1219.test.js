// C2-SOLVEUR (lot F1, LISTE-RESTE §F « un seul solveur ») — concept 7.3 · 8.2 : les préférences F4 (modell/ressourcen.js)
// entrent dans le classement du solveur commun, APRÈS toutes les obligations.
// Prouve : (1) sans `mandat.praeferenz` (clé concept:v2_modell_1218 AUS), zielSuche = témoin figé ./alt/varianten-alt.js à
// l'identique, sur 200 mondes tirés au hasard + le chapitre 9 + un plan réel fictif ; (2) avec préférences, aucune
// obligation ni aucun critère 8.2 ne change (couverture, volume, réserve, coûts, changements) — seul le choix entre
// solutions à égalité ; (3) cas chiffrés : compétence rare épargnée, nuits vides évitées ; (4) pureté, aucune paie.
import { describe, it, expect } from "vitest";
import { resolve } from "node:path";
import { zielSuche } from "../varianten.js";
import { zielSuche as altZielSuche } from "./alt/varianten-alt.js";
import { praeferenzRang, PRAEFERENZ_REGEL } from "../praeferenzRang.js";
import { zustand09, mandat09 } from "./_kapitel09.js";
import { welt4Wochen } from "./_welt4wochen.js";
import { realZustand } from "../lesen/realZustand.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { nacht } from "../../kern/index.js";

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

function welt(seed) {
  const r = zufall(seed);
  const n = 1 + r.int(4);
  const engagements = Array.from({ length: n }, (_, i) => ({
    engagementId: `E${i}`, baustelle: `B${i}`, segment: r.wahl(FENSTER), fest: r() < 0.5, teilbar: false,
    posten: FUNK.filter(() => r() < 0.5).map((f) => ({ funktion: f, anzahl: 1 + r.int(2), pflicht: true })).concat([{ funktion: "R", anzahl: 1, pflicht: true }]),
  }));
  const ressourcen = Array.from({ length: 3 + r.int(6) }, (_, i) => {
    const verst = r() < 0.25;
    return { typ: "person", id: `P${i}`, verfuegbar: [seg(-1, 40)], eigenschaften: {
      funktionen: FUNK.filter(() => r() < 0.5).concat(r() < 0.5 ? ["R"] : []), zulaessig: engagements.filter(() => r() < 0.7).map((e) => e.baustelle),
      hebel: verst ? "verstaerkung" : "intern", bestaetigt: !verst || r() < 0.5, ...(verst ? { kosten: { betrag: 100 * (1 + r.int(4)), quelle: "Testdaten" } } : {}) } };
  });
  const bestehend = engagements.filter(() => r() < 0.4).map((e) => ({ ressourceId: r.wahl(ressourcen).id, engagementId: e.engagementId, segment: e.segment, rolle: "R" }));
  const mandat = { id: `m${seed}`, geschuetzt: engagements.filter((e) => e.fest).map((e) => e.engagementId), ziel: { neue: engagements.filter((e) => !e.fest).map((e) => e.engagementId) },
    ...(r() < 0.5 ? { robustheit: [{ id: "weg", art: "ressource_weg", ids: [r.wahl(ressourcen).id] }] } : {}) };
  return { mandat, zustand: { engagements, ressourcen, bestehend, quellen: {} } };
}
const SEEDS = Array.from({ length: 200 }, (_, i) => 1219 + i * 7);
const kern = (v) => v && { key: v.key, abgedeckt: v.abgedeckt, volumen: v.volumen.minuten, kosten: [v.kosten.summe, v.kosten.bekannt, v.kosten.vollstaendig, v.kosten.fehlt.length], reserve: v.reserve.length, wechselGewicht: v.aenderungen + v.abhaengigkeiten.length, zustand: v.zustand };

describe("concept 8.2 — clé AUS (mandat sans praeferenz) : identique au témoin figé", () => {
  it.each(SEEDS)("monde %i", (s) => {
    const { mandat, zustand } = welt(s);
    expect(zielSuche(mandat, zustand)).toEqual(altZielSuche(mandat, zustand));
  });
  it("chapitre 9 (P0/P1/P2, robustesse)", () => {
    expect(zielSuche(mandat09(), zustand09())).toEqual(altZielSuche(mandat09(), zustand09()));
  });
  it("plan réel fictif (realZustand, plan ferme, renforts fictifs)", () => {
    const { mandat, zustand } = realZustand(welt4Wochen({ standorte: 3, wochen: 1, reserve: 2, offen: 0.15 }));
    expect(JSON.stringify(zielSuche(mandat, zustand))).toBe(JSON.stringify(altZielSuche(mandat, zustand)));
  });
});

describe("concept 7.3 — une préférence ne lève jamais une obligation", () => {
  it.each(SEEDS)("monde %i : engagements couverts, volume, réserve, coûts, poids des changements (8.2) inchangés", (s) => {
    const { mandat, zustand } = welt(s);
    const a = zielSuche(mandat, zustand), b = zielSuche({ ...mandat, praeferenz: {} }, zustand);
    expect(b.varianten.map(kern)).toEqual(a.varianten.map(kern));
    expect(b.satz).toBe(a.satz);
    expect(b.praeferenzRegel).toBe(PRAEFERENZ_REGEL);
    expect(a.praeferenzRegel).toBeUndefined();
  });
});

describe("concept 7.3 — cas chiffrés", () => {
  const SEG = seg(0, 8);
  const P = (id, f, z, e = {}) => ({ typ: "person", id, verfuegbar: [SEG], eigenschaften: { funktionen: f, zulaessig: z, hebel: "intern", bestaetigt: true, ...e } });
  const eng = (id, posten, extra = {}) => ({ engagementId: id, baustelle: id, segment: SEG, fest: true, posten, ...extra });
  it("compétence rare épargnée : X (seul SA) ou Y pour un SI → sans préférence X (ordre alphabétique), avec préférence Y", () => {
    const zustand = { engagements: [eng("A", [{ funktion: "SI", anzahl: 1, pflicht: true }])], ressourcen: [P("X", ["SI", "SA"], ["A"]), P("Y", ["SI", "R"], ["A"]), P("Z", ["R"], ["B"])], bestehend: [], quellen: {} };
    const m = { id: "m", geschuetzt: ["A"], ziel: { neue: [] } };
    expect(zielSuche(m, zustand).referenz.zuteilungen.map((z) => z.ressourceId)).toEqual(["X"]);
    expect(zielSuche({ ...m, praeferenz: {} }, zustand).referenz.zuteilungen.map((z) => z.ressourceId)).toEqual(["Y"]);
  });
  it("nuits vides : le lit déjà réservé est pris plutôt qu'un autre lit libre (réservation lue)", () => {
    const N = nacht("2026-03-23").segment;
    const bett = (id) => ({ typ: "bett", id, verfuegbar: [N], eigenschaften: { zulaessig: ["A"], hebel: "intern", bestaetigt: true } });
    const zustand = { engagements: [eng("A", [{ funktion: "R", anzahl: 1, pflicht: true }], { betten: [{ nacht: "2026-03-23", anzahl: 1 }] })],
      ressourcen: [P("R1", ["R"], ["A"]), bett("Bett-1"), bett("Bett-2")], bestehend: [], quellen: {} };
    const m = { id: "m", geschuetzt: ["A"], ziel: { neue: [] } };
    const ohne = zielSuche(m, zustand).referenz.zuteilungen.filter((z) => z.rolle === "bett");
    const res = [{ id: "r2", bettId: "Bett-2", anreise: "2026-03-23", abreise: "2026-03-24" }];
    const mit = zielSuche({ ...m, praeferenz: { reservierungen: res } }, zustand).referenz.zuteilungen.filter((z) => z.rolle === "bett");
    expect(ohne.map((z) => z.ressourceId)).toEqual(["Bett-1"]);
    expect(mit.map((z) => z.ressourceId)).toEqual(["Bett-2"]);
  });
  it("le comparateur rend le signe de `rang` dès que `rang` départage avant l'ordre alphabétique", () => {
    const rang = (a, b) => a.x - b.x || (a.voll < b.voll ? -1 : a.voll > b.voll ? 1 : 0);
    const c = praeferenzRang({}, {}, rang);
    const bw = (x, voll) => ({ x, voll, abgedeckt: ["A"], loesung: { zuteilungen: [] } });
    expect(c(bw(1, "b"), bw(2, "a"))).toBeLessThan(0);
    expect(c(bw(2, "a"), bw(1, "b"))).toBeGreaterThan(0);
    expect(c(bw(1, "a"), bw(1, "b"))).toBeLessThan(0);     // préférences égales (non mesurées) → ordre de `rang`
  });
});

describe("pureté", () => {
  it("praeferenzRang.js : aucune paie, ni supabase, ni réseau", () => {
    const r = reinheit(resolve(__dirname, "../praeferenzRang.js"));
    expect(r.dateien.filter((d) => /lohn|AbwesenheitenView/i.test(d))).toEqual([]);
    expect(r.verboten).toEqual([]);
  });
});
