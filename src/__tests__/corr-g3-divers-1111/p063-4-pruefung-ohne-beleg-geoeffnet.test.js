// ROUGE VOULU : la Prüfung d'un Tankbeleg (« Eingabe behalten » / « OCR übernehmen » / « Korrigieren ») se décide sans avoir ouvert le justificatif, alors que l'Anfrage exige « Vor der Entscheidung öffnen » — à verdir par la correction dans src/modules/kraftstoff/components/LeitstandBelege.jsx (BelegPruefung, l. 73-215) — DÉCISION DU PROPRIÉTAIRE À CONFIRMER
// ============================================================
//  PARCOURS 063 (Geschäftsführung · Kraftstoff) — F4.
//  Joué au navigateur : Beleg de Timon, Eingabe 32,50 € ≠ OCR 23,50 €. Un
//  seul clic sur « 🔍 OCR übernehmen (23,50 €) », sans ouvrir « 📎 Beleg 1 »
//  et sans question : « ✓ OCR übernommen — geprüfter Betrag 23,50 € · Konto
//  -6,50 € » — 6,50 € de dette portés au compte du Mitarbeiter (puis
//  proposés au Lohnabzug) sur la foi d'une lecture OCR jamais regardée.
//  Côté Anfrage, la même maison a posé la règle inverse
//  (LeitstandAnfragen.jsx l. 113 `dateiGeprueft`, FINAL-ACCEPTANCE-REPORT
//  « on libère un montant en n'ayant vu qu'une partie de ce qui le
//  justifie ») : Annehmen/Ablehnen restent grisés tant que chaque pièce
//  n'est pas ouverte. La Prüfung, qui décide de l'argent RETENU, n'a pas
//  cette garde.
//  Le banc rend l'écran de production (premier rendu = rien encore ouvert)
//  sur le vrai magasin et lit l'état des boutons de décision.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../lib/storage.js";
import { kraftstoffRepository } from "../../modules/kraftstoff/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import LeitstandBelege from "../../modules/kraftstoff/components/LeitstandBelege.jsx";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });

const knopf = (html, anker, wert) => {
  const re = new RegExp(`<button[^>]*data-anker="${anker}"[^>]*${wert ? `data-wert="${wert}"` : ""}[^>]*>`);
  const m = html.match(re); return m ? m[0] : null;
};

describe("P063-F4 — la Prüfung du Tankbeleg se décide justificatif ouvert", () => {
  it("rien d'ouvert : Eingabe behalten / OCR übernehmen sont grisés", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: "p063-ma", maName: "P063 Erfunden", name: "P063 Erfunden", schichtId: null,
      besonderheit: true, besonderheitGrund: "Werkstattfahrt", betragVorschlag: 30,
      startAdresse: "Musterweg 1, 11111 Musterstadt", zielAdresse: "Beispielstr. 2, 22222 Beispielort",
    });
    const id = (a && (a.id || (a.anfrage && a.anfrage.id))) || (await kraftstoffRepository.leitstand()).anfragen[0].id;
    await kraftstoffRepository.annehmen({ anfrageId: id, betragFreigegeben: 30, notiz: "ok", bearbeiter: "GF", rolle: "chefin" });
    let lt = await kraftstoffRepository.leitstand();
    const tx = lt.anfragen.find((x) => x.id === id).transaktion;
    MEM["file:p063-beleg"] = { name: "tankbeleg.png", type: "image/png", data: "data:image/png;base64,iVBORw0KGgo=" };
    await kraftstoffRepository.belegEinreichen({ maId: "p063-ma", transaktionId: tx.id, dateiId: "p063-beleg",
      belegBetrag: 32.5, ocrBetrag: 23.5, clientRequestId: "p063-beleg-1" });
    lt = await kraftstoffRepository.leitstand();
    const html = renderToStaticMarkup(createElement(LeitstandBelege, { lt, wer: "GF", toast: null, drole: "chefin" }));
    const behalten = knopf(html, "kraftstoff.beleg-uebernehmen");
    const ocr = knopf(html, "kraftstoff-tankbeleg-pruefen", "ocr");
    expect(behalten, "la carte de Prüfung est rendue").toBeTruthy();
    expect(ocr, "le bouton OCR est rendu (OCR ≠ Eingabe)").toBeTruthy();
    expect(behalten, "« Eingabe behalten » ne décide pas avant que le Beleg ait été ouvert").toMatch(/disabled/);
    expect(ocr, "« OCR übernehmen » ne porte pas une dette au compte avant que le Beleg ait été ouvert").toMatch(/disabled/);
  });
});
