// ============================================================
//  V2 · R2 · fix:v2_r2_cibles_1219 (19.12.2026, verdict CSS R2, COORD2 10:59Z) — cibles tactiles ≥ 2.75rem.
//  Relevé (banc recette/__tests__/css-verdict-r2-1219-chromium) : Lage voll, onglets Festgestellt/Prognose et sommaire
//  « Umfang » à 2.5rem ; Wochenplan, pastille de verdict cliquable à 1.75rem ; Mein Zwilling, « Erneut prüfen »
//  (`.v2e-knopf[data-klein]`) à 2.25rem. AN : 2.75rem. Sélecteurs plus spécifiques que ceux de lage/stil.js et stil.js,
//  car V2L_CSS est posé APRÈS V2Stil. AUS : chaîne vide → V2Stil rend exactement le même texte qu'avant (octet).
//  PUR : aucune I/O ; import : le lecteur de clés seulement.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_CIBLES = "fix:v2_r2_cibles_1219";
export const ciblesAn = () => { try { return schalterAn(V2_CIBLES) === true; } catch { return false; } };
export const CIBLES_CSS = ".v2l-seg button[data-geste]{min-height:2.75rem}"
  + "details.v2l-umfang>summary{min-height:2.75rem;padding-block:.75rem;box-sizing:border-box;line-height:1.25}"
  + "button.v2e-vd[data-zustand]{min-height:2.75rem}"
  + ".v2e-knopf[data-klein][type]{min-height:2.75rem}";
/** Le CSS à ajouter à V2Stil : vide si la clé n'est pas « an ». */
export const ciblesDazu = () => (ciblesAn() ? CIBLES_CSS : "");
