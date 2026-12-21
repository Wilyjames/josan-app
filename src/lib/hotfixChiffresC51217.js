// ============================================================
//  REPRISE 18.12.2026 (B) — FIX-CHIFFRES C5 · clé `hotfix:chiffres_c5_1217` (AUS par défaut ; client seulement).
//  Fiche : docs/schalter/hotfix-chiffres-c5-1217.md. Audit 1 (docs/audit-1216/1-CHIFFRES.md) C5 : la formule du Erlös de la
//  Machbarkeit (`lib/zwilling/machbarkeit.js`, erloesRechnen) montrait « 5 × 2 × 7,833333333333333 h × 40,00 € ».
//  Clé AN : « 5 × 2 × 7,83 Std. × 40,00 € » (2 décimales au plus, virgule, « Std. »). Seul le TEXTE de la formule change :
//  le montant, les heures et tout calcul (paie comprise) restent ceux d'aujourd'hui. AUS : le texte d'aujourd'hui, à l'octet.
//  Fonctions PURES, jamais d'exception.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { deStd } from "./hotfixChiffresC1217.js";

export const CHIFFRES_C5_1217_SCHALTER = "hotfix:chiffres_c5_1217";
export function chiffresC5An() {
  try { return schalterAn(CHIFFRES_C5_1217_SCHALTER) === true; } catch { return false; }
}
/** Les heures d'un terme de la formule : AUS « 7,833333333333333 h » (d'aujourd'hui) ; AN « 7,83 Std. ». */
export function formelStunden(stunden) {
  if (!chiffresC5An()) return `${String(stunden).replace(".", ",")} h`;
  return deStd(stunden, 2);
}
