import { schalterAn } from "../../data/backendFlag.js";
// ============================================================
//  M1.ba-02 · VT2609 #26 (11.11.2026) — LA LIGNE DU COCKPIT VISE LA PERSONNE.
//
//  Règle (2) de Proprietaire (04.09.2026, audit C-17) : « ligne par Mitarbeiter :
//  nom, fonction, heures nettes, note → le profil complet du Mitarbeiter ».
//  La ligne n'envoyait que le nom de vue (`oeffne("stamm")`) : les Stammdaten
//  s'ouvraient sur la liste entière, jamais sur CETTE personne. Le but voyage
//  désormais avec la vue ; l'hôte (App.jsx, `goto`) le pose dans la recherche
//  des Stammdaten (FAUTE à A.u-app1). Un hôte qui ignore le second argument
//  ouvre la vue comme avant : rien ne casse.
// ============================================================
/** Les arguments de `oeffne` pour ouvrir le profil de `m` : `["stamm", { maId, name }]`. */
export function stammZielFuer(m) {
  const name = String((m && m.name) || "").trim();
  const maId = (m && m.id) || null;
  return name || maId ? ["stamm", { maId, name }] : ["stamm"];
}

// ============================================================
//  F1 · VT2609 #26, part de l'hôte (train 41, C1a, M2.a2-durch, 14.11.2026 ; source
//  a/u-app1-ba02-26-1111 @9b305af964, réécrite sur le gel 39). Sous
//  read_from["stammdaten:start_suche"] = "an", l'hôte (App.jsx, `goto` du GF-Cockpit) pose le nom
//  reçu dans la recherche des Stammdaten : l'écran s'ouvre filtré sur CETTE personne. AUS
//  (défaut) : la vue s'ouvre comme avant, sur la liste entière.
// ============================================================

export const STAMM_START_SUCHE_SCHALTER = "stammdaten:start_suche";

/** Le seul lecteur de l'interrupteur (AUS par défaut, et en cas d'erreur). */
export function stammdatenStartSucheAn() {
  try { return schalterAn(STAMM_START_SUCHE_SCHALTER) === true; } catch { return false; }
}

/** Le texte de recherche que l'hôte pose pour un but `{ maId, name }` reçu avec la vue « stamm ». */
export function stammStartSuche(ziel) {
  return String((ziel && ziel.name) || "").trim();
}
