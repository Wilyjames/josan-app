// ============================================================
//  14.10.2026 · URGENCE — « les Mitarbeiter n'ont pas accès à leurs
//  Schichten sur l'application et sur l'app » (le propriétaire).
//
//  Mesuré au staging, sous l'identité d'un compte `mitarbeiter`, interrupteur
//  `read_from.planung = tables` (le même qu'en production depuis le 10.10) :
//    authorize('plan.select') = false, plan_wochen visibles = 0,
//    plan_woche_lesen('12.10-18.10.26') → ERROR 42501
//      « Keine Berechtigung, den Wochenplan zu lesen »,
//    et pourtant plan:index visible = 1, plan:week:* visibles = 9.
//  `readWeek` levait, chaque appelant jetait la semaine, et l'homme lisait
//  « keine Schicht » partout. Ici : le TÉMOIN (rouge avant le correctif) et
//  la règle — un refus de droit se lit au KV, toute autre erreur remonte.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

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

import { planungRepository, FLAG_KEY, istRechtRefus } from "../repositories/planung.js";
import { packWeek, emptyBlock, weekEinsaetze } from "../../lib/woche.js";

const TAG = "12.10-18.10.26";
const REFUS = { code: "42501", message: "Keine Berechtigung, den Wochenplan zu lesen" };
function woche(name = "Dorian Hellmann") {
  const b = emptyBlock();
  b.titles[0] = "Musterstrecke";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: "DB Netz" };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d === 0 ? { gemeldet: name, funktion: "SiPo" } : {})) }];
  return { tag: TAG, monday: new Date(2026, 9, 12).toISOString(), blocks: [b] };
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

describe("urgence 14.10 · le Mitarbeiter lit sa semaine malgré le refus des tables", () => {
  it("① TÉMOIN : le serveur refuse le droit, la copie KV existe → la semaine vient du KV, rien ne lève", async () => {
    store["plan:week:" + TAG] = JSON.stringify(packWeek(woche()));
    faux.antworten.plan_woche_lesen = { __error: REFUS };
    const w = await planungRepository.readWeek(TAG, { basis: false });
    expect(w, "la semaine est rendue").toBeTruthy();
    expect(w.tag).toBe(TAG);
    expect(weekEinsaetze(w).map((e) => e.name)).toContain("Dorian Hellmann");
    // et rien n'a été réécrit aux tables : un homme sans droit ne « nachzieht » pas
    expect(faux.aufrufe.filter((x) => x.nom === "plan_woche_schreiben")).toHaveLength(0);
  });

  it("② le refus de droit sans copie KV rend null, comme une semaine absente — pas une erreur", async () => {
    faux.antworten.plan_woche_lesen = { __error: REFUS };
    const w = await planungRepository.readWeek(TAG, { basis: false });
    expect(w).toBeNull();
  });

  it("③ toute AUTRE erreur du serveur remonte comme avant (la règle « tables fait foi » reste entière)", async () => {
    store["plan:week:" + TAG] = JSON.stringify(packWeek(woche()));
    faux.antworten.plan_woche_lesen = { __error: { code: "57014", message: "canceling statement due to statement timeout" } };
    await expect(planungRepository.readWeek(TAG, { basis: false })).rejects.toThrow(/plan_woche_lesen/);
  });

  it("④ la règle nommée : 42501 ou la phrase du serveur, rien d'autre", () => {
    expect(istRechtRefus(REFUS)).toBe(true);
    expect(istRechtRefus({ message: "Keine Berechtigung, den Wochenplan zu lesen" })).toBe(true);
    expect(istRechtRefus({ code: "42501" })).toBe(true);
    expect(istRechtRefus({ code: "PGRST301", message: "JWT expired" })).toBe(false);
    expect(istRechtRefus(null)).toBe(false);
  });

  it("⑤ avec le droit, rien ne change : la semaine vient des tables", async () => {
    faux.antworten.plan_woche_lesen = { woche: packWeek(woche("Vom Server")), gelesen: { struktur: "s", bloecke: ["h"] }, version: 1 };
    const w = await planungRepository.readWeek(TAG, { basis: false });
    expect(weekEinsaetze(w).map((e) => e.name)).toContain("Vom Server");
  });
});
