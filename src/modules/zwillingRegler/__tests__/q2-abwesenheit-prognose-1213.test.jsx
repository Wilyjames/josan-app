// ============================================================
//  Z1 · Q2 (13.12.2026) — concept ch. 6, Planung « Abwesenheit : prévision des absences des semaines à venir »
//  (clé zwilling:q2_konzept_1213). Données INVENTÉES, aucun réseau.
//   ① le calcul : 4 KW à venir ; accordé (sicher) / demandé (möglich) ; Schichten planifiées touchées ; jamais le motif
//   ② vorausblickRechnen : AUS = le résultat d'hier, sans clé de plus ; AN = d.abwesenheit
//   ③ les deux cartes (classique, premium) : AUS rien de plus ; AN 4 tuiles et la phrase « Krankheit wird nicht vorhergesagt »
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { abwesenheitPrognose, abwesenheitKacheln } from "../q2/abwesenheitPrognose.js";

const HEUTE = "2026-12-09";   // mercredi KW 50 → KW 51, 52, 53, 1
const leer = (uhr) => ({ uhrzeit: uhr, kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "" });
const woche = (mo) => ({ tag: `KW-${mo}`, monday: mo, blocks: [{ titles: [0, 1, 2, 3, 4, 5, 6].map((d) => (d <= 4 ? "Baustelle Nord" : "")),
  days: [0, 1, 2, 3, 4, 5, 6].map((d) => leer(d <= 4 ? "06:00-14:30 P30" : "")),
  pers: [{ perDay: Object.fromEntries([0, 1, 2, 3, 4].map((d) => [d, { gemeldet: "Person A (erfunden)", funktion: "100" }])) },
    { perDay: Object.fromEntries([0, 1].map((d) => [d, { gemeldet: "Person B (erfunden)", funktion: "100" }])) }] }] });
const WEEKS = [woche("2026-12-14"), woche("2026-12-21")];
const ANTR = [
  { id: "u1", typ: "urlaub", status: "genehmigt", mitarbeiterId: "", name: "Person A (erfunden)", von: "2026-12-16", bis: "2026-12-22" },   // KW51 me-ve (3), KW52 lu-ma (2)
  { id: "k1", typ: "krank", status: "genehmigt", maId: "ma-c", name: "Person C (erfunden)", von: "2026-12-14", bis: "2026-12-15" },        // KW51 2 jours, aucune Schicht
  { id: "u2", typ: "urlaub", status: "beantragt", name: "Person B (erfunden)", von: "2026-12-14", bis: "2026-12-14" },                     // KW51 demandé, 1 Schicht
  { id: "u3", typ: "urlaub", status: "abgelehnt", name: "Person B (erfunden)", von: "2026-12-21", bis: "2026-12-25" },                     // refusé : ignoré
  { id: "u4", typ: "urlaub", status: "genehmigt", name: "Person D (erfunden)", von: "2027-01-04", bis: "2027-01-08", deletedAt: "2026-12-01" }, // supprimé
  { id: "v1", typ: "vorschuss", status: "genehmigt", name: "Person A (erfunden)", von: "2026-12-14" },                                     // pas une absence
];

describe("① le calcul", () => {
  it("4 KW à venir, accordé et demandé séparés, Schichten touchées comptées", () => {
    const p = abwesenheitPrognose({ antraege: ANTR, weeks: WEEKS, heute: HEUTE });
    expect(p.stand).toBe("gemessen");
    expect(p.wochen.map((w) => w.kw)).toEqual([51, 52, 53, 1]);
    const [w51, w52, w53] = p.wochen;
    expect(w51.sicher).toEqual({ personen: 2, tage: 5 });       // A 3 jours + C 2 jours
    expect(w51.moeglich).toEqual({ personen: 1, tage: 1 });     // B demandé le lundi
    expect(w51.schichten).toBe(4);                               // A me, je, ve + B lu (demandé)
    expect(w52.sicher).toEqual({ personen: 1, tage: 2 });
    expect(w52.schichten).toBe(2);                               // A lu, ma ; le refus de B ne compte pas
    expect(w53).toMatchObject({ sicher: { personen: 0, tage: 0 }, moeglich: { personen: 0, tage: 0 }, schichten: 0 });
    expect(p.wochen[3].sicher.personen).toBe(0);                 // supprimé : ignoré
  });
  it("aucune donnée de santé ni nom ne sort ; sans Anträge : « nicht gemessen » ; sans plan : Schichten non mesurées (null, jamais 0)", () => {
    const p = abwesenheitPrognose({ antraege: ANTR, weeks: WEEKS, heute: HEUTE });
    expect(JSON.stringify(p)).not.toMatch(/krank|erfunden|urlaub/i);
    expect(abwesenheitPrognose({ antraege: null, weeks: WEEKS, heute: HEUTE })).toEqual({ stand: "nicht_gemessen", planGelesen: false, wochen: [] });
    const ohnePlan = abwesenheitPrognose({ antraege: ANTR, weeks: null, heute: HEUTE });
    expect(ohnePlan.planGelesen).toBe(false);
    expect(ohnePlan.wochen[0].schichten).toBeNull();
    expect(abwesenheitKacheln(ohnePlan)[0].fuss).not.toMatch(/betroffen/);
  });
  it("les tuiles : rouge si des Schichten sont touchées, ambre si seulement demandé, calme sinon", () => {
    const k = abwesenheitKacheln(abwesenheitPrognose({ antraege: ANTR, weeks: WEEKS, heute: HEUTE }));
    expect(k[0]).toMatchObject({ kw: 51, wert: "2", ton: "gefahr", fuss: "5 Tage · 4 Schichten betroffen · +1 beantragt" });
    expect(k[2]).toMatchObject({ wert: "0", ton: "ok", fuss: "0 Tage · 0 Schichten betroffen" });
    expect(abwesenheitKacheln({ stand: "nicht_gemessen" })).toEqual([]);
    const neutral = abwesenheitKacheln({ stand: "gemessen", wochen: [{ kw: 2, montag: "2027-01-11", sicher: { personen: 4, tage: 15 }, moeglich: { personen: 0, tage: 0 }, schichten: 0 }] });
    expect(neutral[0].ton).toBeUndefined();   // des absents sans Schicht touchée : ni vert ni alerte
  });
});

async function lade(karte) {
  vi.resetModules();
  const F = await import("../../../data/backendFlag.js"); F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js"); S.schalterLeserSetzen(() => karte);
  return import("../etape6/components/Vorausblick.jsx");
}
afterEach(() => vi.resetModules());
const KONTROLLE = { "zwilling:ablauf_kontrolle_1213": "an" };
const fab = async () => {
  const { bedarfsprognose } = await import("../../../lib/bedarfsprognose.js");
  const { ablaufVorschau } = await import("../../../lib/vorschauAblauf.js");
  return { prognose: bedarfsprognose, vorschau: ablaufVorschau, jetzt: new Date(`${HEUTE}T08:00:00Z`) };
};

describe("② vorausblickRechnen", () => {
  it("AUS : aucune clé « abwesenheit » ; AN : la prévision", async () => {
    const aus = await lade(KONTROLLE);
    const q = { weeks: WEEKS, antraege: ANTR };
    expect(Object.keys(aus.vorausblickRechnen(q, await fab()))).toEqual(["abdeckung", "ablauf"]);
    const an = await lade({ ...KONTROLLE, "zwilling:q2_konzept_1213": "an" });
    const x = an.vorausblickRechnen(q, await fab());
    expect(x.abwesenheit.wochen[0]).toMatchObject({ kw: 51, schichten: 4 });
  });
});

describe("③ les cartes", () => {
  const START = (abw) => ({ abdeckung: { stand: "gemessen", fehlend: [], wochen: [] }, ablauf: { stand: "gemessen", schichten: 0, treffer: [] }, ...(abw ? { abwesenheit: abw } : {}) });
  const P = abwesenheitPrognose({ antraege: ANTR, weeks: WEEKS, heute: HEUTE });
  it("classique : AUS rien de plus ; AN 4 tuiles et la phrase sur la maladie", async () => {
    const { default: V } = await lade(KONTROLLE);
    const ohne = r(h(V, { start: START(null) }));
    expect(ohne).not.toContain("Abwesenheiten je KW");
    const mit = r(h(V, { start: START(P) }));
    expect((mit.match(/data-teil="abwesenheit"/g) || []).length).toBe(1);
    expect((mit.match(/data-kw="/g) || []).length).toBe(4);
    expect(mit).toContain("Krankheit wird nicht vorhergesagt.");
    expect(mit).toContain("4 Schichten betroffen");
    expect(mit).not.toMatch(/<select|type="date"|undefined|NaN/);
  });
  it("premium : la section « Abwesenheiten je KW » avec ses 4 tuiles", async () => {
    const { default: V } = await lade({ ...KONTROLLE, "zwilling:premium_ueberall_1213": "an" });
    const mit = r(h(V, { start: START(P) }));
    expect(mit).toContain('data-anker="zwilling.vorausblick.abwesenheit"');
    expect(mit).toContain("Krankheit wird nicht vorhergesagt.");
    expect(mit).not.toMatch(/<select|type="date"|undefined|NaN/);
    expect(r(h(V, { start: START(null) }))).not.toContain("zwilling.vorausblick.abwesenheit");
  });
});
