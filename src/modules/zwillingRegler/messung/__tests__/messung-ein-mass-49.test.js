// ============================================================
//  MESURE · ligne 49 (clé zwilling:messung_alles_1213) — « trois actions du jour triées par heures débloquées pour toute la
//  chaîne » : deux mesures d'heures pour le même fait (leitstand/ziele.js#stundenVoll et conceptReste/effekt.js
//  #stundenFuerFakt). Sous la clé : UNE mesure — le Leitstand (objectifs, « Jetzt zuerst », Ausnahmen) et le Kompass / Radar
//  / bande disent les mêmes heures pour le même fait sur le même plan.
//   ① AUS : la mesure d'hier (forfait, Schicht par chantier + jour seulement).
//   ② AN : pour chaque sorte de fait (heures portées, sid, objets touchés, personne, chantier + jour, rien), Leitstand = effekt.
//   ③ l'ordre des Ausnahmen suit ces heures ; un fait sans heures est rangé après, jamais un zéro.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import * as W from "../../__tests__/hotfix-kette-1213.welt.js";

vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const BASIS = { "zwilling:stundenkette_1213": "an" };
const MESS = { ...BASIS, "zwilling:messung_alles_1213": "an" };

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const woche = await import("../../../../lib/woche.js");
  woche.setBestaetigungsTor(W.bestaetigungsTor());
  woche.setDurchfuehrung({});
  return { ...(await import("../../leitstand/kette.js")), ...(await import("../../leitstand/ziele.js")), ...(await import("../../leitstand/ausnahmen.js")),
    ...(await import("../../conceptReste/effekt.js")), ...(await import("../../conceptReste/plan.js")) };
}
const person = (b, i) => `Mitarbeiter ${b}${String(i + 1).padStart(2, "0")} (erfunden)`;
const FAKTEN = [
  { id: "a", regel: "einweisung_fehlt", text: "Einweisung fehlt", stunden: 12, aktion: { view: "qm" } },                              // heures portées
  { id: "b", regel: "schicht_problem", text: "Schicht mit Problem", sid: `${W.W50}-A-1`, aktion: { view: "plan" } },                 // une Schicht
  { id: "c", regel: "pflicht_vor_einsatz", text: "Pflicht fehlt", person: person("B", 0), tag: "2026-12-08", aktion: { view: "ma" } },   // une personne
  { id: "d", regel: "material_nicht_bereit", text: "Material", baustelle: W.BAUSTELLEN.C, tag: "2026-12-09", aktion: { view: "mat" } },  // chantier + jour
  { id: "e", regel: "unterkunft_fehlt", text: "Unterkunft", betroffen: [{ person: person("D", 1), tag: "2026-12-10" }], aktion: { view: "uk" } },   // objets touchés
  { id: "f", regel: "ln_fehlt", text: "LN fehlt", aktion: { view: "ln" } },                                                             // rien
];

describe("① AUS : la mesure d'hier", () => {
  it("forfait 8 h et personne sans chantier+jour non mesurée", async () => {
    const M = await lade(BASIS);
    const { einsaetze } = M.ketteVoll(W.wochen(), { lnState: W.lnState(), projekte: [], bis: W.HEUTE });
    expect(M.stundenVoll(FAKTEN[5], einsaetze)).toEqual({ h: 8, art: "geschaetzt" });
    expect(M.stundenVoll(FAKTEN[4], einsaetze)).toEqual({ h: 8, art: "geschaetzt" });
  });
});

describe("② AN : une seule mesure", () => {
  it("pour chaque sorte de fait : Leitstand = Kompass/Radar/bande (effekt) sur le même plan", async () => {
    const M = await lade(MESS);
    const { einsaetze } = M.ketteVoll(W.wochen(), { lnState: W.lnState(), projekte: [], bis: W.HEUTE });
    const schichten = M.planSchichten(W.wochen()).filter((s) => s.iso <= W.HEUTE);
    for (const f of FAKTEN) {
      const a = M.stundenVoll(f, einsaetze, { heute: W.HEUTE });
      const b = M.stundenFuerFakt(f, schichten, { heute: W.HEUTE });
      expect(a ? a.h : null, f.id).toBe(b ? b.h : null);
    }
    expect(M.stundenVoll(FAKTEN[0], einsaetze)).toEqual({ h: 12, art: "gemessen" });
    expect(M.stundenVoll(FAKTEN[1], einsaetze).h).toBe(4 * 8);   // 4 personnes × 8 h ce jour-là sur A
    expect(M.stundenVoll(FAKTEN[4], einsaetze, { heute: W.HEUTE }).h).toBe(8);
    expect(M.stundenVoll(FAKTEN[5], einsaetze)).toBe(null);
  });
  it("③ Ausnahmen rangées par ces heures ; sans heures : après, jamais 0", async () => {
    const M = await lade(MESS);
    const { einsaetze } = M.ketteVoll(W.wochen(), { lnState: W.lnState(), projekte: [], bis: W.HEUTE });
    const aus = M.ausnahmen(FAKTEN, { einsaetze, max: 10 });
    const h = aus.map((x) => x.stunden);
    const mit = h.filter((x) => x != null);
    expect(mit).toEqual([...mit].sort((x, y) => y - x));
    expect(h.indexOf(null)).toBeGreaterThanOrEqual(mit.length);
    expect(h).not.toContain(0);
  });
});
