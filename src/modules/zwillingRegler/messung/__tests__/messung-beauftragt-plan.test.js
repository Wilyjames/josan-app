// ============================================================
//  MESURE · 44-bis (clé zwilling:messung_alles_1213) — DEMANDE DE LA PROPRIÉTAIRE (message direct dans la session MESURE,
//  13.12.2026) : « Le beauftrag n'est pas toujours chez le projektmanager… chez le projektmanager il y a que 4 projets… les
//  autres n'y sont pas… tu dois compter les heures beauftragt plutôt comme les heures planifiées dans l'Einsatztabelle ».
//  Sous la clé : « Beauftragt » (maillon 1) = les heures planifiées du plan des Einsätze, pour tous les chantiers, dans le
//  Leitstand ET la Kette der Stunde ; le Soll du contrat (projets du Projektmanager seulement) reste lisible à côté
//  (`huelle`) et ne crée plus de perte au maillon 2. AUS : l'enveloppe d'hier / la ligne 26 de HF1.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import * as W from "../../__tests__/hotfix-kette-1213.welt.js";

vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const BASIS = { "zwilling:stundenkette_1213": "an" };
const WAHR = { ...BASIS, "fix:stundenkette_wahrheit_1213": "an" };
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
  return { ...(await import("../../leitstand/kette.js")), ...(await import("../../kettePremium/wahrheit.js")) };
}
const PROJ = [{ id: "p-a", titel: "Projekt A (erfunden)", baustellen: [W.BAUSTELLEN.A], nachtragModell: true, zeitraum: { von: "2026-11-30", bis: "2027-01-29" },
  lose: [{ id: "l1", positionen: [{ nr: "01.01.0010", einheit: "h", kurztext: "[h] Einsatz Sicherungsaufsicht", mengeLV: 3000 }], abrufe: [] }] }];
const daten = (extra = {}) => ({ weeks: W.wochen(), lnState: W.lnState(), soll: null, stand: W.JETZT, ...W.erfasst(), zukunft: W.zukunft(), ...extra });

describe("Leitstand", () => {
  it("AUS : l'enveloppe remplace le plan pour le projet ; AN : le plan (passé et à venir), l'enveloppe à côté", async () => {
    const A = await lade(BASIS);
    const plan = A.ketteVoll(W.wochen(), { lnState: W.lnState(), projekte: [], bis: W.HEUTE }).kette.glieder[0].stunden;
    expect(A.ketteVoll(W.wochen(), { lnState: W.lnState(), projekte: PROJ, bis: W.HEUTE }).kette.glieder[0].stunden).not.toBe(plan);
    for (const karte of [MESS, { ...MESS, ...WAHR }]) {
      const M = await lade(karte);
      expect(M.ketteVoll(W.wochen(), { lnState: W.lnState(), projekte: PROJ, bis: W.HEUTE }).kette.glieder[0].stunden).toBe(plan);
      const vor = M.ketteVoll([W.wochen()[1]], { projekte: PROJ, vorschau: true }).kette.glieder[0].stunden;
      expect(vor).toBe(M.ketteVoll([W.wochen()[1]], { projekte: [], vorschau: true }).kette.glieder[0].stunden);
      const roh = M.wochenMessenVoll(W.wochen(), { lnState: W.lnState(), projekte: PROJ, bis: W.HEUTE });
      expect(Object.values(roh.jeProjekt).some((m) => m.glieder[1] && m.glieder[1].huelle && m.glieder[1].huelle.stunden > 0)).toBe(true);
    }
  });
});

describe("Kette der Stunde", () => {
  it("HF1 seul (ligne 26) : le Soll du contrat ; + clé messung : le plan, le contrat dans `huelle`, aucune perte « nicht geplant »", async () => {
    const H = await lade(WAHR);
    const ohne = H.ketteBerechnen(daten(), W.faelle(), W.HEUTE).kette;
    const hf1 = H.ketteBerechnen(daten({ projekte: PROJ }), W.faelle(), W.HEUTE).kette;
    expect(hf1.glieder[0].stunden).not.toBe(ohne.glieder[0].stunden);
    const M = await lade({ ...WAHR, ...MESS });
    const mit = M.ketteBerechnen(daten({ projekte: PROJ }), W.faelle(), W.HEUTE).kette;
    expect(mit.glieder[0].stunden).toBe(ohne.glieder[0].stunden);
    expect(mit.glieder[1].verlust).toBe(ohne.glieder[1].verlust);
    expect(mit.luecke).toBe(ohne.luecke);
    expect(mit.glieder[0].huelle.stunden).toBeGreaterThan(0);
    expect(mit.glieder[0].huelle.projekte.map((p) => p.projekt)).toEqual(hf1.glieder[0].vertrag.map((p) => p.projekt));
  });
});
