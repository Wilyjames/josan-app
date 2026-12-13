// ============================================================
//  MESURE · 44-bis (remarque du propriétaire, 13.12 ; clé zwilling:messung_alles_1213) — « Beauftragt » n'est pas
//  toujours chez le Projektmanager (4 projets seulement) : le maillon 1 du Leitstand compte les heures PLANIFIÉES du plan
//  des Einsätze, pour tous les chantiers et toutes les fenêtres ; l'enveloppe du contrat reste lisible à côté (`huelle`).
//  AUS : l'enveloppe d'hier pour les projets.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import * as W from "../../__tests__/hotfix-kette-1213.welt.js";

vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const WAHR = { "zwilling:stundenkette_1213": "an", "fix:stundenkette_wahrheit_1213": "an" };
const MESS = { ...WAHR, "zwilling:messung_alles_1213": "an" };

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const woche = await import("../../../../lib/woche.js");
  woche.setBestaetigungsTor(W.bestaetigungsTor());
  woche.setDurchfuehrung({});
  return { ...(await import("../../leitstand/kette.js")), ...(await import("../../kettePremium/wahrheit.js")) };
}
const WELTEN = {
  prod: { durch: {}, ist: {}, anwesen: {}, ln: W.lnState() },
  erfasst: { ...W.erfasst(), ln: W.lnState() },
  ohneLn: { ...W.erfasst(), ln: null },
  nichtsGelesen: { durch: null, ist: null, anwesen: null, ln: null },
};
const wahrDaten = (m) => ({ weeks: W.wochen(), lnState: m.ln, durch: m.durch, ist: m.ist, anwesen: m.anwesen, stand: W.JETZT, zukunft: W.zukunft() });

describe("⑥ « Beauftragt » = les heures planifiées (plan des Einsätze), pour tous les chantiers", () => {
  const PROJ = [{ id: "p-a", titel: "Projekt A (erfunden)", baustellen: [W.BAUSTELLEN.A], nachtragModell: true, zeitraum: { von: "2026-11-30", bis: "2027-01-29" },
    lose: [{ id: "l1", positionen: [{ nr: "01.01.0010", einheit: "h", kurztext: "[h] Sicherungsaufsicht", mengeLV: 3000 }], abrufe: [] }] }];
  it("AUS : l'enveloppe du contrat pour le projet ; AN (semaine passée ou à venir) : le plan, l'enveloppe à côté", async () => {
    const A = await lade(WAHR);
    const plan = A.ketteVoll(W.wochen(), { lnState: W.lnState(), projekte: [], bis: W.HEUTE }).kette.glieder[0].stunden;
    const ausH = A.ketteVoll(W.wochen(), { lnState: W.lnState(), projekte: PROJ, bis: W.HEUTE }).kette.glieder[0].stunden;
    expect(ausH).not.toBe(plan);   // hier : l'enveloppe remplaçait le plan pour le projet
    const M = await lade(MESS);
    for (const opt of [{}, { stand: W.JETZT }]) {
      const v = M.ketteVoll(W.wochen(), { lnState: W.lnState(), projekte: PROJ, bis: W.HEUTE, ...opt });
      expect(v.kette.glieder[0].stunden).toBe(plan);
    }
    const vor = M.ketteVoll([W.wochen()[1]], { projekte: PROJ, vorschau: true });
    const vorPlan = M.ketteVoll([W.wochen()[1]], { projekte: [], vorschau: true });
    expect(vor.kette.glieder[0].stunden).toBe(vorPlan.kette.glieder[0].stunden);
    const mitHuelle = M.wochenMessenVoll(W.wochen(), { lnState: W.lnState(), projekte: PROJ, bis: W.HEUTE });
    expect(Object.values(mitHuelle.jeProjekt).some((m) => m.glieder[1] && m.glieder[1].huelle && m.glieder[1].huelle.stunden > 0)).toBe(true);
  });
});
