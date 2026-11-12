// ============================================================
//  M2.t-urgent · T14 (12.11.2026) — LE REFUS « MOIS CLOS » DU SERVEUR, DIT EN
//  CLAIR À L'ÉCRAN. Le serveur (20261112431130, read_from["planung:monat_zu_server"]
//  = ein) rend { ok:false, code:"monat_geschlossen", meldung } ; avant T14 le
//  client montrait « plan_woche_schreiben: monat_geschlossen ».
//  Le serveur est simulé ; la règle serveur est tenue par le banc PGlite
//  src/__tests__/t14-1112/plan-monat-zu-server-pglite.test.js.
//  AUS : ce code n'arrive jamais, rien ne change.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], antworten: {} }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      faux.aufrufe.push({ nom, args });
      const a = faux.antworten[nom];
      return { data: typeof a === "function" ? a(args) : a, error: null };
    },
  },
}));

import { planungRepository, FLAG_KEY, PLAN_TABELLEN_REFUS } from "../repositories/planung.js";
import { packWeek, emptyBlock } from "../../lib/woche.js";

const TAG = "26.10-01.11.26";
function woche(kunde = "Kunde A") {
  const b = emptyBlock();
  b.titles[0] = "Strecke";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde };
  return { tag: TAG, monday: new Date(2026, 9, 26).toISOString(), blocks: [b] };
}
let store;
beforeEach(() => {
  store = {};
  globalThis.localStorage = {
    getItem: (k) => (k === FLAG_KEY ? "tables" : store[k] ?? null),
    setItem: (k, v) => { store[k] = v; },
    removeItem: (k) => { delete store[k]; },
  };
  faux.aufrufe = [];
  faux.antworten = {};
});
afterEach(() => { delete globalThis.localStorage; });

describe("T14 · refus monat_geschlossen", () => {
  it("le message NOMME le mois (phrase du serveur), rien au KV, une seule écriture", async () => {
    faux.antworten.plan_woche_lesen = { woche: packWeek(woche()), gelesen: { struktur: "s", bloecke: ["h"] }, version: 1 };
    await planungRepository.readWeek(TAG);
    const MELDUNG = "Monat 2026-10 ist abgeschlossen — keine Änderung mehr möglich. Zuerst den Monat wieder öffnen.";
    faux.antworten.plan_woche_schreiben = { ok: false, code: "monat_geschlossen", meldung: MELDUNG, monate: ["2026-10"],
      kaesten: [], woche: packWeek(woche()), gelesen: { struktur: "s", bloecke: ["h"] } };
    let fehler = null;
    try { await planungRepository.writeWeek(TAG, woche("Kunde B")); } catch (e) { fehler = e; }
    expect(fehler, "le refus doit remonter").toBeTruthy();
    expect(fehler.code).toBe("monat_geschlossen");
    expect(fehler.message).toBe(MELDUNG);
    expect(fehler.message).not.toMatch(/plan_woche_schreiben:/);
    expect(store["plan:week:" + TAG], "rien au KV").toBeUndefined();
    expect(faux.aufrufe.filter((x) => x.nom === "plan_woche_schreiben").length, "pas de nouvel essai").toBe(1);
  });
  it("sans phrase du serveur : la phrase de la maison, jamais le code nu", async () => {
    faux.antworten.plan_woche_lesen = { woche: packWeek(woche()), gelesen: { struktur: "s", bloecke: ["h"] }, version: 1 };
    await planungRepository.readWeek(TAG);
    faux.antworten.plan_woche_schreiben = { ok: false, code: "monat_geschlossen", kaesten: [] };
    let fehler = null;
    try { await planungRepository.writeWeek(TAG, woche("Kunde C")); } catch (e) { fehler = e; }
    expect(fehler && fehler.message).toBe(PLAN_TABELLEN_REFUS.monat_geschlossen);
    expect(PLAN_TABELLEN_REFUS.monat_geschlossen).toMatch(/Monat abgeschlossen/);
  });
});
