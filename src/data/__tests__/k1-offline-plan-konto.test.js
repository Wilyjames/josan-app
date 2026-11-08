// ============================================================
//  30.10.2026 · K1-OFFLINE — Delta zu ROT 6525285606 (K3-PRÜFER-E) :
//  DIE ZURÜCKBEHALTENE PLAN-WOCHE GEHT NIE UNTER EINEM FREMDEN KONTO HINAUS.
//
//  R24/A10⑧ « RIEN NE PART SOUS LE MAUVAIS COMPTE » (storage.js, la file) gilt
//  auch für `v2:planung:rejeu_offen` : eine Disposition plant offline auf
//  einem geteilten Gerät und meldet sich ab; die Nächste meldet sich an.
//  Beim Netz-Ereignis und bei „Erneut versuchen“ darf die Woche der Ersten
//  nicht unter dem Konto der Zweiten in die Tabellen gehen, und die Leiste
//  der Zweiten zeigt weder Wochen-Tag noch Grund der Ersten.
//
//  Am Kopf a0817296e (ROT) : der Eintrag hat kein `konto`, die Woche wird
//  unter jedem Konto nachgesendet und angezeigt.
//  Mit dem Delta (GRÜN) : der Eintrag trägt das Konto (`kontoAktuell`, dieselbe
//  Quelle wie die Warteschlange) ; nur das angemeldete Konto sieht und sendet
//  ihn ; ein fremder Eintrag bleibt liegen und kommt mit seinem Konto zurück.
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

import { packWeek, emptyBlock } from "../../lib/woche.js";

const TAG = "26.10-01.11.26";
const KEIN_NETZ = { message: "TypeError: Failed to fetch", details: "", hint: "", code: "" };
function woche(titel) {
  const b = emptyBlock();
  b.titles[0] = titel;
  b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: "DB Netz" };
  return { tag: TAG, monday: new Date(2026, 9, 26).toISOString(), blocks: [b] };
}
const ALT = packWeek(woche("Alt"));
const VON_A = JSON.stringify(packWeek(woche("Offline von Konto A")));
const VON_B = JSON.stringify(packWeek(woche("Offline von Konto B")));
const gelesen = { struktur: "s", bloecke: ["h"] };
const geschrieben = () => faux.aufrufe.filter((x) => x.nom === "plan_woche_schreiben");

let store, konto, onlineHoerer, P;
beforeEach(async () => {
  store = {};
  konto = "konto-A";
  onlineHoerer = [];
  vi.resetModules();
  const ls = { getItem: (k) => (k === "v2:planung:flag" ? "tables" : store[k] ?? null), setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } };
  vi.stubGlobal("localStorage", ls);
  vi.stubGlobal("navigator", { onLine: true });
  // Das Hostfenster : `kontoId` ist die Quelle der Warteschlange (storage.js `kontoJetzt`).
  vi.stubGlobal("window", {
    localStorage: ls,
    storage: { kontoId: () => konto, get: async (k) => (store[k] != null ? { value: store[k], version: 1 } : null) },   // H2 · planung.js:1520 : la garde « überholt » exige une lecture FRAÎCHE du KV — la doublure sert le KV « serveur » (sans `get`, la lecture levait et seule la copie de l'appareil répondait)
    addEventListener(n, f) { if (n === "online") onlineHoerer.push(f); },
    removeEventListener() {},
  });
  P = await import("../repositories/planung.js");
  ls.getItem = (k) => (k === P.FLAG_KEY ? "tables" : store[k] ?? null);
  faux.aufrufe = [];
  faux.antworten = { plan_woche_lesen: { __error: KEIN_NETZ } };
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

/** Konto A plant offline : der Rejeu findet kein Netz, die Woche bleibt zurück. */
async function kontoAPlantOffline() {
  konto = "konto-A";
  await P.rejeuInDieTabellen("plan:week:" + TAG, VON_A).catch(() => "geworfen");
  expect(P.planRejeuOffen().map((x) => x.tag), "Konto A sieht die eigene Woche").toEqual([TAG]);
  // Netz wieder da ; die KV-Kopie trägt genau diese Woche.
  store["plan:week:" + TAG] = VON_A;
  faux.antworten.plan_woche_lesen = { woche: ALT, gelesen };
  faux.antworten.plan_woche_schreiben = (a) => ({ ok: true, woche: a.p_woche, gelesen });
}
function gespeichert() { return Object.values(JSON.parse(store[P.PLAN_REJEU_OFFEN_KEY] || "{}")); }

describe("K1-OFFLINE · ROT 6525285606 — die zurückbehaltene Plan-Woche trägt ihr Konto", () => {
  it("① der Eintrag auf dem Gerät trägt das Konto, unter dem die Woche zurückblieb", async () => {
    await kontoAPlantOffline();
    const e = gespeichert();
    expect(e).toHaveLength(1);
    expect(e[0].konto).toBe("konto-A");
    expect(e[0].json, "die Eingabe selbst bleibt auf dem Gerät").toBe(VON_A);
  });

  it("② zweites Konto: das Netz-Ereignis sendet NICHT, „Erneut versuchen“ sendet NICHT, die Leiste zeigt nichts", async () => {
    await kontoAPlantOffline();
    konto = "konto-B";
    expect(P.planRejeuOffen(), "Konto B sieht weder Tag noch Grund von Konto A").toEqual([]);
    expect(onlineHoerer.length, "der online-Hörer der Modulebene ist gesetzt").toBeGreaterThan(0);
    for (const f of onlineHoerer) f();
    await new Promise((r) => setTimeout(r, 0));
    expect(await P.planRejeuErneut({ nurNetz: true })).toBe(0);
    expect(await P.planRejeuErneut()).toBe(0);
    expect(geschrieben(), "nichts geht unter Konto B in die Tabellen").toHaveLength(0);
    const OfflineLeiste = (await import("../../components/OfflineLeiste.jsx")).default;
    const html = renderToStaticMarkup(createElement(OfflineLeiste));
    expect(html).not.toMatch(/Plan-Woche nicht übernommen/);
    expect(html).not.toContain(TAG);
    // Nicht gesendet, aber auch nicht weggeworfen : der Eintrag von A liegt noch da.
    expect(gespeichert().map((x) => x.konto)).toEqual(["konto-A"]);
  });

  it("③ abgemeldet (kein Konto): nichts wird gesendet, nichts angezeigt", async () => {
    await kontoAPlantOffline();
    konto = null;
    expect(P.planRejeuOffen()).toEqual([]);
    for (const f of onlineHoerer) f();
    await new Promise((r) => setTimeout(r, 0));
    expect(await P.planRejeuErneut()).toBe(0);
    expect(geschrieben()).toHaveLength(0);
  });

  it("④ Konto B hat eine eigene Woche desselben Tags: sie überschreibt die von A nicht, „Verstanden“ von B räumt A nicht", async () => {
    await kontoAPlantOffline();
    konto = "konto-B";
    faux.antworten.plan_woche_lesen = { __error: KEIN_NETZ };
    await P.rejeuInDieTabellen("plan:week:" + TAG, VON_B).catch(() => "geworfen");
    expect(P.planRejeuOffen().map((x) => x.tag)).toEqual([TAG]);
    expect(gespeichert().map((x) => [x.konto, x.json]).sort()).toEqual([["konto-A", VON_A], ["konto-B", VON_B]]);
    P.planRejeuVerstanden(TAG);
    expect(P.planRejeuOffen(), "B hat seine Woche quittiert").toEqual([]);
    expect(gespeichert().map((x) => x.konto), "die von A bleibt").toEqual(["konto-A"]);
  });

  it("⑤ Konto A kommt zurück: die eigene Woche ist wieder da und geht beim Netz-Ereignis 1× hinaus", async () => {
    await kontoAPlantOffline();
    konto = "konto-B";
    expect(await P.planRejeuErneut()).toBe(0);
    konto = "konto-A";
    expect(P.planRejeuOffen().map((x) => x.tag)).toEqual([TAG]);
    expect(await P.planRejeuErneut({ nurNetz: true })).toBe(1);
    expect(geschrieben()).toHaveLength(1);
    expect(P.planRejeuOffen()).toEqual([]);
    expect(gespeichert()).toEqual([]);
  });

  it("⑥ ohne bekanntes Konto (Modus lokal, alter Eintrag) bleibt alles wie vorher", async () => {
    konto = null;
    await P.rejeuInDieTabellen("plan:week:" + TAG, VON_A).catch(() => "geworfen");
    expect(JSON.parse(store[P.PLAN_REJEU_OFFEN_KEY])[TAG].json, "Fach = Tag, wie vorher").toBe(VON_A);
    store["plan:week:" + TAG] = VON_A;
    faux.antworten.plan_woche_lesen = { woche: ALT, gelesen };
    faux.antworten.plan_woche_schreiben = (a) => ({ ok: true, woche: a.p_woche, gelesen });
    expect(await P.planRejeuErneut({ nurNetz: true })).toBe(1);
    expect(geschrieben()).toHaveLength(1);
  });
});
