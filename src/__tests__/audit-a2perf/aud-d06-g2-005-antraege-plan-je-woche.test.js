// ============================================================
//  AUDIT 04.11.2026 · LOT A2 perf · AUD-D06-G2-005 — Anträge : à chaque
//  regard du magasin (`schichtenAbgleichen`, appelé par `uebersicht`), le plan
//  était relu UNE FOIS PAR SCHICHT (trois Tausch d'une même semaine = trois
//  plan_woche_lesen + trois GET plan:week). Il se lit une fois par SEMAINE.
//  Le verdict ne change pas : la Schicht stornierte fait tomber sa demande,
//  les autres restent. Mesure : lectures du plan 3 → 1. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { emptyBlock } from "../../lib/woche.js";

vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => n, zurueckziehen: async () => {} } };
});

const { MEM, setDemo } = await import("../../lib/storage.js");
const { sonstigeAntraegeRepository: repo, SONSTIGE_KEY } = await import("../../modules/antraege/repository.js");
const { planungRepository } = await import("../../data/repositories/planung.js");

const TAG = "AUDIT-A2-KW", TAG2 = "AUDIT-A2-KW2";
function woche(tag, storniertAm = null) {
  const b = emptyBlock();
  b.titles = Array(7).fill("AUDIT-A2-B");
  for (let d = 0; d < 7; d++) { b.days[d].uhrzeit = "08:00-16:00"; b.days[d].status = d === storniertAm ? "Storniert" : ""; }
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "Probe Eins", abgerechnet: "" })) }];
  return { tag, monday: "2026-11-23", blocks: [b] };
}
const antrag = (id, weekTag, tag) => ({ id, typ: "tausch", status: "eingereicht", mitarbeiterId: "p-" + id, name: "Probe " + id,
  schichtRef: { weekTag, block: 0, tag }, erstellt: "2026-11-20T08:00:00.000Z" });

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  await planungRepository.writeWeek(TAG, woche(TAG, 2));
  await planungRepository.writeWeek(TAG2, woche(TAG2));
});

describe("AUD-D06-G2-005 · schichtenAbgleichen lit le plan une fois par semaine", () => {
  it("trois Schichten d'une semaine + une d'une autre : deux lectures, le même verdict", async () => {
    MEM[SONSTIGE_KEY] = { antraege: [antrag("a1", TAG, 0), antrag("a2", TAG, 1), antrag("a3", TAG, 2), antrag("a4", TAG2, 3)] };
    const spion = vi.spyOn(planungRepository, "readWeek");
    try {
      const gefallen = await repo.schichtenAbgleichen({ akteur: "AUDIT-A2" });
      const tags = spion.mock.calls.map((c) => c[0]);
      expect(tags.filter((t) => t === TAG).length, "une lecture pour la semaine des trois Schichten").toBe(1);
      expect(tags.filter((t) => t === TAG2).length).toBe(1);
      expect(gefallen.map((x) => x.id), "seule la Schicht stornierte fait tomber sa demande").toEqual(["a3"]);
    } finally { spion.mockRestore(); }
  });
});
