// ============================================================
//  R3.4 · 27.10.2026 — EINE WOCHE LESEN SCHREIBT NICHT MEHR.
//
//  ① Prod-3.3-Rundgang, lesend: plan_woche_schreiben beim Öffnen (einsatzleiter
//    Start, teamleiter abweichungen). Quelle: tabellenAbgleichen („KV gewinnt“)
//    auf dem LESEWEG. Jetzt: KV ≠ Tabellen → die Tabellen werden gelesen,
//    nichts geschrieben.
//  ② Karlsruhe 27.10: die Kaskade löscht die Baustelle aus den Tabellen; die
//    KV-Kopie einer Woche außerhalb des Fensters behält sie. Lesen bringt sie
//    NICHT zurück.
//  ③ Der Dernier-Souffle (vormerkenWeek, nur KV) kommt beim Rejeu der Datei
//    in die Tabellen — nur wenn er sich unterscheidet, nie ärmer (KASTEN-01).
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], antworten: {} }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      faux.aufrufe.push({ nom, args });
      const a = faux.antworten[nom];
      if (typeof a === "function") return { data: a(args), error: null };
      return { data: a, error: null };
    },
  },
}));

import { planungRepository, FLAG_KEY, rejeuInDieTabellen } from "../repositories/planung.js";
import { packWeek, emptyBlock } from "../../lib/woche.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const TAG = "12.10-18.10.26";
const MONDAY = new Date(2026, 9, 12).toISOString();
const GELESEN = { struktur: "s1", bloecke: ["h1"] };
function woche(titel) {
  return { tag: TAG, monday: MONDAY, blocks: titel.map((t, i) => { const b = emptyBlock(); b.titles[0] = t;
    b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: "Kunde " + i }; return b; }) };
}

let store, err;
beforeEach(() => {
  store = {};
  globalThis.localStorage = {
    getItem: (k) => (k === FLAG_KEY ? "tables" : store[k] ?? null),
    setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; },
  };
  faux.aufrufe = []; faux.antworten = {};
  faux.antworten.plan_woche_schreiben = (args) => ({ ok: true, version: 3, woche: args.p_woche, gelesen: GELESEN });
  err = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { err.mockRestore(); delete globalThis.localStorage; });
const geschrieben = () => faux.aufrufe.filter((x) => x.nom === "plan_woche_schreiben");

describe("R3.4 · Plan: Lesen schreibt nicht", () => {
  it("① + ② gelöschte Baustelle nur noch im KV: Lesen zeigt die Tabellen und schreibt nichts", async () => {
    store["plan:week:" + TAG] = JSON.stringify(packWeek(woche(["( FSG ) Karlsruhe", "Mannheim Rbf"])));
    faux.antworten.plan_woche_lesen = { woche: packWeek(woche(["Mannheim Rbf"])), gelesen: GELESEN, version: 2 };
    const w = await planungRepository.readWeek(TAG);
    expect(w.blocks.map((b) => b.titles[0])).toEqual(["Mannheim Rbf"]);
    expect(geschrieben()).toHaveLength(0);
  });

  it("①b Staging 0440fc7d9: qm (ohne plan.write) öffnet „konto“ — kein plan_woche_schreiben (vorher 403)", async () => {
    setVerlaufAkteur({ name: "Q", rolle: "qm", drole: "qm" });
    store["plan:week:" + TAG] = JSON.stringify(packWeek(woche(["Mannheim Rbf", "Nur im KV"])));
    faux.antworten.plan_woche_lesen = { woche: packWeek(woche(["Mannheim Rbf"])), gelesen: GELESEN, version: 2 };
    await planungRepository.readWeek(TAG);
    expect(geschrieben()).toHaveLength(0);
    setVerlaufAkteur(null);
  });

  it("③ Rejeu des Dernier-Souffle: abweichend → in die Tabellen; gleich → nichts", async () => {
    faux.antworten.plan_woche_lesen = { woche: packWeek(woche(["Mannheim Rbf"])), gelesen: GELESEN, version: 2 };
    const neu = packWeek(woche(["Mannheim Rbf", "Neu getippt"]));
    expect(await rejeuInDieTabellen("plan:week:" + TAG, JSON.stringify(neu))).toBe(true);
    expect(geschrieben()).toHaveLength(1);
    faux.aufrufe = [];
    faux.antworten.plan_woche_lesen = { woche: neu, gelesen: GELESEN, version: 3 };
    expect(await rejeuInDieTabellen("plan:week:" + TAG, JSON.stringify(neu))).toBe(false);
    expect(geschrieben()).toHaveLength(0);
    expect(await rejeuInDieTabellen("state:conf", "{}")).toBe(false);
  });
});
