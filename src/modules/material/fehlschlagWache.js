// ============================================================
//  MT-03 · E2 (train 41) — LA VEILLE DES 14 JOURS N'ÉCRIT QUE CHEZ QUI
//  A LE DROIT D'ÉCRIRE LE MATERIAL.
//  Bloc 22 de MaterialVerfolgung : une Übergabe jamais répondue depuis
//  14 jours est verbuchée « fehlgeschlagen » au nom du « System ». Cet
//  effet part aujourd'hui chez QUICONQUE ouvre l'écran — un Teamleiter en
//  lecture seule (ordre du propriétaire du 24.10) écrit donc le Fehlschlag
//  sans en avoir le droit, et le journal porte son action sous le nom du
//  « System ».
//  Retirer ce pouvoir est un droit qu'on enlève : règle du propriétaire,
//  cela ne se fait JAMAIS sans interrupteur AUS.
//  AUS (défaut) : l'écran d'aujourd'hui, tout lecteur déclenche la veille.
//  EIN : seul un rôle qui a le droit d'écrire le Material la déclenche.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const FEHLSCHLAG_WACHE_SCHALTER = "material:fehlschlag_wache_nur_schreiber";

export function fehlschlagWacheNurSchreiberAn() {
  try { return schalterAn(FEHLSCHLAG_WACHE_SCHALTER); } catch { return false; }
}

/** Vrai quand CET écran ne doit pas déclencher la veille des 14 jours. */
export function wacheAussetzen(darfIchSchreiben) {
  return fehlschlagWacheNurSchreiberAn() && !darfIchSchreiben;
}
