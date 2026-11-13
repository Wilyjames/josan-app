// AUDIT2-1113 · A2-gestes-06 (moyenne) et -11 (mineure) — les cloches de la Notation suivent l'affaire.
// 06 : « ✓ Erledigt » posé à la main retirait rien : le MA gardait « Stellungnahme erbeten » (wichtig).
// 11 : « Löschen » laissait au bureau « Stellungnahme beantwortet » vers une affaire supprimée.
import { it, expect, vi, beforeEach } from "vitest";
const meldungen = new Map();
vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: {
    async sende(m) { meldungen.set(m.id, m); return m; },
    async zurueckziehen(id) { meldungen.delete(id); return { id }; },
  },
}));
const { MEM, setDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { notationRepository } = await import("../../../modules/notation/repository.js");
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); meldungen.clear();
  setVerlaufAkteur({ name: "EL", rolle: "einsatzleiter", drole: "einsatzleiter" }); });

it("A2-gestes-06 · « Erledigt » retire la demande au MA", async () => {
  const s = await notationRepository.stellungnahmeSpeichern({ baustelle: "B", betreff: "X", verursacher: ["m1"], erstelltVon: "einsatzleiter" });
  expect(meldungen.has("stellungnahme:" + s.id + ":m1")).toBe(true);
  await notationRepository.stellungnahmeStatus({ id: s.id, status: "erledigt", wer: "einsatzleiter" });
  expect(meldungen.has("stellungnahme:" + s.id + ":m1")).toBe(false);
});
it("A2-gestes-11 · « Löschen » retire aussi la cloche bureau « beantwortet »", async () => {
  const s = await notationRepository.stellungnahmeSpeichern({ baustelle: "B", betreff: "X", verursacher: ["m1"], erstelltVon: "einsatzleiter" });
  await notationRepository.stellungnahmeAntworten({ id: s.id, mitarbeiterId: "m1", text: "Zug fiel aus", wer: "m1" });
  expect(meldungen.has("stellungnahme-antwort:" + s.id + ":m1")).toBe(true);
  await notationRepository.stellungnahmeLoeschen(s.id, "falsch");
  expect([...meldungen.keys()]).toEqual([]);
});
