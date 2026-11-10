// ROUGE VOULU : le message « ❌ abgelehnt » envoyé au Mitarbeiter ne porte plus le MOTIF du refus, alors que la boîte de refus promet « Grund der Ablehnung (geht an den Antragsteller) » — à verdir par la correction dans src/modules/abwesenheit/wirkung.js (maNachricht, l. 180)
// ============================================================
//  PARCOURS 095 · Administrator (master) · Anträge & Abwesenheit.
//
//  JOUÉ À L'ÉCRAN : /antr → « Ablehnen » → la boîte exige un motif (champ
//  vide refusé, espaces refusés : juste), libellé « Grund der Ablehnung (geht
//  an den Antragsteller) ». Le motif est bien écrit dans l'Antrag (`grund`)
//  et au journal. Mais le message posé dans state:msgs pour le Mitarbeiter
//  — et la cloche qui en reprend le texte — dit seulement « ❌ Urlaub /
//  Abwesenheit — abgelehnt · 20.11.2026 ».
//
//  RÉGRESSION. n°214 (17.08, commit 46c1186946) envoyait « ❌ Dein Antrag
//  wurde abgelehnt · … : <grund> ». Le déménagement R3.2 (59a47408fd) a repris
//  la condition de l'ancienne ligne voisine, `rueckfrage` seul (puis
//  `storniert`), et le motif du REFUS est tombé.
// ============================================================
import { describe, it, expect } from "vitest";
import { maNachricht } from "../../modules/abwesenheit/wirkung.js";

const MA = { id: "MA-P095", name: "Erfunden, Paula", sprache: "de" };
const sd = { mitarbeiter: [MA] };
const a = { id: "U-P095", typ: "urlaub", name: MA.name, maId: MA.id, status: "abgelehnt", von: "2026-11-20", bis: "2026-11-20" };

describe("parcours 095 · F3 — le motif du refus part avec le message", () => {
  it("témoin : la Rückfrage porte son motif", () => {
    expect(maNachricht(a, "rueckfrage", { sd, grund: "Welche Woche genau?" }).text).toContain("Welche Woche genau?");
  });
  it("abgelehnt : le motif est dans le texte reçu par le Mitarbeiter", () => {
    const m = maNachricht(a, "abgelehnt", { sd, grund: "Besetzung zu knapp in KW 47" });
    expect(m.text).toMatch(/abgelehnt/);
    expect(m.text).toContain("Besetzung zu knapp in KW 47");   // ROUGE
  });
});
