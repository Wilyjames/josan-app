// rev-statistik 1 (11.11.2026) — « Eigene Kosten » : le montant tapé au clavier
// allemand. Avant : `parseFloat("2.500,00".replace(",", "."))` = 2,5 → 2,50 €
// enregistrés pour 2 500 € ; « 12,50 » €/Einsatztag (mode Satz) refusé
// « Satz ist Pflicht » (+"12,50" = NaN). Le banc passe par la lecture de
// l'écran (`zahl`), la porte (`eigeneKostenFehler`) et le magasin (MEM).
import { describe, it, expect, beforeEach } from "vitest";
import { zahl } from "../components/StatistikBereich.jsx";
import { eigeneKostenFehler } from "../logic.js";
import { statistikRepository, STATISTIK_KEY } from "../repository.js";
import { sGet } from "../../../lib/storage.js";
import { monde } from "../../../__tests__/lauf4/_didem-banc.js";

const lignes = async () => ((await sGet(STATISTIK_KEY, {})).eigeneKosten) || [];

describe("rev-statistik 1 — Eigene Kosten lit le nombre allemand", () => {
  beforeEach(() => monde());

  it("« 2.500,00 » est enregistré 2 500 €, pas 2,50 €", async () => {
    const form = { kategorie: "material", bezeichnung: "Schalung", betrag: "2.500,00", datum: "2026-11-10", satzModus: "betrag", satz: "" };
    const k = { ...form, betrag: zahl(form.betrag), satz: zahl(form.satz) };
    expect(eigeneKostenFehler(k)).toBeNull();
    await statistikRepository.eigeneKostenSpeichern(k);
    expect((await lignes()).map((l) => l.betrag)).toEqual([2500]);
  });

  it("« 12,50 » €/Einsatztag passe la porte en mode Satz", () => {
    const k = { kategorie: "verpflegung", bezeichnung: "Wasser", betrag: "", datum: "2026-11-10",
      satzModus: "satz", satz: zahl("12,50"), einheit: "einsatztag", verteilungsregel: "pro_kopf_tag" };
    expect(k.satz).toBe(12.5);
    expect(eigeneKostenFehler(k)).toBeNull();
  });

  it("l'ambigu est refusé avec son motif, le vide reste vide", () => {
    expect(eigeneKostenFehler({ kategorie: "material", betrag: zahl("1,2,3"), satzModus: "betrag" })).toBe("Betrag ist keine Zahl");   // P098-8 : le motif dit pourquoi
    expect(zahl("")).toBeNull();
    expect(zahl("1500")).toBe(1500);
    expect(zahl("37.5")).toBe(37.5);
    expect(zahl("-1.234,56")).toBe(-1234.56);
  });
});

// rev-statistik 1b — « ✏ Bearbeiten » rouvre le montant enregistré ; « Speichern »
// le relit. Avant : String(1.234) = "1.234", relu 1234 (point des milliers).
import { formZahl } from "../components/StatistikBereich.jsx";
describe("rev-statistik 1b — corriger une position ne multiplie pas son montant", () => {
  it("le montant rouvert puis relu reste le même", () => {
    for (const v of [1.234, 1500, 12.5, 0.5, -2.125, 1150.5]) expect(zahl(formZahl(v))).toBe(v);
    expect(formZahl(null)).toBe("");
  });
});
