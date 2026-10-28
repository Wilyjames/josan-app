// ============================================================
//  EXT-04 · CH1 — DIE EIGENE NACHRICHT KAM ERST NACH DEM RELOAD (28.10.2026).
//
//  Écran-Test Staging (Bericht 4): nach „➤“ erschien die eigene Nachricht
//  erst nach einem Reload. Konsole: `chat:… Kanal abgewiesen (CHANNEL_ERROR)
//  — Unauthorized` → nur das 15-s-Netz. Und die Relektüre direkt nach dem
//  Senden kann den Stand VOR dem Schreiben liefern (storage.js n°460 ②).
//
//  Gemessen am ECHTEN `useKonversation` (React auf Hooks reduziert, kein DOM):
//   ① nach einem gelungenen Senden steht die Nachricht im Faden, auch wenn
//      der Server noch den alten Stand liefert — und nie doppelt, sobald er
//      sie liefert;
//   ② ein abgewiesenes Senden zeigt nichts;
//   ③ solange `chat:<id>` abgewiesen ist, liest der offene Faden alle 3 s;
//      lebender, nie verlangter Kanal oder verstecktes Tab: kein Polling.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const KONV = "s_kw44_b1_t2";
let serverStand = [];
const gesendet = [];

async function konversation() {
  vi.resetModules();
  vi.doMock("react", async (orig) => ({ ...(await orig()), useEffect: () => {}, useMemo: (f) => f() }));
  vi.doMock("@tanstack/react-query", async (orig) => ({ ...(await orig()),
    useQuery: (o) => { konversation.optionen = o; return { data: serverStand, isLoading: false, error: null }; } }));
  vi.doMock("../repository.js", async (orig) => ({ ...(await orig()),
    chatRepository: {
      nachrichten: async () => serverStand,
      senden: async (konvId, msg, opt) => {
        gesendet.push({ konvId, msg, opt });
        if (msg.text === "verboten") return { verboten: "nurLesen" };
        return { msg: { id: "c-neu", text: msg.text, vonId: msg.vonId, vonName: msg.vonName, ts: "2026-10-28T09:00:05Z", gelesenVon: [] } };
      },
    } }));
  const hooks = await import("../hooks.js");
  const { vorabLeeren } = await import("../eigeneVorab.js");
  vorabLeeren();
  return { hooks, neu: () => hooks.useKonversation(KONV, "ma-dorian", { michName: "Dorian" }) };
}

const ALT = { id: "c-alt", text: "Moin", vonId: "ma-paul", ts: "2026-10-28T09:00:00Z", gelesenVon: [] };

beforeEach(() => { serverStand = [ALT]; gesendet.length = 0; });
afterEach(() => { vi.resetModules(); vi.doUnmock("react"); vi.doUnmock("@tanstack/react-query"); vi.doUnmock("../repository.js"); });

describe("EXT-04 · CH1 · die eigene Nachricht steht sofort im Faden", () => {
  it("① gesendet, Server noch auf altem Stand → die Nachricht ist trotzdem sichtbar", async () => {
    const { neu } = await konversation();
    await neu().senden({ text: "Bin da", sendeSchluessel: "k1" });
    const ids = neu().list.map((m) => m.id);
    expect(ids, "die eigene Nachricht fehlt bis zum Reload").toEqual(["c-alt", "c-neu"]);
  });

  it("① sobald der Server sie liefert: genau EINMAL", async () => {
    const { neu } = await konversation();
    await neu().senden({ text: "Bin da", sendeSchluessel: "k1" });
    serverStand = [ALT, { id: "c-neu", text: "Bin da", vonId: "ma-dorian", ts: "2026-10-28T09:00:05Z" }];
    expect(neu().list.map((m) => m.id)).toEqual(["c-alt", "c-neu"]);
    serverStand = [ALT, { id: "c-neu", text: "Bin da", vonId: "ma-dorian", ts: "2026-10-28T09:00:05Z" }];
    expect(neu().list.length, "kein Geist aus dem Vorab-Register").toBe(2);
  });

  it("② ein abgewiesenes Senden zeigt nichts an", async () => {
    const { neu } = await konversation();
    await neu().senden({ text: "verboten" });
    expect(neu().list.map((m) => m.id)).toEqual(["c-alt"]);
  });

  it("③ CHANNEL_ERROR auf chat:<id> → Polling 3 s; lebend / nie verlangt / verstecktes Tab → keins", async () => {
    const { hooks } = await konversation();
    hooks.useKonversation(KONV, "ma-dorian");
    expect(typeof konversation.optionen.refetchInterval, "der offene Faden hat kein Netz").toBe("function");
    const { chatNetzIntervall } = hooks;
    expect(chatNetzIntervall(KONV, { kanal: { status: "CHANNEL_ERROR" }, versteckt: false })).toBe(3000);
    expect(chatNetzIntervall(KONV, { kanal: { status: "TIMED_OUT" }, versteckt: false })).toBe(3000);
    expect(chatNetzIntervall(KONV, { kanal: { status: "SUBSCRIBED" }, versteckt: false })).toBe(false);
    expect(chatNetzIntervall(KONV, { kanal: null, versteckt: false }), "Demo/lokal: kein Kanal, kein Polling").toBe(false);
    expect(chatNetzIntervall(KONV, { kanal: { status: "CHANNEL_ERROR" }, versteckt: true })).toBe(false);
  });
});
