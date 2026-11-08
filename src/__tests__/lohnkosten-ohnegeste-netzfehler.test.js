// ============================================================
//  29.10.2026 · PRÜFER-6 (Analyse #36 6497997785, Koordinator 18:33 6498012217) —
//  DER ERÖFFNUNGS-DÉPÔT REIHT SICH BEI NETZFEHLER NICHT EIN.
//  Gemessen : mit `ohneGeste` ging ein Dépôt bei Netzfehler (route.abort, Funkloch mit
//  Netzanzeige) in die Warteschlange, meldete `geschrieben: true`, schrieb eine Verlauf-Zeile
//  « lohnkosten_hinterlegt » ohne Ankunft, und die OfflineLeiste wiederholte beides alle 10 s.
//  Regel : ohne Geste wird bei Netzfehler NICHT eingereiht — höchstens ein Versuch je Seite,
//  das nächste Öffnen rechnet neu. 403/42501 : wie bisher (Sperre, Auflage ②).
//  Gerüst wie k4-lesen-schreibt-nie-lohnkosten.test.js. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const PROD_ZEILEN = [
  { rolle: "administrator", permission: "schreiben.lohnkosten_ablage" }, { rolle: "administrator", permission: "schreiben.verlauf" },
  { rolle: "geschaeftsfuehrung", permission: "schreiben.lohnkosten_ablage" }, { rolle: "geschaeftsfuehrung", permission: "schreiben.verlauf" },
  { rolle: "lohn", permission: "schreiben.lohnkosten_ablage" },
];
const MASTER = { name: "Master (erfunden)", rolle: "Administrator", drole: "master" };
const AG = { "Baustelle Nord (erfunden)": 123400, "Baustelle Süd (erfunden)": 56700 };
const LESE = new Set(["get", "getViele", "getPraefix", "getPraefixMit", "getBereich", "kopf", "teilVorlesen", "subscribe", "kontoId", "sitzungBeenden"]);

// modus : "ok" | "403" (Wächter antwortet 403/42501) | "netz" (Wächter = route.abort → fetch wirft)
function hostWelt(st) {
  const lager = new Map(); const schreib = []; const angekommen = [];
  const host = new Proxy({}, {
    get(_, name) {
      if (name === "then") return undefined;
      if (name === "get") return async (k) => (lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null);
      if (name === "subscribe") return () => () => {};
      if (name === "sitzungBeenden") return () => {};
      if (LESE.has(name)) return undefined;
      return async (k, v) => {
        schreib.push(`${String(name)}:${k}`);
        if (st.modus === "403") throw { code: "42501", message: "Schreibwache (erfunden)", status: 403 };
        if (st.modus === "netz") throw new TypeError("Failed to fetch");
        if (typeof v === "string") lager.set(k, v);
        angekommen.push(`${String(name)}:${k}`);
        return { version: 2 };
      };
    },
  });
  return { host, schreib, lager, angekommen };
}
let welt, S, R, LK, V;
const lagerVon = (m) => ({ getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) });
async function laden(st, { w = null, sitzung = new Map(), ls = new Map() } = {}) {
  welt = w || hostWelt(st);
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", lagerVon(ls));
  vi.stubGlobal("sessionStorage", lagerVon(sitzung));
  vi.resetModules();
  S = await import("../lib/storage.js");
  R = await import("../lib/rechteSpeicher.js");
  V = await import("../lib/verlauf.js");
  LK = await import("../modules/statistik/lohnkosten.js");
  S.setDemo(false); window.storage = welt.host;
  R.setRechteZeilen(PROD_ZEILEN);
  V.setVerlaufAkteur(MASTER);
  LK._ablageVersuchtLeeren();
}
const ruhe = async () => { for (let i = 0; i < 30; i++) await new Promise((r) => setTimeout(r, 0)); };
const ablage = () => welt.schreib.filter((x) => /state:lohnkosten$/.test(x)).length;
const verlauf = () => welt.schreib.filter((x) => /state:eventlog/.test(x)).length;

beforeEach(() => { vi.spyOn(console, "warn").mockImplementation(() => {}); vi.spyOn(console, "info").mockImplementation(() => {}); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("Eröffnungs-Dépôt (ohneGeste) : 403 und Netzfehler", () => {
  it("① Wächter = 403 : genau 1 PATCH, 0 Verlauf, nichts in der Warteschlange, Sperre über das Neuladen", async () => {
    const st = { modus: "403" }; const w = hostWelt(st); const sitzung = new Map();
    await laden(st, { w, sitzung });
    const r = await LK.lohnkostenAblegen("2026-W44", AG); await ruhe();
    expect(r.geschrieben).toBe(false);
    expect([ablage(), verlauf()]).toEqual([1, 0]);
    expect(S.ausstehendeSchreibungen()).toEqual([]);
    await laden(st, { w, sitzung });   // Neuladen im selben Tab
    await LK.lohnkostenAblegen("2026-W44", AG); await ruhe();
    expect(ablage(), "kein zweiter Versuch nach Neuladen").toBe(1);
  });
  it("② Netzfehler (route.abort / Funkloch) : 1 PATCH, 0 Verlauf, nichts eingereiht, kein Rejeu ; je Seite höchstens 1 Versuch", async () => {
    const st = { modus: "netz" }; const w = hostWelt(st); const sitzung = new Map(); const ls = new Map();
    await laden(st, { w, sitzung, ls });
    const r = await LK.lohnkostenAblegen("2026-W44", AG); await ruhe();
    expect(r.geschrieben, "nichts ist angekommen — der Dépôt sagt es").toBe(false);
    expect([ablage(), verlauf()], "1 PATCH, keine Verlauf-Zeile").toEqual([1, 0]);
    expect(S.ausstehendeSchreibungen(), "nichts eingereiht").toEqual([]);
    for (let i = 0; i < 20; i++) { await S.ausstandSenden(); await ruhe(); }   // OfflineLeiste : alle 10 s
    await LK.lohnkostenAblegen("2026-W44", AG); await ruhe();                   // dieselbe Seite rechnet neu
    expect([ablage(), verlauf()], "kein Rejeu, kein zweiter Versuch auf derselben Seite").toEqual([1, 0]);
    await laden(st, { w, sitzung, ls });                                        // Neuladen : keine Sperre (kein 403)
    await LK.lohnkostenAblegen("2026-W44", AG); await ruhe();
    expect(ablage(), "die nächste Seite versucht genau einmal").toBe(2);
    expect(w.angekommen).toEqual([]);
  });
  it("③ echter berechtigter Nutzer, Netz gut : genau 1 Dépôt + Verlauf je veraltetem Stand ; erneutes Öffnen (auch nach Neuladen) : 0", async () => {
    const st = { modus: "ok" }; const w = hostWelt(st); const sitzung = new Map();
    await laden(st, { w, sitzung });
    const r = await LK.lohnkostenAblegen("2026-W44", AG); await ruhe();
    expect(r.geschrieben).toBe(true);
    const v1 = verlauf();
    expect([ablage(), v1 > 0]).toEqual([1, true]);
    await LK.lohnkostenAblegen("2026-W44", AG); await ruhe();
    await laden(st, { w, sitzung });
    const r2 = await LK.lohnkostenAblegen("2026-W44", AG); await ruhe();
    expect(r2.grund).toBe("unverändert");
    expect([ablage(), verlauf()]).toEqual([1, v1]);
    expect(S.ausstehendeSchreibungen()).toEqual([]);
  });
  it("④ Netz fällt kurz aus und kommt wieder : am Ende genau 1 Dépôt auf dem Server, Warteschlange leer, danach Ruhe", async () => {
    const st = { modus: "netz" }; const w = hostWelt(st); const sitzung = new Map(); const ls = new Map();
    await laden(st, { w, sitzung, ls });
    await LK.lohnkostenAblegen("2026-W44", AG); await ruhe();
    for (let i = 0; i < 3; i++) { await S.ausstandSenden(); await ruhe(); }   // 3 Rejeus im Funkloch
    st.modus = "ok";
    await S.ausstandSenden(); await ruhe();                                     // Netz zurück
    await laden(st, { w, sitzung, ls });                                        // nächstes Öffnen
    await LK.lohnkostenAblegen("2026-W44", AG); await ruhe();
    expect(w.angekommen.filter((x) => /state:lohnkosten$/.test(x)), "genau 1 Dépôt angekommen").toHaveLength(1);
    expect(w.lager.has("state:lohnkosten")).toBe(true);
    expect(S.ausstehendeSchreibungen(), "Warteschlange leer").toEqual([]);
    const n = ablage();
    await LK.lohnkostenAblegen("2026-W44", AG); await ruhe();
    await laden(st, { w, sitzung, ls });
    const r2 = await LK.lohnkostenAblegen("2026-W44", AG); await ruhe();
    expect(r2.grund).toBe("unverändert");
    expect(ablage(), "danach kein PATCH mehr").toBe(n);
  });
});
