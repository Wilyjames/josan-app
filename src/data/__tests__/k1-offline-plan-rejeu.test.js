// ============================================================
//  30.10.2026 · K1-OFFLINE — Audit GESAMT Nr. 12, G36 (35-offline-rejeu.md,
//  Befunde 2, 3, 4) : LE REJEU DE LA SEMAINE NE SE PERD PLUS EN SILENCE.
//
//  Au socle ad11ace5f (ROUGE) :
//    · Befund 3 : la file retire l'entrée, puis le pas vers les tables tombe
//      (refus `kasten_geaendert`, coupure) — seul `console.warn` le sait ;
//    · Befund 2 : le rejeu réussi ne sonne pas `planGeschriebenMelden` (le
//      planFolger ne dérive aucune fassung) ;
//    · Befund 4 : passée par l'envoi conditionnel (`h.durch`), la semaine
//      n'est même pas annoncée au rejeu (storage.js).
//  Avec le correctif (VERT) : la semaine refusée reste sur l'appareil, son
//  motif est dit en allemand au bandeau, une coupure se retente, une
//  fassung périmée n'écrase rien.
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
import { packWeek, emptyBlock } from "../../lib/woche.js";

const { FLAG_KEY, rejeuInDieTabellen, planGeschriebenAbonnieren, PLAN_TABELLEN_REFUS } = P;
const TAG = "26.10-01.11.26";
const KEIN_NETZ = { message: "TypeError: Failed to fetch", details: "", hint: "", code: "" };
function woche(titel = "Musterstrecke") {
  const b = emptyBlock();
  b.titles[0] = titel;
  b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: "DB Netz" };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d === 0 ? { gemeldet: "Daniel Hebinger", funktion: "SiPo" } : {})) }];
  return { tag: TAG, monday: new Date(2026, 9, 26).toISOString(), blocks: [b] };
}
const ALT = packWeek(woche("Alt"));
const NEU = JSON.stringify(packWeek(woche("Neu nachgesendet")));
const gelesen = { struktur: "s", bloecke: ["h"] };
let store, signale, ab;
beforeEach(() => {
  store = {};
  globalThis.localStorage = {
    getItem: (k) => (k === FLAG_KEY ? "tables" : store[k] ?? null),
    setItem: (k, v) => { store[k] = v; },
    removeItem: (k) => { delete store[k]; },
  };
  faux.aufrufe = [];
  faux.antworten = { plan_woche_lesen: { woche: ALT, gelesen } };
  signale = [];
  ab = planGeschriebenAbonnieren((t) => signale.push(t));
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { ab(); delete globalThis.localStorage; vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("K1-OFFLINE G36 · der Plan-Rejeu verliert nichts still", () => {
  it("① Rejeu gelingt → planGeschrieben wird 1× gemeldet (Befund 2)", async () => {
    faux.antworten.plan_woche_schreiben = (a) => ({ ok: true, woche: a.p_woche, gelesen });
    expect(await rejeuInDieTabellen("plan:week:" + TAG, NEU)).toBe(true);
    expect(signale, "der planFolger hört die nachgesendete Woche").toEqual([TAG]);
  });

  it("② Refus kasten_geaendert → nichts wirft ins Leere: die Woche bleibt, der Grund steht auf Deutsch im Band (Befund 3)", async () => {
    faux.antworten.plan_woche_schreiben = { ok: false, code: "kasten_geaendert", gelesen };
    await rejeuInDieTabellen("plan:week:" + TAG, NEU).catch(() => "geworfen");
    expect(typeof P.planRejeuOffen, "die Liste der abgelehnten Wochen existiert").toBe("function");
    const offen = P.planRejeuOffen();
    expect(offen.map((x) => x.tag)).toEqual([TAG]);
    expect(offen[0].text).toBe(PLAN_TABELLEN_REFUS.kasten_geaendert);
    expect(JSON.parse(store[P.PLAN_REJEU_OFFEN_KEY])[TAG].json, "die Eingabe selbst liegt auf dem Gerät").toBe(NEU);
    expect(signale).toEqual([]);
    vi.stubGlobal("navigator", { onLine: true });
    vi.stubGlobal("window", { storage: {}, addEventListener() {}, removeEventListener() {} });
    const OfflineLeiste = (await import("../../components/OfflineLeiste.jsx")).default;
    const html = renderToStaticMarkup(createElement(OfflineLeiste));
    expect(html).toMatch(/Plan-Woche nicht übernommen/);
    expect(html).toContain(TAG);
    expect(html).toContain("Dieser Kasten wurde gerade von jemand anderem geändert.");
    expect(html).toMatch(/Erneut versuchen/);
    expect(html, "ein Refus des Servers lässt sich auch quittieren").toMatch(/Verstanden/);
  });

  it("③ Kein Netz beim Rejeu → „Kein Netz …“, und beim Erneut-Versuchen geht die Woche in die Tabellen", async () => {
    faux.antworten.plan_woche_lesen = { __error: KEIN_NETZ };
    await rejeuInDieTabellen("plan:week:" + TAG, NEU).catch(() => "geworfen");
    const [e] = P.planRejeuOffen();
    expect(e.grund).toBe("netz");
    expect(e.text).toMatch(/^Kein Netz/);
    // Netz wieder da; die KV-Kopie trägt noch genau diese Woche.
    store["plan:week:" + TAG] = NEU;
    faux.antworten.plan_woche_lesen = { woche: ALT, gelesen };
    faux.antworten.plan_woche_schreiben = (a) => ({ ok: true, woche: a.p_woche, gelesen });
    expect(await P.planRejeuErneut({ nurNetz: true })).toBe(1);
    expect(faux.aufrufe.filter((x) => x.nom === "plan_woche_schreiben")).toHaveLength(1);
    expect(P.planRejeuOffen()).toEqual([]);
    expect(signale).toEqual([TAG]);
  });

  it("④ inzwischen neu gespeichert → die alte Fassung überschreibt nichts, sie wird als „überholt“ gemeldet", async () => {
    faux.antworten.plan_woche_lesen = { __error: KEIN_NETZ };
    await rejeuInDieTabellen("plan:week:" + TAG, NEU).catch(() => "geworfen");
    store["plan:week:" + TAG] = JSON.stringify(packWeek(woche("Später von jemand anderem")));
    faux.antworten.plan_woche_lesen = { woche: ALT, gelesen };
    faux.antworten.plan_woche_schreiben = (a) => ({ ok: true, woche: a.p_woche, gelesen });
    expect(await P.planRejeuErneut()).toBe(0);
    expect(faux.aufrufe.filter((x) => x.nom === "plan_woche_schreiben")).toHaveLength(0);
    const [e] = P.planRejeuOffen();
    expect(e.grund).toBe("ueberholt");
    expect(e.erneut).toBe(false);
    P.planRejeuVerstanden(TAG);
    expect(P.planRejeuOffen()).toEqual([]);
  });

  it("⑤ ärmere Kopie (KASTEN-01) wird nicht geschrieben — aber gemeldet", async () => {
    faux.antworten.plan_woche_lesen = { woche: packWeek({ ...woche("A"), blocks: [woche("A").blocks[0], woche("B").blocks[0]] }), gelesen };
    expect(await rejeuInDieTabellen("plan:week:" + TAG, NEU)).toBe(false);
    expect(faux.aufrufe.filter((x) => x.nom === "plan_woche_schreiben")).toHaveLength(0);
    const [e] = P.planRejeuOffen();
    expect(e.grund).toBe("kv_aermer");
    expect(e.text).toMatch(/nicht übernommen, damit nichts gelöscht wird/);
  });
});

// ------------------------------------------------------------
//  Befund 4 — storage.js : l'envoi conditionnel qui passe (`h.durch`)
//  annonce lui aussi la semaine au rejeu.
// ------------------------------------------------------------
describe("K1-OFFLINE G36 · Befund 4 — auch der bedingte Versand meldet den Rejeu", () => {
  it("Kollision beim Nachsenden, danach geht die Woche unverändert durch → aufRejeu hört sie", async () => {
    const lager = new Map([["plan:week:" + TAG, JSON.stringify(ALT)]]);
    let tunnel = false, kollisionEinmal = false;
    const m = new Map();
    vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) });
    vi.stubGlobal("window", {});
    vi.resetModules();
    const S = await import("../../lib/storage.js");
    S.setDemo(false);
    window.storage = {
      async get(k) { if (tunnel) throw new TypeError("Failed to fetch"); return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
      async set(k, v) {
        if (tunnel) throw new TypeError("Failed to fetch");
        if (kollisionEinmal) { kollisionEinmal = false; const e = new Error("Kollision: " + k); e.kollision = true; throw e; }
        lager.set(k, v); return { version: 2 };
      },
      sitzungBeenden() {}, subscribe() { return () => {}; },
    };
    const gehoert = [];
    S.aufRejeu((k, json) => { gehoert.push([k, json]); });
    await S.sGet("plan:week:" + TAG);          // Version 1 gelesen
    tunnel = true;
    await S.sSet("plan:week:" + TAG, JSON.parse(NEU));   // offline: in die Warteschlange, mit erw v1
    expect(S.ausstehendeSchreibungen().map((x) => x.key)).toEqual(["plan:week:" + TAG]);
    tunnel = false; kollisionEinmal = true;
    await S.ausstandSenden();
    expect(lager.get("plan:week:" + TAG), "die Woche ist im KV").toBe(NEU);
    expect(gehoert.map((x) => x[0]), "der Rejeu in die Tabellen wurde angestoßen").toEqual(["plan:week:" + TAG]);
  });
});
