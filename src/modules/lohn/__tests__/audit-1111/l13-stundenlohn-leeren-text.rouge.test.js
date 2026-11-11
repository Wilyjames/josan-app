// AUDIT-1111 Lohn · L13 (MINEURE) — src/modules/lohn/stundenlohnTabelle.js:99 : vider un Stundenlohn daté affiche
// « … geschlossenen Monat … » alors qu'aucun mois n'est fermé. Message faux, pas de montant.
// ATTENDU : un autre message (ou aucun refus). DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import process from "node:process";
import { stundenlohnSetzen, LEEREN_GESCHLOSSEN_TEXT } from "../../stundenlohnTabelle.js";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
describe.skipIf(!AN)("L13 .rouge · texte du refus juste", () => {
  it("aucun mois fermé → pas « geschlossener Monat »", async () => {
    const konditionen = [{ art: "grundlohn", mitarbeiterId: "m9", wert: 15, gueltigAb: "2026-01-01" }];
    let msg = "";
    try { await stundenlohnSetzen({ maId: "m9", feld: "std", wert: "", basis: async () => {}, lesen: async () => ({ konditionen, bau: {}, buero: {} }), konditionSetzen: async () => {}, heute: "2026-11-11" }); } catch (e) { msg = e.message; }
    expect(msg).not.toBe(LEEREN_GESCHLOSSEN_TEXT);
  });
});
