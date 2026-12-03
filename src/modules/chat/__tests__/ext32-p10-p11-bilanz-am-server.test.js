// ============================================================
//  EXT-32 · 28.10.2026 — Audit 26.10 P10/P11 : LE BILAN DES FILS AU SERVEUR.
//  Interrupteur `read_from["chat:bilanz"] = "server"` (éteint par défaut).
//  Le calcul SQL est éprouvé contre chatBilanz dans
//  src/__tests__/ext32/chat-faden-bilanz-pglite.test.js ; ici, le CÂBLAGE :
//   ① P10 allumé : 40 hommes × 10 Abteilungen → aucun fil rapatrié (0 getViele,
//     0 GET chat:konv), 2 appels de bilan (400 candidats, 200 groupes par appel) ; la boîte est
//     IDENTIQUE à celle de la lecture d'avant (mêmes champs, même ordre,
//     même réparation de l'index) ;
//   ② P10 : un groupe que le serveur ne juge pas (part propre / file) se lit
//     comme avant ; un bilan qui lève : tout comme avant ;
//   ③ P11 allumé : le badge vient du bilan, le fil n'est pas relu ;
//   ④ éteint : rien ne change (aucun appel de bilan).
//  ROUGE SANS LE FIX : ① compte des getViele, ③ relit le fil.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const schalter = vi.hoisted(() => ({ an: false }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), chatBilanzServer: () => schalter.an }));

const alterWindow = globalThis.window;
afterEach(() => { schalter.an = false; if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow; vi.resetModules(); });

/** Le serveur simulé : la règle de chatBilanz sur les blobs, sans les renvoyer. */
async function teamSpeicher(daten, { bilanzFehler = false, unsicher = [] } = {}) {
  const { chatBilanz } = await import("../logic.js");
  const z = { get: [], getViele: 0, bilanz: [], gesetzt: [] };
  globalThis.window = { storage: {
    VIELE_MAX: 60,
    async get(k) { z.get.push(k); const r = daten.get(k); return r ? { value: r, version: 1, da: true } : null; },
    async getViele(keys) { z.getViele++; const o = {}; for (const k of keys) if (daten.has(k)) o[k] = { value: daten.get(k), version: 1, da: true }; return o; },
    async set(k, v) { z.gesetzt.push(k); daten.set(k, v); return { version: 2 }; },
    async chatBilanz(gruppen, mich, dedup) {
      z.bilanz.push(gruppen.length);
      if (bilanzFehler) throw new Error("PGRST202");
      const zeilen = [];
      gruppen.forEach((g, gruppe) => {
        const stores = g.filter((k) => daten.has(k)).map((k) => JSON.parse(daten.get(k)));
        if (!stores.length) return;
        const gesehen = new Set(); const ms = [];
        for (const s of stores) for (const m of (Array.isArray(s.messages) ? s.messages : []).filter(Boolean)) {
          const id = m.id ? String(m.id) : null; if (dedup && id) { if (gesehen.has(id)) continue; gesehen.add(id); } ms.push(m);
        }
        const erste = (Array.isArray(stores[0].messages) ? stores[0].messages : []).filter(Boolean);
        const l = erste[erste.length - 1];
        zeilen.push({ gruppe, anzahl: ms.length, ungelesen: chatBilanz({ messages: ms }, mich).ungelesen,
          letzte: l ? { ts: l.ts, text: l.text, vonName: l.vonName ?? null, vonRolle: l.vonRolle ?? null } : null,
          von_ma: [...erste].reverse().filter((m) => !m.vonRolle && typeof m.vonName === "string" && m.vonName !== "—").slice(0, 5).map((m) => ({ vonName: m.vonName, vonId: m.vonId ?? null })),
          archiviert_am: stores[0].archiviertAm ?? null, archiviert_von: stores[0].archiviertVon ?? null });
      });
      return { zeilen, unsicher };
    },
  }, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
  return z;
}
async function boite(daten, opts = {}) {
  vi.resetModules();
  const z = await teamSpeicher(daten, opts);
  const storage = await import("../../../lib/storage.js"); storage.setDemo(false);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  const { chatRepository } = await import("../repository.js");
  const b = await chatRepository.abteilungPosteingang({ drole: "chefin", michId: "gf" });
  return { b, z };
}
async function welt() {
  const { abteilungKonvId } = await import("../logic.js");
  const { CHAT_KONV_KEY } = await import("../repository.js");
  const mitarbeiter = Array.from({ length: 40 }, (_, i) => ({ id: "m" + i, name: `M${i} Muster Mann${i}` }));
  const k1 = abteilungKonvId("lohn", "M3 Muster Mann3"), k2 = abteilungKonvId("verwaltung", "M7 Muster Mann7");
  const daten = new Map([["app:stammdaten", JSON.stringify({ mitarbeiter })],
    [CHAT_KONV_KEY(k1), JSON.stringify({ messages: [{ id: "c1", text: "Frage  zur\nAbrechnung", vonName: "M3 Muster Mann3", vonId: "m3", ts: "2026-10-26T07:00:00.000Z", gelesenVon: [] },
      { id: "c2", text: "Antwort", vonName: "Büro", vonRolle: "lohn", vonId: "gf", ts: "2026-10-26T08:00:00.000Z", gelesenVon: ["m3"] }], archiviertAm: "2026-10-27T08:00:00.000Z", archiviertVon: "gf" })],
    [CHAT_KONV_KEY(k2), JSON.stringify({ messages: [{ id: "d1", text: "Urlaub?", vonName: "M7 Muster Mann7", vonId: "m7", ts: "2026-10-27T07:00:00.000Z" }] })],
    ["state:chatindex", JSON.stringify([k1])]]);   // k2 manque à l'index : la réparation passe
  return { daten, k1, k2 };
}

describe("EXT-32 P10 — la boîte au bilan", () => {
  it("① allumé : aucun fil rapatrié, et la boîte est identique à celle d'avant", async () => {
    const { daten: d0 } = await welt();
    const vorher = await boite(new Map(d0));
    schalter.an = true;
    const { daten: d1, k1, k2 } = await welt();
    const nachher = await boite(d1);
    expect(nachher.z.getViele, "lectures groupées des fils").toBe(0);
    expect(nachher.z.get.filter((k) => k.startsWith("chat:konv:")), "GET de fils").toEqual([]);
    expect(nachher.z.bilanz).toEqual([200, 200]);
    expect(nachher.b.map((f) => f.konvId)).toEqual([k2, k1]);
    expect(nachher.b).toEqual(vorher.b);
    expect(nachher.z.gesetzt).toEqual(vorher.z.gesetzt);   // la même réparation de l'index
    expect(vorher.z.getViele).toBeGreaterThan(0);
  });
  it("② un groupe non jugé se lit comme avant ; un bilan qui lève : tout comme avant", async () => {
    schalter.an = true;
    const { daten: d0 } = await welt();
    const vorher = await boite(new Map(d0), { bilanzFehler: true });
    expect(vorher.z.getViele).toBeGreaterThan(0);
    const { daten: d1 } = await welt();
    const teil = await boite(d1, { unsicher: [0, 1, 2] });
    expect(teil.b).toEqual(vorher.b);
    expect(teil.z.getViele).toBe(1);
  });
});

describe("EXT-32 P11 — le badge au bilan", () => {
  async function badge(an) {
    schalter.an = an;
    vi.resetModules();
    const daten = new Map([["chat:konv:konv-x", JSON.stringify({ messages: [{ id: "1", text: "Hallo", vonId: "a", vonName: "A", ts: "2026-10-28T08:00Z", gelesenVon: [] }] })]]);
    const z = await teamSpeicher(daten);
    const storage = await import("../../../lib/storage.js"); storage.setDemo(false);
    const { queryClient } = await import("../../../data/queryClient.js"); queryClient.clear();
    const { chatRepository } = await import("../repository.js");
    const nachrichten = vi.spyOn(chatRepository, "nachrichten");
    const { QueryClientProvider } = await import("@tanstack/react-query");
    const { createElement } = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { useSchichtUnread } = await import("../hooks.js");
    function Sonde() { useSchichtUnread(["konv-x"], "b"); return null; }
    renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(Sonde)));
    const q = queryClient.getQueryCache().find({ queryKey: ["chat-unread", "b", "konv-x"] });
    const wert = await q.fetch();
    const n = nachrichten.mock.calls.length; nachrichten.mockRestore(); queryClient.clear();
    return { wert, n, z };
  }
  it("③ allumé : le badge vient du bilan, le fil n'est pas relu", async () => {
    const r = await badge(true);
    expect(r.wert).toEqual({ "konv-x": 1 });
    expect(r.n, "fil relu").toBe(0);
    expect(r.z.bilanz).toEqual([1]);
    expect(r.z.get.filter((k) => k.startsWith("chat:konv:"))).toEqual([]);
  });
  it("④ éteint : comme avant, aucun bilan", async () => {
    const r = await badge(false);
    expect(r.wert).toEqual({ "konv-x": 1 });
    expect(r.n).toBe(1);
    expect(r.z.bilanz).toEqual([]);
  });
});
