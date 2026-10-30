// ============================================================
//  30.10.2026 · K3-FIX-GPT-RETEST — Audit GPT P10/P11 : DER OFFLINE-SPIEGEL
//  BEI `read_from["chat:bilanz"] = "server"`.
//  Misst die Abweichung, die EXT-32 benannt hat (der Bilanz-Weg liest die
//  Fäden nicht, also frischt er weder Spiegel noch Speicher auf), damit der
//  Staging-Retest und der Inhaber-Entscheid E28 eine Zahl haben:
//   ① AUS : online lesen, dann offline neu laden → der Posteingang zeigt den
//     Stand von online (Parität);
//   ② AN : online stimmt der Posteingang (Bilanz), offline nach dem Neuladen
//     zeigt er den ÄLTEREN Spiegel — genau die benannte Abweichung;
//   ③ AN : ein Faden, der online GEÖFFNET wurde (sGet), ist offline aktuell —
//     die Abweichung trifft nur Fäden, die man nicht geöffnet hat;
//   ④ AN : der Bilanz-Weg schreibt nichts in den Spiegel und keinen Wert.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const schalter = vi.hoisted(() => ({ an: false }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), chatBilanzServer: () => schalter.an }));

const alterWindow = globalThis.window;
const alterLs = globalThis.localStorage;
afterEach(() => {
  schalter.an = false;
  if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow;
  if (alterLs === undefined) delete globalThis.localStorage; else globalThis.localStorage = alterLs;
  vi.restoreAllMocks(); vi.resetModules();
});

function platte() {
  const m = new Map();
  return { m, get length() { return m.size; }, key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); }, clear: () => m.clear() };
}

async function speicher(daten, { offline = false } = {}) {
  const { chatBilanz } = await import("../../modules/chat/logic.js");
  const weg = () => { const e = new TypeError("Failed to fetch"); throw e; };
  globalThis.window = { storage: {
    VIELE_MAX: 60,
    async get(k) { if (offline) weg(); const r = daten.get(k); return r ? { value: r, version: 1, da: true } : null; },
    async getViele(keys) { if (offline) weg(); const o = {}; for (const k of keys) if (daten.has(k)) o[k] = { value: daten.get(k), version: 1, da: true }; return o; },
    async set(k, v) { if (offline) weg(); daten.set(k, v); return { version: 2 }; },
    async chatBilanz(gruppen, mich) {
      if (offline) weg();
      const zeilen = [];
      gruppen.forEach((g, gruppe) => {
        const stores = g.filter((k) => daten.has(k)).map((k) => JSON.parse(daten.get(k)));
        if (!stores.length) return;
        const ms = stores.flatMap((s) => (Array.isArray(s.messages) ? s.messages : [])).filter(Boolean);
        const l = ms[ms.length - 1];
        zeilen.push({ gruppe, anzahl: ms.length, ungelesen: chatBilanz({ messages: ms }, mich).ungelesen,
          letzte: l ? { ts: l.ts, text: l.text, vonName: l.vonName ?? null, vonRolle: l.vonRolle ?? null } : null,
          von_ma: [...ms].reverse().filter((m) => !m.vonRolle && typeof m.vonName === "string").slice(0, 5).map((m) => ({ vonName: m.vonName, vonId: m.vonId ?? null })),
          archiviert_am: null, archiviert_von: null });
      });
      return { zeilen, unsicher: [] };
    },
  }, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
}

/** Ein Tab: Module frisch (= Neuladen), die Platte (localStorage) bleibt. */
async function tab(daten, opts) {
  vi.resetModules();
  await speicher(daten, opts);
  const storage = await import("../../lib/storage.js"); storage.setDemo(false);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  const { chatRepository, CHAT_KONV_KEY } = await import("../../modules/chat/repository.js");
  return { chatRepository, CHAT_KONV_KEY };
}
const boite = (r) => r.chatRepository.abteilungPosteingang({ drole: "chefin", michId: "gf" });

async function welt() {
  const { abteilungKonvId } = await import("../../modules/chat/logic.js");
  const { CHAT_KONV_KEY } = await import("../../modules/chat/repository.js");
  const k = abteilungKonvId("lohn", "M3 Muster Mann3");
  const m1 = { id: "c1", text: "Frage", vonName: "M3 Muster Mann3", vonId: "m3", ts: "2026-10-26T07:00:00.000Z", gelesenVon: [] };
  const m2 = { id: "c2", text: "Noch eine Frage", vonName: "M3 Muster Mann3", vonId: "m3", ts: "2026-10-28T07:00:00.000Z", gelesenVon: [] };
  const alt = JSON.stringify({ messages: [m1] });
  const neu = JSON.stringify({ messages: [m1, m2] });
  const daten = new Map([["app:stammdaten", JSON.stringify({ mitarbeiter: [{ id: "m3", name: "M3 Muster Mann3" }] })],
    [CHAT_KONV_KEY(k), neu], ["state:chatindex", JSON.stringify([k])]]);
  // Der Spiegel trägt den Stand von gestern (eine Nachricht), der Server zwei.
  const ls = platte(); ls.setItem("spiegel:" + CHAT_KONV_KEY(k), alt);
  globalThis.localStorage = ls;
  return { daten, k, key: CHAT_KONV_KEY(k), ls, neu };
}
const kurz = (b) => b.map((z) => ({ konvId: z.konvId, anzahl: z.anzahl, ungelesen: z.ungelesen, letzterText: z.letzterText }));

describe("GPT-RETEST P10/P11 — Offline-Spiegel und chat:bilanz", () => {
  it("① AUS : online gelesen, offline neu geladen → derselbe Posteingang (Parität)", async () => {
    const { daten, ls, key, neu } = await welt();
    const online = await boite(await tab(daten));
    expect(ls.getItem("spiegel:" + key)).toBe(neu);
    const offline = await boite(await tab(daten, { offline: true }));
    expect(kurz(offline)).toEqual(kurz(online));
    expect(online[0].anzahl).toBe(2);
  });

  it("② AN : online richtig (Bilanz), offline nach Neuladen der ältere Spiegel — die benannte Abweichung", async () => {
    const { daten, ls, key } = await welt();
    schalter.an = true;
    const online = await boite(await tab(daten));
    expect(online[0].anzahl).toBe(2);
    expect(JSON.parse(ls.getItem("spiegel:" + key)).messages).toHaveLength(1);
    const offline = await boite(await tab(daten, { offline: true }));
    expect(offline[0].anzahl).toBe(1);
    expect(offline[0].letzterText).toBe("Frage");
  });

  it("③ AN : ein online geöffneter Faden ist offline aktuell", async () => {
    const { daten, ls, key, neu } = await welt();
    schalter.an = true;
    const r = await tab(daten);
    await boite(r);
    const { sGet } = await import("../../lib/storage.js");
    await sGet(key, null);
    expect(ls.getItem("spiegel:" + key)).toBe(neu);
    const offline = await boite(await tab(daten, { offline: true }));
    expect(offline[0].anzahl).toBe(2);
  });

  it("④ AN : der Bilanz-Weg schreibt weder Spiegel noch Wert", async () => {
    const { daten, ls } = await welt();
    schalter.an = true;
    const vorher = new Map(ls.m); const datenVorher = new Map(daten);
    await boite(await tab(daten));
    const spiegelNeu = [...ls.m.keys()].filter((k) => k.startsWith("spiegel:chat:konv:") && ls.m.get(k) !== vorher.get(k));
    expect(spiegelNeu).toEqual([]);
    expect([...daten.entries()].filter(([k]) => k.startsWith("chat:konv:"))).toEqual([...datenVorher.entries()].filter(([k]) => k.startsWith("chat:konv:")));
  });
});
