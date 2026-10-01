// ============================================================
//  K2 et K3 · 01.10.2026 : LES ANCRES DES PANNEAUX NEUFS DU DATENCENTER.
//
//  Déclarées UNE fois, ici, et lues par trois mains : le composant qui les
//  pose, le générateur du registre des écrans
//  (`scripts/v10/register-schirme-p5.mjs`) et le banc qui vérifie qu'elles
//  sont posées. Une liste recopiée dans le générateur aurait pris du retard au
//  premier renommage (leçon de la clause 311, module Unterkunft).
// ============================================================

/** Le panneau du Nachweis-Paket (K2, `DatencenterNachweisPaket.jsx`). */
export const DC_PAKET_ANKER = Object.freeze([
  "datencenter.nachweis-paket", "datencenter.nachweis-paket.kasten",
  "datencenter.nachweis-paket.von", "datencenter.nachweis-paket.bis",
  "datencenter.nachweis-paket.vorbereiten", "datencenter.nachweis-paket.stand",
  "datencenter.nachweis-paket.deckung", "datencenter.nachweis-paket.offen",
  "datencenter.nachweis-paket.aussage",
]);

/** Le composant que l'hôte doit monter pour que la porte existe. */
export const DC_PAKET_BAUTEIL = "DatencenterNachweisPaket";
