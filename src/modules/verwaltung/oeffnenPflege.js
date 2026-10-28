// ============================================================
//  EXT-03 · 28.10.2026 — LE RANGEMENT AU MONTAGE, POUR QUI ÉCRIT SEULEMENT.
//
//  L'onglet « Dokumente » (VerwaltungBereich › DokumenteTab) range au
//  montage : le catalogue standard, la fusion des doublons (une fois), le
//  déménagement des données sensibles vers la Personalakte (n°403). Ces trois
//  portes sont `ohneWache` au magasin — elles ne décident rien. Mais l'écran
//  s'ouvre aussi en LECTURE (le Qualitätsmanagement, l'Einsatzleitung…), et
//  « kein Schreiben beim Öffnen » : qui ne tient pas `verwaltung` ouvre sans
//  écrire. Le droit se demande à la matrice, jamais à une liste recopiée.
// ============================================================
import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js";

export function pflegeErlaubt(rolle, schreibRechte = schreibRechteAktuell()) {
  return !!rolle && darfSchreiben("verwaltung", String(rolle), schreibRechte);
}
