// S5 · 25.12.2026 — L'IA ne se paie pas deux fois : dix minutes de mémoire, silence quand le quota est vide, et pas d'appel pour une question que les règles lisent.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { kiUmschreiben, kiZuruecksetzen, kiBereit } from "../../modules/assistent/ki.js"; import { istBekannt } from "../../lib/ki/beispiele1224.js";
const ktx = (name, drole = "master") => ({ drole, person: { name } }), gut = () => { const f = vi.fn(async () => ({ data: { art: "umschreibung", satz: "Wer ist morgen frei?", sicher: 100 } })); return f; };
beforeEach(() => { kiZuruecksetzen(); vi.useFakeTimers({ now: new Date("2026-12-25T10:00:00Z"), toFake: ["Date"] }); }); afterEach(() => { vi.useRealTimers(); kiZuruecksetzen(); });
describe("la mémoire de dix minutes", () => {
  it("même question, même personne, même jour : un seul appel ; une autre personne, un autre jour ou onze minutes : un nouvel appel", async () => {
    const aufruf = gut(), q = (kontext, heute = "2026-12-25", s = "wer hat morgen luft") => kiUmschreiben(s, { kontext, heute, aufruf });
    const a = await q(ktx("A")); expect(a.satz).toBe("Wer ist morgen frei?"); a.satz = "kaputt"; expect((await q(ktx("A"), "2026-12-25", "Wer hat morgen Luft?")).satz).toBe("Wer ist morgen frei?"); expect(aufruf).toHaveBeenCalledTimes(1);
    await q(ktx("B")); await q(ktx("A"), "2026-12-26"); expect(aufruf).toHaveBeenCalledTimes(3);
    vi.setSystemTime(new Date("2026-12-25T10:11:00Z")); await q(ktx("A")); expect(aufruf).toHaveBeenCalledTimes(4);
  });
  it("une panne ne se garde pas", async () => { const aufruf = vi.fn(async () => ({ error: { status: 502 } })); for (let i = 0; i < 2; i++) expect(await kiUmschreiben("wer hat luft", { kontext: ktx("A"), aufruf })).toBe(null); expect(aufruf).toHaveBeenCalledTimes(2); });
});
it("quota vide : plus un seul appel pendant un quart d'heure, l'IA n'est plus « prête », puis un nouvel essai", async () => {
  const aufruf = vi.fn(async () => ({ error: { status: 429, context: new Response(JSON.stringify({ grund: "tageskontingent" }), { status: 429 }) } }));
  expect(await kiUmschreiben("wer hat luft", { kontext: ktx("A"), aufruf })).toBe(null); expect(kiBereit()).toBe(false); await kiUmschreiben("wer kann", { kontext: ktx("A"), aufruf }); expect(aufruf).toHaveBeenCalledTimes(1);
  vi.setSystemTime(new Date("2026-12-25T10:16:00Z")); expect(kiBereit()).toBe(true);
});
it("les mêmes mots, dans un autre ordre ou avec un mot de remplissage : les règles la lisent, sans IA ; « nicht » change tout", () => {
  for (const q of ["Welche Rechnungen sind denn noch offen?", "Offen sind welche Rechnungen", "welche rechnungen sind offen"]) expect(istBekannt(q, ktx("A")), q).toBe(true);
  for (const q of ["Welche Rechnungen sind nicht offen", "Welche Rechnungen von Fwd sind offen"]) expect(istBekannt(q, ktx("A")), q).toBe(false);
});
