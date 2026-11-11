// M2.audit-verwaltung · AV-20 (ancien audit VT2609 app-befunde #72, ENCORE PRÉSENTE sur 32i) — BANC .ROUGE.
// Faute : src/modules/verwaltung/repository.js:~3225 `if (b.status === "geliefert") return b;` — une seconde
// livraison (liste périmée, second onglet) rend comme la première ; VerwaltungBereich.jsx:~2743 (bestLiefern)
// toaste alors « Geliefert — Bestand & Kosten gebucht » alors que rien n'est gebucht.
// ATTENDU APRÈS CORRECTION : refus ou signal distinct, et rien n'est rebooké.
// Ne joue que sur demande : VERW_ROUGE=1. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach } from "vitest";
import process from "node:process";
import { MEM, setDemo } from "../../lib/storage.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";

const AN = process.env.VERW_ROUGE === "1";
describe.skipIf(!AN)("AV-20 .rouge — seconde livraison PSA muette", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
  it("une seconde livraison est refusée ou signalée", async () => {
    const b = await verwaltungRepository.psaBestellungSpeichern({ artikelName: "Erfundener Helm", menge: 2, betrag: 20, datum: "2026-11-02", status: "offen" });
    await verwaltungRepository.psaBestellungLiefern(b.id);
    const vor = (await verwaltungRepository.uebersicht()).kostenPositionen.length;
    let zweite = null, fehler = null;
    try { zweite = await verwaltungRepository.psaBestellungLiefern(b.id); } catch (e) { fehler = e; }
    expect((await verwaltungRepository.uebersicht()).kostenPositionen.length).toBe(vor);   // témoin : rien de rebooké
    const signalisiert = !!fehler || !!(zweite && (zweite.schonGeliefert || zweite.unveraendert || zweite.ok === false));
    expect(signalisiert).toBe(true);   // ROUGE aujourd'hui : rendu comme une réussite
  });
});
