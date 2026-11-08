// AUDIT-KOSTEN K14 — unterkunftRepository.mitarbeiterEntfernt (unterkunft/repository.js:833-866)
// ne traite que les séjours OUVERTS (`!b.bis`). Un séjour FUTUR déjà daté (07–11.12) d'un salarié
// retiré le 06.11 reste : lit bloqué, nuits fantômes dans la répartition du loyer, et la Dispo
// n'en est pas avertie (le texte de la cloche ne le nomme pas).
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../lib/storage.js";
import { unterkunftRepository } from "../modules/unterkunft/repository.js";
import { _resetDemo } from "../modules/notifications/repository.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); _resetDemo(); });

describe("K14 Austritt × séjour futur", () => {
  it("après retrait du salarié, aucun séjour ne court après son départ", async () => {
    const u = await unterkunftRepository.anlegen({ name: "Haus Test", ort: "Speyer", plaetze: 4 }, "Dispo");
    const id = (u && u.id) || u;
    await unterkunftRepository.belegen(id, { maId: "ma-weg", name: "Test Weg", von: "2026-12-07", bis: "2026-12-11" }, "Dispo");
    await unterkunftRepository.mitarbeiterEntfernt("ma-weg", "Admin", "2026-11-06");
    const b = (await unterkunftRepository.liste()).find((x) => x.id === id).belegungen.filter((x) => x.maId === "ma-weg");
    const nachAustritt = b.filter((x) => (x.bis || "9999") > "2026-11-06" && x.von > "2026-11-06");
    expect(nachAustritt.length, `ROUGE : séjour fantôme ${JSON.stringify(nachAustritt.map((x) => x.von + "→" + x.bis))}`).toBe(0);
  });
});
