// M2.audit-verwaltung · AV-14 — BANC .ROUGE. Faute : src/modules/verwaltung/repository.js:~3299-3390
// (psaBestellungLoeschen / psaBestellungWiederherstellen). La suppression d'une commande livrée retire
// le stock avec Math.max(0, bestand − menge) mais note `bestandZurueckgenommen = menge` entier ; la
// restauration rajoute la menge entière → stock fantôme, alerte Mindestbestand manquée.
// ATTENDU APRÈS CORRECTION : supprimer puis restaurer rend le stock d'avant (3).
// Ne joue que sur demande : VERW_ROUGE=1. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import process from "node:process";
import { MEM, setDemo } from "../../lib/storage.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";

const AN = process.env.VERW_ROUGE === "1";
describe.skipIf(!AN)("AV-14 .rouge — PSA : supprimer puis restaurer une commande livrée", () => {
  it("le stock revient à sa valeur d'avant", async () => {
    for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true);
    const a = await verwaltungRepository.psaArtikelSpeichern({ name: "Erfundener Helm", einheit: "Stück", bestand: 0, mindest: 1 });
    const b = await verwaltungRepository.psaBestellungSpeichern({ artikelId: a.id, menge: 10, betrag: 100, datum: "2026-11-02", lieferant: "Erfunden GmbH" });
    await verwaltungRepository.psaBestellungLiefern(b.id);
    let u = await verwaltungRepository.uebersicht();
    const art = u.psaArtikel.find((x) => x.id === a.id);
    await verwaltungRepository.psaArtikelSpeichern({ ...art, bestand: 3 });   // 7 remis aux hommes
    await verwaltungRepository.psaBestellungLoeschen(b.id, { grund: "Fehler", akteur: "Verwalterin V" });
    await verwaltungRepository.psaBestellungWiederherstellen({ id: b.id, grund: "doch", akteur: "Verwalterin V", drole: "master" });
    u = await verwaltungRepository.uebersicht();
    expect(u.psaArtikel.find((x) => x.id === a.id).bestand).toBe(3);   // ROUGE aujourd'hui : 10
  });
});
