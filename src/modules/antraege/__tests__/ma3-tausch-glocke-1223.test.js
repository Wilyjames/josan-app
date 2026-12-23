// MA-3 · 23.12.2026 — le collègue a répondu au Tausch : sa cloche « deine Zusage fehlt » ne reste pas rouge. Rouge sur 630a1ddafe2.
import { describe, it, expect, beforeEach } from "vitest";
import { sonstigeAntraegeRepository as repo } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { istOffen } from "../../notifications/logic.js";

const meine = async (id) => (await notificationsRepository.list({ art: "ma", id })).filter((n) => String(n.id).startsWith("tausch-anfrage:"));
describe("Tausch : la cloche du collègue s'éteint avec sa réponse", () => {
  beforeEach(() => _resetDemo());
  it.each([["ja", null], ["nein", "Familie"]])("réponse « %s »", async (antwort, grund) => {
    const ziel = "ma3-ziel-" + antwort;
    const a = await repo.antragStellen({ mitarbeiterId: "ma3-a", name: "Kira Vorlage", typ: "tausch", grund: "Probe", zielMitarbeiterId: ziel, schichtRef: { weekTag: "21.12-27.12.", block: 0, tag: antwort === "ja" ? 3 : 4, label: "24.12.2026 · Beispielhausen Bf" } });
    const vor = await meine(ziel); expect(vor.length).toBe(1); expect(istOffen(vor[0])).toBe(true);
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: ziel, antwort, grund });
    for (const n of await meine(ziel)) expect(istOffen(n)).toBe(false);
  });
});
