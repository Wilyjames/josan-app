// ============================================================
//  N4 · 13.12.2026 — ligne 130 (§ 6 « Smart, Erfahrung : leçons rappelées quand la situation revient »), part Material
//  (clé zwilling:material_lehren_1213, AUS par défaut ; AUS : le formulaire d'Ausgabe d'hier, aucune lecture).
//
//  Hier, les leçons n'étaient rappelées qu'à côté de la Machbarkeit et des Ketten (raccordement 6). La situation revient
//  aussi quand le matériel repart vers un chantier dont le client est connu : le formulaire « Ausgabe auf <Baustelle> »
//  de « Material je Baustelle » pose donc la même carte « Aus der Erfahrung » (r36/LehrenNebenan.jsx), avec le même
//  juge (`lehrenFuer`) et la même lecture (`lehrenRepository.liste`). Aucun second juge, aucune écriture : une leçon
//  ne décide rien.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const MATERIAL_LEHREN_SCHALTER = "zwilling:material_lehren_1213";
export function materialLehrenAn() { try { return schalterAn(MATERIAL_LEHREN_SCHALTER) === true; } catch { return false; } }
