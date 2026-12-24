// P1 24.12. — la Mehrleistung datée de la Schicht où on l'ouvre ; une feuille Excel sans LV se nomme. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { tagDesKastens } from "../nachtragTerrain.js";
import { lvImportieren } from "../nachtragModellSchirm.js";
import * as XLSX from "xlsx";

const kasten = (tage) => ({ parentElement: null, querySelectorAll: () => tage.map((t) => ({ getAttribute: () => t })) });
describe("Mehrleistung : le jour de la Schicht", () => {
  const woche = ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"];
  it("le jour du Kasten le plus proche, pas aujourd'hui", () => {
    const knopf = { querySelectorAll: () => [], parentElement: { querySelectorAll: () => [], parentElement: kasten(woche) } };
    expect(tagDesKastens(knopf, 0)).toBe("2026-12-21"); expect(tagDesKastens(knopf, 6)).toBe("2026-12-27");
  });
  it("rien trouvé ou illisible : vide, l'écran prend alors aujourd'hui", () => {
    expect(tagDesKastens(null, 0)).toBe(""); expect(tagDesKastens({ querySelectorAll: () => [], parentElement: null }, 0)).toBe(""); expect(tagDesKastens(kasten(["kaputt"]), 0)).toBe("");
  });
});
describe("import du LV : ce qui n'a pas été lu se dit", () => {
  const kopf = ["Positionen", "Kurztext", "Preis", "Menge - LV"], los = [["Projekt-Nr.", "L-1"], kopf, ["01.0010", "[h] Posten", 10, 5]];
  const datei = (blaetter) => { const wb = XLSX.utils.book_new(); for (const [n, z] of blaetter) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(z), n); const b = XLSX.write(wb, { type: "array", bookType: "xlsx" }); return { arrayBuffer: async () => b }; };
  const lauf = async (b) => { const w = []; await lvImportieren(datei(b), { speichern: async () => true, melde: (t, a) => w.push([t, a]) }); return w; };
  it("toutes les feuilles lues : la phrase d'hier", async () => expect(await lauf([["Los 1", los]])).toEqual([["1 Los importiert", undefined]]));
  it("une feuille sans LV : nommée, en avertissement", async () => expect(await lauf([["Los 1", los], ["Kontakte", [["x"]]]])).toEqual([["1 Los importiert · nicht als LV gelesen: Kontakte", "warn"]]));
});
