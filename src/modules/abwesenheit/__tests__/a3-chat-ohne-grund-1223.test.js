// A3-PERSONAL · 23.12.2026 (Entscheid) — das ganze Büro liest den Chat : der Grund einer Ablehnung oder eines Stornos steht
// im Antrag, nicht in der Nachricht. Die Glocke der Person selbst sagt ihn weiter.
import { describe, it, expect, vi } from "vitest";
const glocken = vi.fn(async () => ({}));
vi.mock("../../notifications/repository.js", async (orig) => { const m = await orig(); return { ...m, notificationsRepository: { ...m.notificationsRepository, sende: (g) => glocken(g) } }; });
const { maNachricht, abwesenheitWirkung } = await import("../wirkung.js");
const { maGrundText } = await import("../maAntragListe.js");
const A = { id: "a1", typ: "krank", name: "Probe Person", maId: "m1", von: "2026-11-20", bis: "2026-11-24", status: "abgelehnt" };
const sd = { mitarbeiter: [{ id: "m1", name: "Probe Person" }] };

describe("der Grund bleibt aus dem Chat", () => {
  it("Storno, auch aus der Zeiterfassung : kein Grund, ein Hinweis ; Rückfrage : die Frage steht da", () => {
    for (const herkunft of ["entscheidung", "zeiterfassung"]) {
      const t = maNachricht(A, "storniert", { sd, herkunft, grund: "GEHEIM" }).text;
      expect(t).not.toContain("GEHEIM"); expect(t).toMatch(/storniert — Grund steht im Antrag · 20\.11\.2026 – 24\.11\.2026$/);
    }
    expect(maNachricht(A, "rueckfrage", { sd, grund: "Welcher Zeitraum gilt?" }).text).toContain("Welcher Zeitraum gilt?");
    expect(maNachricht(A, "storniert", { sd }).text).not.toContain("Grund");
  });
  it("Chat ohne Grund, Glocke der Person mit Grund ; im Antrag bleibt er lesbar", async () => {
    let chat = [];
    await abwesenheitWirkung({ vorher: { ...A, status: "eingereicht" }, nachher: { ...A, status: "storniert" }, data: { stammdaten: sd }, setMsgs: (f) => { chat = f(chat); return true; }, grund: "GEHEIM" });
    await new Promise((r) => setTimeout(r, 0));
    expect(chat).toHaveLength(1); expect(JSON.stringify(chat)).not.toContain("GEHEIM");
    expect(glocken).toHaveBeenCalledTimes(1); expect(glocken.mock.calls[0][0]).toMatchObject({ an: "ma:m1" }); expect(glocken.mock.calls[0][0].text).toContain("GEHEIM");
    expect(maGrundText({ ...A, grund: "GEHEIM" })).toBe("GEHEIM");
  });
});
