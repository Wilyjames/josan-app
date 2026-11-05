// ============================================================
//  AUDIT 05.11.2026 · LOT E2 · AUD-D14-005 (second volet) — « Un Nachtrag ne
//  peut être ni modifié ni storniert ». Le storno existe (lot C, 04.11) ; la
//  MODIFICATION manquait : aucune porte, aucun bouton. Attendu : tant que le
//  Nachtrag n'est pas chez le client (erfasst, Prüfung), Betreff/Menge/
//  Einheit/Betrag/Begründung se corrigent ; chaque correction entre au
//  verlauf du Nachtrag et au Verlauf ; dès « eingereicht », refus nommé.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { projekteRepository, NACHTRAG_AENDERBAR } from "../../modules/projekte/repository.js";
import { NACHTRAG_KEY } from "../../modules/projekte/logic.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
afterEach(() => setDemo(false));

describe("AUD-D14-005 · un Nachtrag se modifie tant qu'il n'est pas chez le client", () => {
  it("la porte existe (même garde que le domaine) et ne s'ouvre qu'à erfasst / Prüfung", () => {
    expect(typeof projekteRepository.nachtragAendern).toBe("function");
    expect([...NACHTRAG_AENDERBAR]).toEqual(["erfasst", "pruefung"]);
  });
  it("erfasst : le montant et l'objet se corrigent, le verlauf garde l'avant/après, le numéro ne bouge pas", async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "AUDIT-E2-P1", betreff: "Mehrstunden KW 44", betrag: 1200, menge: 10, einheit: "h" }, "AUDIT-E2 PM");
    const m = await projekteRepository.nachtragAendern(n.id, { betreff: "Mehrstunden KW 45", betrag: 1250.555, menge: 10, einheit: "h", begruendung: "" }, "AUDIT-E2 PM");
    expect(m.nr).toBe(n.nr);
    expect(m.status).toBe("erfasst");
    expect(m.betrag).toBe(1250.56);
    expect(m.betreff).toBe("Mehrstunden KW 45");
    expect(m.verlauf.at(-1)).toMatchObject({ aktion: "geaendert", von: "erfasst", nach: "erfasst",
      aenderungen: { betreff: { vorher: "Mehrstunden KW 44", nachher: "Mehrstunden KW 45" }, betrag: { vorher: 1200, nachher: 1250.56 } } });
    const alle = MEM[NACHTRAG_KEY] ?? MEM["demo:" + NACHTRAG_KEY];
    const gespeichert = (Array.isArray(alle) ? alle : JSON.parse(alle || "[]")).find((x) => x.id === n.id);
    expect(gespeichert && gespeichert.betrag).toBe(1250.56);
  });
  it("rien ne change : rien ne s'écrit (pas de ligne de verlauf)", async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "AUDIT-E2-P2", betreff: "Material", betrag: 80 }, "AUDIT-E2 PM");
    const m = await projekteRepository.nachtragAendern(n.id, { betreff: "Material", betrag: 80 }, "AUDIT-E2 PM");
    expect(m.unveraendert).toBe(true);
    expect((m.verlauf || []).length).toBe(0);
  });
  it("Prüfung : modifiable ; eingereicht : refus nommé ; Betreff vide refusé", async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "AUDIT-E2-P3", betreff: "Verlängerung", betrag: 500 }, "AUDIT-E2 PM");
    await projekteRepository.nachtragStatus(n.id, "pruefung", "AUDIT-E2 PM");
    await expect(projekteRepository.nachtragAendern(n.id, { betreff: "  " }, "AUDIT-E2 PM")).rejects.toThrow(/Betreff/);
    const p = await projekteRepository.nachtragAendern(n.id, { betrag: 450 }, "AUDIT-E2 PM");
    expect(p.betrag).toBe(450);
    await projekteRepository.nachtragStatus(n.id, "eingereicht", "AUDIT-E2 PM");
    await expect(projekteRepository.nachtragAendern(n.id, { betrag: 999 }, "AUDIT-E2 PM")).rejects.toThrow(/eingereicht/);
  });
  it("l'écran propose « Bearbeiten » à qui peut écrire, sur la carte du Nachtrag", () => {
    const SRC = readFileSync(new URL("../../modules/projekte/components/ProjekteBereich.jsx", import.meta.url), "utf8");
    expect(SRC).toMatch(/\{darfSchreiben && <NachtragBearbeiten n=\{n\} akteur=\{akteur\} toast=\{toast\} \/>\}/);
    expect(SRC).toMatch(/projekteRepository\.nachtragAendern\(n\.id,/);
  });
});
