// J5 (24.12.2026) — Server antwortet mit 503: die Datei wartet auf dem Gerät und geht später von selbst raus.
// Vorher war sie weg, und der Bildschirm zeigte die Fehlerseite des Servers.
import { it, expect, vi, beforeEach, afterEach } from "vitest";
let kaputt, geschrieben;
const HTML = "<html><body>503 Service Temporarily Unavailable</body></html>";
vi.mock("../storage.js", async (o) => ({ ...(await o()), DEMO: false, istTeamModus: () => true,
  sSet: async (k, v) => { const st = k.startsWith("file:") && kaputt(k); if (st) throw Object.assign(new Error(HTML), { status: st }); geschrieben[k] = v; return true; },
  sKopf: async (k) => ({ da: !!geschrieben[k] }), sGet: async (k, d) => geschrieben[k] ?? d }));
const { saveFile, anhangOderOhneNetz, SERVER_PANNE_TEXT, _dateiWarteschlangeSetzen } = await import("../files.js");
const LN = { name: "ln.pdf", type: "application/pdf", data: "data:application/pdf;base64,AAAA" };
const ohnePlatz = { get: async () => null, set: async () => { throw new Error("quota"); }, del: async () => {}, keys: async () => [] };
let m;
beforeEach(() => { vi.useFakeTimers(); kaputt = () => 503; geschrieben = {}; m = new Map();
  _dateiWarteschlangeSetzen({ get: async (k) => m.get(k), set: async (k, v) => { m.set(k, v); }, del: async (k) => { m.delete(k); }, keys: async () => [...m.keys()] }); });
afterEach(async () => { kaputt = () => 0; await vi.advanceTimersByTimeAsync(31000); vi.useRealTimers(); _dateiWarteschlangeSetzen(null); });

it("① Leistungsnachweis bei 503: wartet unter seiner id und geht raus, sobald der Server wieder antwortet", async () => {
  expect(await saveFile("ln-1", LN)).toBe("ln-1"); expect([...m.keys()]).toEqual(["ln-1"]);
  await vi.advanceTimersByTimeAsync(31000); expect([...m.keys()]).toEqual(["ln-1"]);
  kaputt = () => 0; await vi.advanceTimersByTimeAsync(31000);
  expect(m.size).toBe(0); expect(geschrieben["file:ln-1"].data).toBe(LN.data);
});
it("② Anhang (Tankbeleg, Krankmeldung) bei 503 und bei 429: gleich", async () => {
  expect(await anhangOderOhneNetz("b-1", LN)).toEqual({ gespeichert: true, wartet: true, id: "b-1" });
  kaputt = () => 429; expect(await anhangOderOhneNetz("b-2", LN, { einmal: true })).toMatchObject({ gespeichert: true, wartet: true });
});
it("③ kein Platz auf dem Gerät: ein deutscher Satz, nie der Text des Servers", async () => {
  _dateiWarteschlangeSetzen(ohnePlatz);
  await expect(saveFile("ln-2", LN)).rejects.toThrow(SERVER_PANNE_TEXT);
  expect(await anhangOderOhneNetz("b-3", LN)).toEqual({ gespeichert: false, ohneNetz: true });
});
it("④ eine Ablehnung (403) ist keine Panne: nichts wartet, der Fehler kommt an", async () => {
  kaputt = () => 403; await expect(saveFile("ln-3", LN)).rejects.toMatchObject({ status: 403 });
  await expect(anhangOderOhneNetz("b-4", LN)).rejects.toMatchObject({ status: 403 }); expect(m.size).toBe(0);
});
it("⑤ eine Datei, an der der Server scheitert, hält die nächste nicht auf", async () => {
  await saveFile("ln-4", LN); await saveFile("ln-5", LN);
  kaputt = (k) => (k === "file:ln-4" ? 500 : 0); await vi.advanceTimersByTimeAsync(31000);
  expect([...m.keys()]).toEqual(["ln-4"]); expect(geschrieben["file:ln-5"].data).toBe(LN.data);
});
