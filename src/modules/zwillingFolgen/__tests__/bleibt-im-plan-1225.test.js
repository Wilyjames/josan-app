// T2, 25.12.2026 · « Ablehnen » und « Zurücknehmen » : wer im Plan bleibt. Erfundene Welt.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
let an = true;
vi.mock("../schalter.js", async (o) => ({ ...(await o()), folgenVorGesteAn: () => an }));
const { satzFreigabeZurueck, satzVorAblehnen, satzVorZurueck, wegSachen } = await import("../bleibtImPlan1225.js");
const HEUTE = "2026-12-25", tag = (uhrzeit, status = "") => ({ uhrzeit, status, kunde: "Kunde Eins" }), leer = () => ({});
const pd = (gemeldet, maId, ab = "", abMaId = "") => ({ gemeldet, maId, abgerechnet: ab, abMaId, funktion: "100 SI" });
const woche = (monday, zellen, status = {}) => ({ tag: "W" + monday.getDate(), monday, blocks: [{ titles: Array(7).fill("Übungstal Tunnel"), days: Array.from({ length: 7 }, (_, d) => tag("06:00-14:00", status[d])), pers: zellen.map((z) => ({ perDay: Array.from({ length: 7 }, (_, d) => z[d] || leer()) })) }] });
const W = () => [woche(new Date(2026, 11, 21), [{ 3: pd("Ida Fantasius", "m1"), 5: pd("Ida Fantasius", "m1"), 6: pd("Enno Sandmark", "m2") }]), woche(new Date(2026, 11, 28), [{ 0: pd("Ida Fantasius", "m1", "Arvid Brachfeld", "m3"), 1: pd("Ida Fantasius", "m1") }])];
const A = (o) => ({ id: "a", typ: "urlaub", maId: "m1", name: "Ida Fantasius", von: "2026-12-24", bis: "2026-12-29", status: "eingereicht", ...o });
beforeEach(() => { an = true; }); afterEach(() => { an = true; });
describe("vor « Ablehnen »", () => {
  it("nennt die kommenden Schichten der Person, die vergangene nicht, den Ersatz mit Namen", () => {
    expect(satzVorAblehnen(A(), W(), HEUTE)).toBe("Ida Fantasius bleibt im Plan: Sa 26.12. Übungstal Tunnel, Di 29.12. Übungstal Tunnel. Arvid Brachfeld übernimmt weiter: Mo 28.12. Übungstal Tunnel.");
  });
  it("sagt nichts, wenn nichts Kommendes da ist, die Woche fehlt, der Antrag etwas anderes ist oder der Schalter aus ist", () => {
    expect(satzVorAblehnen(A({ bis: "2026-12-24" }), W(), HEUTE)).toBe(""); expect(satzVorAblehnen(A(), null, HEUTE)).toBe(""); expect(satzVorAblehnen(A({ typ: "vorschuss" }), W(), HEUTE)).toBe("");
    an = false; expect(satzVorAblehnen(A(), W(), HEUTE)).toBe("");
  });
  it("eine stornierte Schicht bleibt nicht im Plan ; ein Namensvetter mit anderer maId zählt nicht", () => {
    expect(satzVorAblehnen(A(), [woche(new Date(2026, 11, 21), [{ 5: pd("Ida Fantasius", "m1") }], { 5: "Storniert" })], HEUTE)).toBe(""); expect(satzVorAblehnen(A({ maId: "m9" }), W().slice(0, 1), HEUTE)).toBe("");
  });
  it("mehr als drei Schichten : drei und die Zahl der weiteren", () => { const z = Object.fromEntries([0, 1, 2, 3, 4].map((d) => [d, pd("Ida Fantasius", "m1")])); expect(satzVorAblehnen(A({ bis: "2027-01-03" }), [woche(new Date(2026, 11, 28), [z])], HEUTE)).toMatch(/Mi 30\.12\. Übungstal Tunnel und 2 weitere\.$/); });
});
it("vor « Zurücknehmen » einer Genehmigung : wieder im Plan, der Ersatz bleibt ; eine Ablehnung hat dem Plan nichts genommen", () => {
  expect(satzVorZurueck(A({ status: "genehmigt" }), W(), HEUTE)).toBe("Ida Fantasius steht weiter im Plan: Sa 26.12. Übungstal Tunnel, Di 29.12. Übungstal Tunnel. Arvid Brachfeld übernimmt weiter: Mo 28.12. Übungstal Tunnel."); expect(satzVorZurueck(A({ status: "abgelehnt" }), W(), HEUTE)).toBe("");
});
it("eine Freigabe zurück : der Ersatz bleibt eingeteilt ; die Schichten des Weges heißen in der Stadt wie im Plan", () => {
  const f = { maId: "m1", maName: "Ida Fantasius", von: "2026-12-24", bis: "2026-12-29", status: "freigegeben" };
  expect(satzFreigabeZurueck(f, W(), HEUTE)).toBe("Arvid Brachfeld übernimmt weiter: Mo 28.12. Übungstal Tunnel."); expect(satzFreigabeZurueck({ ...f, status: "abgelehnt" }, W(), HEUTE)).toBe("");
  expect(wegSachen(["W28|0|1", "W99|0|1"], W())).toEqual([{ id: "schicht:2026-12-28:0-1", name: "Übungstal Tunnel", tag: "2026-12-29" }]);
});
