// MA-TELEFON 25.12 — le premier écran du Mitarbeiter (clé perf:ma_erstes_bild_1225) : la Schicht gardée, puis l'app derrière.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schichtZuerst, schaleNehmen, _schaleVergessen } from "../../lib/maSchlank.js";
import { bildZuerstAn, nachDemBild, anzeigeHier, namenHier, kopfWorte, BILD_CSS, REITER_BILD, MA_REITER } from "../../ma/maSchale.js";
import { gruss } from "../../lib/hotfixEntlasten1215.js";
import { letzterPlanMerken } from "../../modules/ma-design/letzterPlan.js";

const lager = (o = {}) => { const m = new Map(Object.entries(o)); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const jetzt = new Date(2026, 11, 25, 8, 0), AN = { "perf:ma_erstes_bild_1225": "an", "ma:heute_block_1219": "an" };
const karte = (x = {}) => JSON.stringify({ v: 1, konto: "k1", tag: "2026-12-25", heute: { ort: "Musterstadt Gbf", zeit: "07:00-15:00" }, naechste: { tag: "2026-12-28", ort: "Probeheim", zeit: "19:00-05:00" }, ...x });
const mit = (an, k) => lager({ "v2:schalter_gemerkt": JSON.stringify(an), ...(k ? { "josan:ma:heute": k } : {}) });

describe("die Schicht zuerst", () => {
  it("nur unter dem Schalter, für dieses Konto, für heute, mit einer Schicht heute", () => {
    expect(schichtZuerst("k1", { speicher: mit(AN, karte()), jetzt })).toBe(true);
    for (const [an, k, konto] of [[{}, karte(), "k1"], [{ "perf:ma_erstes_bild_1225": "an" }, karte(), "k1"], [AN, karte(), "k2"], [AN, karte({ tag: "2026-12-24" }), "k1"], [AN, karte({ heute: null }), "k1"], [AN, null, "k1"], [AN, "{", "k1"]])
      expect(schichtZuerst(konto, { speicher: mit(an, k), jetzt })).toBe(false);
    expect(bildZuerstAn(mit(AN))).toBe(true); expect(bildZuerstAn(mit({ "perf:ma_erstes_bild_1225": "an" }))).toBe(false);
  });
  it("App schon da : ohne gemerkte Schicht wie gestern gleich die App", () => { _schaleVergessen(); expect(schaleNehmen({ role: "mitarbeiter", konto: "k1", appBereit: true, an: true })).toBe(false); });
  it("die App geht erst los, wenn das Bild gemalt ist, und nur einmal", () => {
    vi.useFakeTimers(); let raf = null; globalThis.requestAnimationFrame = (f) => { raf = f; };
    try { const los = vi.fn(); nachDemBild(los); vi.advanceTimersByTime(50); expect(los).not.toHaveBeenCalled(); raf(); vi.advanceTimersByTime(1); expect(los).toHaveBeenCalledTimes(1); vi.advanceTimersByTime(500); expect(los).toHaveBeenCalledTimes(1);
      const zu = vi.fn(); nachDemBild(zu); vi.advanceTimersByTime(121); expect(zu).toHaveBeenCalledTimes(1); } finally { delete globalThis.requestAnimationFrame; vi.useRealTimers(); }
  });
});

describe("der Kopf wie in der App", () => {
  it("dieselben Wörter wie der Gruß der App, zu jeder Stunde", () => {
    for (let h = 0; h < 24; h++) { const d = new Date(Date.UTC(2026, 11, 25, h, 5)), g = gruss({ jetzt: d, name: "Enno Sommer" }), k = kopfWorte("Enno Sommer", d); expect([k.wort, k.vorname, k.kurz]).toEqual([g.wort, g.vorname, "ES"]); }
    for (const n of ["", "a@b.de", "Mitarbeiter", "master"]) expect(kopfWorte(n, jetzt).vorname).toBe(gruss({ jetzt, name: n }).vorname);
    expect(kopfWorte("MA-14", jetzt).kurz).toBe("14");
  });
  it("der eigene Name kommt vom zuletzt gelesenen Plan, nur für diesen Mitarbeiter", () => {
    const s = lager(); letzterPlanMerken({ konto: "ma1", name: "Enno Sommer", schichten: [], jetzt, speicher: s });
    expect(namenHier("ma1", s)).toBe("Enno Sommer"); expect(namenHier("ma2", s)).toBe(""); expect(namenHier("", s)).toBe(""); expect(namenHier("ma1", lager())).toBe("");
  });
  it("Thema und Größe dieses Telefons", () => {
    expect(anzeigeHier(lager({ "josan:anzeige": '{"theme":"dunkel","fsProzent":130}' }))).toEqual({ dunkel: true, mal: 1.3 });
    expect(anzeigeHier(lager())).toEqual({ dunkel: false, mal: 1 }); expect(anzeigeHier(lager({ "josan:anzeige": '{"fsProzent":900}' })).mal).toBe(1.6);
    expect(BILD_CSS).toContain(".masb.dunkel{"); for (const [id] of MA_REITER) expect(REITER_BILD[id]).toBeTruthy();
  });
});

describe("gezeichnet", () => {
  const vor = globalThis.localStorage, win = globalThis.window;
  beforeEach(() => { vi.resetModules(); vi.useFakeTimers({ now: jetzt }); globalThis.window = { location: { pathname: "/ma/plan", search: "", hash: "" } }; });
  afterEach(() => { vi.useRealTimers(); globalThis.localStorage = vor; if (win === undefined) delete globalThis.window; else globalThis.window = win; });
  const html = async (an, extra = {}) => { globalThis.localStorage = lager({ "v2:schalter_gemerkt": JSON.stringify(an), "josan:ma:heute": karte(), "josan:ma:letzter_plan": JSON.stringify({ v: 1, konto: "ma1", wer: "Enno Sommer" }), ...extra });
    const { default: M } = await import("../../ma/MaSchlank.jsx"); return renderToStaticMarkup(React.createElement(M, { account: { id: "k1", role: "mitarbeiter", mitarbeiter_id: "ma1" } })); };
  it("AN : Kopf, die Schicht von heute, die nächste, die sechs Reiter", async () => {
    const h = await html(AN); for (const w of ["Enno", "ES", "07:00 – 15:00", "Musterstadt Gbf", "Nächste Schicht", "Probeheim"]) expect(h).toContain(w); expect(h.toLowerCase()).not.toContain("wird geladen");
    expect(h.match(/<button/g)).toHaveLength(6); expect(h).not.toContain("ma-tabbar"); expect(h).toContain('aria-current="page"'); expect(h).not.toContain("nicht gelesen");
  });
  it("AUS, oder ohne Schicht für heute : nur das Startbild", async () => {
    for (const h of [await html({ "ma:heute_block_1219": "an" }), await html(AN, { "josan:ma:heute": karte({ heute: null }) }), await html(AN, { "josan:ma:heute": karte({ konto: "k2" }) })]) { expect(h).not.toContain("masb"); expect(h).toContain("wird geladen"); }
  });
});
