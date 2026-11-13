// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : Unterkunft › carte d'une maison dont le bail court du 31.12.2026 au 31.12.2027 et où un
// Mitarbeiter est einquartiert dès le 12.11.2026 : la carte affiche « 1.200,50 €/Monat » et
// « 1.200,50 € Miete offen » pour 2026-11, un mois AVANT le bail — à verdir par la correction dans
// src/modules/unterkunft/logic.js (monatsKostenAm, l.594-614 : le repli legacy `u.kostenMonat` s'applique
// alors que la maison A un contrat dans la collection, qui fait foi pour le montant ET le terme).
// PARCOURS 029 (Einsatzleiter), 11.11.2026. Données inventées.
import { describe, it, expect } from "vitest";
import { monatsKostenAm, zahlungsStand } from "../../modules/unterkunft/logic.js";

const u = { id: "uk-1", name: "Haus Test", plaetze: 4, kostenMonat: 1200.5,
  vertragsBeginn: "2026-12-31", vertragsEnde: "2027-12-31",
  belegungen: [{ id: "b1", name: "Person A", von: "2026-11-12", bis: "2026-11-20" }], zahlungen: [] };
const vertraege = [{ id: "v1", unterkunftId: "uk-1", von: "2026-12-31", bis: "2027-12-31", betrag: 1200.5,
  nebenkosten: 0, zyklus: "monatlich", status: "Aktiv" }];

describe("parcours 029 · Unterkunft : pas de loyer avant le début du bail", () => {
  it("novembre 2026 (avant le bail) ne coûte rien", () => {
    expect(monatsKostenAm(u, vertraege, new Date("2026-11-15T12:00:00"))).toBe(0);
  });
  it("aucune « Miete offen » pour 2026-11", () => {
    const s = zahlungsStand(u, "2026-11", [], vertraege);
    expect(s.summeOffen).toBe(0);
  });
  it("le bail compte dès qu'il court (janvier 2027)", () => {
    expect(monatsKostenAm(u, vertraege, new Date("2027-01-15T12:00:00"))).toBe(1200.5);
  });
  it("sans AUCUN contrat, le repli legacy de la fiche reste (compat)", () => {
    expect(monatsKostenAm(u, [], new Date("2027-01-15T12:00:00"))).toBe(1200.5);
  });
});
