// ============================================================
//  30.10.2026 · K1-OFFLINE — Audit GESAMT Nr. 12, G35 (35-offline-rejeu.md,
//  Befund 1) : LE MITARBEITER QUI OUVRE L'APP SANS RÉSEAU VOIT SA SEMAINE.
//
//  Sonde de l'audit, reprise telle quelle : copie KV de la semaine présente
//  sur l'appareil, `plan_woche_lesen` → « TypeError: Failed to fetch ».
//  Au socle ad11ace5f : `readWeek` lève, `wochenLesen` rend `[null]`, et le
//  bandeau n'a rien à dire (ROUGE). Avec le correctif : la semaine vient de
//  l'appareil, le bandeau dit « Du siehst zuletzt geladene Daten. », et toute
//  erreur du SERVEUR remonte comme avant (urgence-1410 ③ inchangé).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const faux = vi.hoisted(() => ({ aufrufe: [], antworten: {} }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      faux.aufrufe.push({ nom, args });
      const a = faux.antworten[nom];
      if (a && a.__error) return { data: null, error: a.__error };
      return { data: typeof a === "function" ? a(args) : a, error: null };
    },
  },
}));

import * as P from "../repositories/planung.js";
import { packWeek, emptyBlock, weekEinsaetze } from "../../lib/woche.js";

const { planungRepository, wochenLesen, FLAG_KEY } = P;
const TAG = "26.10-01.11.26";
const KEIN_NETZ = { message: "TypeError: Failed to fetch", details: "", hint: "", code: "" };
function woche(name = "Daniel Hebinger") {
  const b = emptyBlock();
  b.titles[0] = "Musterstrecke";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: "DB Netz" };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d === 0 ? { gemeldet: name, funktion: "SiPo" } : {})) }];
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
  if (typeof P._planAusGeraetLeeren === "function") P._planAusGeraetLeeren();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { delete globalThis.localStorage; vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("K1-OFFLINE G35 · Kaltstart ohne Netz: der Plan kommt vom Gerät", () => {
  it("① readWeek: kein Netz, Gerätekopie da → die Woche wird angezeigt, nichts wirft", async () => {
    store["plan:week:" + TAG] = JSON.stringify(packWeek(woche()));
    faux.antworten.plan_woche_lesen = { __error: KEIN_NETZ };
    const w = await planungRepository.readWeek(TAG, { basis: false });
    expect(w, "die Woche des Geräts").toBeTruthy();
    expect(weekEinsaetze(w).map((e) => e.name)).toContain("Daniel Hebinger");
    expect(faux.aufrufe.filter((x) => x.nom === "plan_woche_schreiben"), "Lesen schreibt nie").toHaveLength(0);
  });

  it("② wochenLesen (Boot-Fenster): [Woche] statt [null]", async () => {
    store["plan:week:" + TAG] = JSON.stringify(packWeek(woche()));
    faux.antworten.plan_woche_lesen = { __error: KEIN_NETZ };
    faux.antworten.plan_wochen_lesen = { __error: KEIN_NETZ };
    const [w] = await wochenLesen([TAG], { basis: false });
    expect(w, "der Boot bekommt die Woche").toBeTruthy();
    expect(w.tag).toBe(TAG);
  });

  it("③ die Woche vom Gerät wird GESAGT: planAusGeraet nennt sie, der Bandeau sagt „Du siehst zuletzt geladene Daten.“", async () => {
    store["plan:week:" + TAG] = JSON.stringify(packWeek(woche()));
    faux.antworten.plan_woche_lesen = { __error: KEIN_NETZ };
    await planungRepository.readWeek(TAG, { basis: false });
    expect(typeof P.planAusGeraet, "die Meldung existiert").toBe("function");
    expect(P.planAusGeraet()).toEqual([TAG]);
    // Bandeau gerendert, Navigator sagt „online“ (Funkloch: Mobilfunk da, Daten nicht).
    vi.stubGlobal("navigator", { onLine: true });
    vi.stubGlobal("window", { storage: {}, addEventListener() {}, removeEventListener() {} });
    const OfflineLeiste = (await import("../../components/OfflineLeiste.jsx")).default;
    const html = renderToStaticMarkup(createElement(OfflineLeiste));
    expect(html).toMatch(/Du siehst zuletzt geladene Daten\./);
    // Sobald die Tabellen wieder antworten, verschwindet der Hinweis.
    faux.antworten.plan_woche_lesen = { woche: packWeek(woche("Vom Server")), gelesen: { struktur: "s", bloecke: ["h"] } };
    await planungRepository.readWeek(TAG, { basis: false });
    expect(P.planAusGeraet()).toEqual([]);
  });

  it("④ ohne Gerätekopie bleibt es ein Fehler (nichts wird erfunden)", async () => {
    faux.antworten.plan_woche_lesen = { __error: KEIN_NETZ };
    await expect(planungRepository.readWeek(TAG, { basis: false })).rejects.toThrow(/plan_woche_lesen/);
  });

  it("⑤ eine Antwort des SERVERS (57014, JWT) wirft wie vorher — nur das fehlende Netz fällt aufs Gerät zurück", async () => {
    store["plan:week:" + TAG] = JSON.stringify(packWeek(woche()));
    faux.antworten.plan_woche_lesen = { __error: { code: "57014", message: "canceling statement due to statement timeout" } };
    await expect(planungRepository.readWeek(TAG, { basis: false })).rejects.toThrow(/plan_woche_lesen/);
    faux.antworten.plan_woche_lesen = { __error: { code: "PGRST301", message: "JWT expired" } };
    await expect(planungRepository.readWeek(TAG, { basis: false })).rejects.toThrow(/plan_woche_lesen/);
  });
});
