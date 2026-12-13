// ============================================================
//  Z1 · HF1 · 13.12.2026 — TABLEAU C, LIGNE 155 : le Lohn-Prüfassistent entre dans la file du Zwilling.
//  Clé NEUVE zwilling:lohn_pruefung_1213 (et les clés des sens : zwilling:alle_sinne_1213 + le gemeinsamer Zustand).
//  AUS : rien n'est bâti, rien ne part, l'écran de paie rend exactement le même HTML (banc).
//
//  Ce qui part : SEULEMENT le TYPE d'anomalie (code de PRUEF_URSACHE), le(s) rôle(s) destinataire(s) que ce code porte,
//  et une référence hachée (mois + code). Jamais un montant, des heures, un nom, un compte, un maId. La règle
//  « lohn_pruefung » est protégée au serveur (zwilling_geschuetzt) : le fait ne va qu'à ses titulaires, sans katalog_id ;
//  zwilling_daten_filtern ne garde que des champs fermés.
//  Le module de paie n'est que LU (PRUEF_URSACHE, pruefPunkte déjà calculés par l'écran) ; aucun calcul n'est touché.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { PRUEF_URSACHE } from "../lohn/pruefassistent.js";
import { lohnPruefKonstate, useSinnMelden } from "./assistenten.js";
import { kurzHash } from "./kurzHash.js";

export const LOHN_PRUEF_SCHALTER = "zwilling:lohn_pruefung_1213";
export function lohnPruefAn() {
  try { return schalterAn(LOHN_PRUEF_SCHALTER) === true; } catch { return false; }
}

const MONAT = /^\d{4}-\d{2}$/;

/** Les constats du mois : ceux de lohnPruefKonstate (code + rôles), plus une référence hachée « mois:code ».
 *  Clé AUS ou rien de lisible : null (rien ne part). */
export function lohnPruefFakten(quelle) {
  if (!lohnPruefAn() || !quelle) return null;
  const k = lohnPruefKonstate(quelle.punkte, PRUEF_URSACHE);
  if (!Array.isArray(k)) return null;
  const monat = MONAT.test(String(quelle.monat || "")) ? String(quelle.monat) : "";
  return k.map((x) => ({ ...x, objekt_ref: kurzHash(`lohn_pruefung:${monat}:${x.daten.ursache}`) }));
}

/** LE crochet appelé par l'écran du Prüfassistent (un appel). `punkte` = pruefPunkte(...) déjà calculés là-bas. */
export function useLohnPruefMelden(punkte, monat) {
  useSinnMelden("lohn_pruefung", lohnPruefFakten, lohnPruefAn() ? { punkte, monat } : null);
}
