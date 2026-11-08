// ============================================================
//  26.10.2026 · W2 P10/P11 — LE COURRIER SE LIT PAR LOT, LE BADGE PAR LE FIL.
//
//  P10 : la boîte de la direction formait Abteilungen × hommes (870 couples
//  au relevé, 7 fils réels) et lisait chaque candidat par un `sGet` en série.
//  Elle les lit désormais par `sGetViele` (60 clefs par aller ; seules les
//  clefs qui existent reviennent), avec les mêmes versions et le même repli.
//  P11 : en KV, le badge de non-lus comptait le fil qu'il relisait à part ;
//  il compte désormais le fil lu par SA requête (chatQK), partagé avec
//  l'écran du fil — une lecture, pas deux.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const alterWindow = globalThis.window;
afterEach(() => { if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow; vi.resetModules(); });

function teamSpeicher(daten) {
  const z = { get: 0, getViele: 0, gelesen: [] };
  globalThis.window = { storage: {
    VIELE_MAX: 60,
    async get(k) { z.get++; z.gelesen.push(k); const r = daten.get(k); return r ? { value: r, version: 1, da: true } : null; },
    async getViele(keys) { z.getViele++; const o = {}; for (const k of keys) if (daten.has(k)) o[k] = { value: daten.get(k), version: 1, da: true }; return o; },
    async set(k, v) { daten.set(k, v); return { version: 2 }; },
  }, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
  return z;
}

describe("W2 P10 · la boîte de la direction lit par lot", () => {
  it("40 hommes × 10 Abteilungen : quelques allers groupés, aucun sGet par candidat", async () => {
    const mitarbeiter = Array.from({ length: 40 }, (_, i) => ({ id: "m" + i, name: `M${i} Muster Mann${i}` }));
    const daten = new Map([["app:stammdaten", JSON.stringify({ mitarbeiter })]]);
    vi.resetModules();
    const z = teamSpeicher(daten);
    const storage = await import("../../../lib/storage.js"); storage.setDemo(false);
    const { abteilungKonvId } = await import("../logic.js");
    const { chatRepository, CHAT_KONV_KEY } = await import("../repository.js");
    const konvId = abteilungKonvId("lohn", "M3 Muster Mann3");
    daten.set(CHAT_KONV_KEY(konvId), JSON.stringify({ messages: [{ id: "c1", text: "Frage", vonName: "M3 Muster Mann3",
      ts: "2026-10-26T07:00:00.000Z", gelesenVon: [] }] }));
    daten.set("state:chatindex", JSON.stringify([konvId]));
    const boite = await chatRepository.abteilungPosteingang({ drole: "chefin", michId: "gf" });
    expect(boite.map((f) => f.konvId)).toEqual([konvId]);
    expect(boite[0].ungelesen).toBe(1);
    const konvGets = z.gelesen.filter((k) => k.startsWith("chat:konv:"));
    expect(konvGets, "un sGet par candidat").toEqual([]);
    expect(z.getViele).toBeGreaterThan(0);
    expect(z.getViele, "au plus 60 clefs par aller").toBeLessThanOrEqual(Math.ceil((40 * 10 + 1) / 60));
    expect(storage.gelesenVersion(CHAT_KONV_KEY(konvId)), "la version reste connue (CAS)").toEqual({ da: true, v: 1 });
  });

  it("si la lecture groupée tombe, chaque fil repart par sGet, isolé", async () => {
    const daten = new Map([["app:stammdaten", JSON.stringify({ mitarbeiter: [{ id: "m1", name: "M1 Muster" }] })]]);
    vi.resetModules();
    const z = teamSpeicher(daten);
    globalThis.window.storage.getViele = async () => { throw new Error("réseau"); };
    const storage = await import("../../../lib/storage.js"); storage.setDemo(false);
    const { abteilungKonvId } = await import("../logic.js");
    const { chatRepository, CHAT_KONV_KEY } = await import("../repository.js");
    const konvId = abteilungKonvId("lohn", "M1 Muster");
    daten.set(CHAT_KONV_KEY(konvId), JSON.stringify({ messages: [{ id: "c1", text: "x", vonName: "M1 Muster", ts: "2026-10-26T07:00:00.000Z", gelesenVon: [] }] }));
    daten.set("state:chatindex", JSON.stringify([konvId]));
    const boite = await chatRepository.abteilungPosteingang({ drole: "lohn" });
    expect(boite.map((f) => f.konvId)).toEqual([konvId]);
    expect(z.gelesen).toContain(CHAT_KONV_KEY(konvId));
  });
});

describe("W2 P11 · le badge et le fil partagent une lecture (KV)", () => {
  it("le badge relit le fil par chatQK : l'écran du fil n'a plus rien à relire", async () => {
    vi.resetModules();
    const storage = await import("../../../lib/storage.js");
    storage.setDemo(true);
    for (const k of Object.keys(storage.MEM)) delete storage.MEM[k];
    const { queryClient } = await import("../../../data/queryClient.js");
    queryClient.clear();
    const { chatRepository, chatQK } = await import("../repository.js");
    const nachrichten = vi.spyOn(chatRepository, "nachrichten");
    const bilanz = vi.spyOn(chatRepository, "bilanz");
    const { QueryClientProvider } = await import("@tanstack/react-query");
    const { createElement } = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { useSchichtUnread } = await import("../hooks.js");
    await chatRepository.senden("konv-w2-p11", { text: "Hallo", vonId: "a", vonName: "A" });
    // Le hook se POSE (sa requête entre au cache avec sa fonction), puis on
    // joue cette fonction-là : un banc n'est pas un navigateur.
    function Sonde() { useSchichtUnread(["konv-w2-p11"], "b"); return null; }
    renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(Sonde)));
    const badge = queryClient.getQueryCache().find({ queryKey: ["chat-unread", "b", "konv-w2-p11"] });
    expect(await badge.fetch()).toEqual({ "konv-w2-p11": 1 });
    expect(bilanz).not.toHaveBeenCalled();
    expect(nachrichten).toHaveBeenCalledTimes(1);
    // Le fil ouvert retrouve le MÊME cache, sans relire.
    expect(queryClient.getQueryData(chatQK("konv-w2-p11")).length).toBe(1);
    await queryClient.fetchQuery({ queryKey: chatQK("konv-w2-p11"), queryFn: () => chatRepository.nachrichten("konv-w2-p11"), staleTime: Infinity });
    expect(nachrichten).toHaveBeenCalledTimes(1);
    nachrichten.mockRestore(); bilanz.mockRestore();
    queryClient.clear();
    storage.setDemo(false);
  });
});
