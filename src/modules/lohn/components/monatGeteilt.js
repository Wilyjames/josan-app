// ============================================================
//  14.11.2026 · P1 P28 (train 41, couloir LE-a ; source K3 Bereich 16-M1,
//  fix/k3-sperre-failclosed f497b31eec) — UN MOIS POUR TOUS LES ONGLETS DU
//  LOHN (Monat, Nachweis, Büro, Klärung) : le mois choisi dans un onglet est
//  celui de l'onglet suivant, plus de re-choix à chaque changement.
//  Interrupteur read_from["lohn:monat_geteilt"], AUS par défaut : chaque
//  onglet garde son mois à lui, comme avant (contexte vide).
//  Le mois passe par un CONTEXTE (MonatGeteiltKontext) posé par LohnBereich
//  autour des onglets : les balises des onglets ne changent pas d'un caractère.
//  Fiche : docs/schalter/lohn-monat-geteilt.md
// ============================================================
import { createContext } from "react";
import { schalterAn } from "../../../data/backendFlag.js";

export const MONAT_GETEILT_SCHALTER = "lohn:monat_geteilt";
export function monatGeteiltAn() { try { return schalterAn(MONAT_GETEILT_SCHALTER); } catch { return false; } }

/** Les props à passer aux onglets : `{}` sous AUS (l'onglet garde son mois), le mois commun sous EIN. */
export function monatGeteiltProps(lohnMonat, setLohnMonat) {
  return monatGeteiltAn() ? { gemeinsamerMonat: lohnMonat, onMonat: setLohnMonat } : {};
}

/** Le contexte lu par MonatTab, NachweisTab, KlaerungTab (et BueroTab après P23) : `{}` sous AUS. */
export const MonatGeteiltKontext = createContext({});
