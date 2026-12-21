// ============================================================
//  M3 · nuit 30.11.2026 — lot L8 vague 2 (C49, cohérence cloche ↔ panneau) —
//  LA CIBLE DE « Aufgabe gelöscht » SUIT LE MENU DE CELUI QUI LA REÇOIT.
//
//  MESURÉ (prod, 120 jours) : `aufgabe_geloescht` part vers `dispo:<zugewiesenVon>`
//  avec `ziel: { view: "ueberwachung" }` (ereignisse.js#aufgabeGeloeschtNotif) ;
//  le délégant peut être n'importe quel profil (ex. lnb), et « ueberwachung »
//  n'est au menu que de l'Administrator, de la GF, du QM et du Teamleiter
//  (ansicht.ueberwachung en prod). Ailleurs, `sicheresZiel` repliait le clic
//  sur un écran sans rapport (Monatsübersicht).
//  LA RÈGLE (recette de ln/eskalationZiel.js) : qui a « ueberwachung » au menu
//  y va comme avant ; les autres vont à « Meine Aufgaben » (`todos`, au menu de
//  chaque profil), l'écran de leurs tâches. Le menu est LU, jamais changé.
// ============================================================
import { ansichtenVon } from "../../lib/roles.js";

export const AUFGABE_GELOESCHT_SICHT = "ueberwachung";

export function aufgabeGeloeschtZiel(rolle) {
  let menue;
  try { menue = ansichtenVon(String(rolle || "")) || []; } catch { menue = []; }
  return { view: menue.includes(AUFGABE_GELOESCHT_SICHT) ? AUFGABE_GELOESCHT_SICHT : "todos" };
}
