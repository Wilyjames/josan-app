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

/**
 *  L'ANCRE DE LA PORTE, celle de la ligne d'hôte, et elle manquait ici —
 *  02.10.2026.
 *
 *  Ce fichier existe pour que les ancres soient déclarées UNE fois : « une liste
 *  recopiée dans le générateur aurait pris du retard au premier renommage ». Or
 *  `datencenter.nachweis-paket-tor` était écrite en dur à trois endroits :
 *  l'hôte (`DatencenterView.jsx`), la feuille (`styles.js`) et le générateur
 *  (`scripts/v10/register-schirme-p5.mjs`, dans `tueren[].anker`). C'était donc
 *  la SEULE ancre de ce panneau à échapper à la règle du fichier, et précisément
 *  celle dont le métier est de prouver que le panneau est MONTÉ : renommée d'un
 *  côté, le générateur aurait visé le vide, le panneau aurait quitté le registre
 *  des écrans, et rien n'aurait rougi.
 *
 *  La feuille, elle, continue de la nommer en clair : du CSS ne lit pas une
 *  constante. C'est l'exception qu'on accepte, et elle est dite ici.
 */
export const DC_PAKET_TOR = "datencenter.nachweis-paket-tor";
