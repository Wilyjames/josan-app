// ============================================================
//  21.11.2026 · nuit 1121 (M8.ma) — « ✓✓ WOCHENPLAN BESTÄTIGEN » N'EST MONTRÉ QUE S'IL CONFIRME QUELQUE CHOSE.
//  Le Plan compte dans « N Schichten warten auf deine Antwort » chaque carte offen / unsicher / geändert. Semaine déjà
//  confirmée (mode update, ordre du propriétaire du 06.11 — bestaetigung/wochenplanBestaetigen.js), le clic de la semaine
//  ne prend plus un « unsicher » : il rend 0 et wocheOk (ma/MaPlan.jsx) ne parle que si n > 0. Une Schicht ajoutée puis
//  répondue « Noch unsicher » laissait donc un bouton armé, sans effet et sans un mot.
//  Interrupteur read_from[WOCHENKNOPF_SCHALTER] = "an" ; AUS (Standard) : l'app d'avant — le bouton suit le compteur.
//  Fiche : docs/schalter/ma-wochenplan-knopf-ehrlich-1121.md.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { selbstAntwortErlaubt } from "../../bestaetigung/logic.js";

export const WOCHENKNOPF_SCHALTER = "ma:wochenplan_knopf_ehrlich_1121";
const an = () => { try { return schalterAn(WOCHENKNOPF_SCHALTER) === true; } catch { return false; } };   // « an » seul allume (banc des cartes)

/** Ce que le clic confirmerait : les fällige du hook (le juge du clic, absences écartées) et les « geändert » encore
 *  confirmables par le travailleur lui-même, hors jour d'absence — les deux listes de wochenplanListe. */
export function wochenKlickZahl(best, week, abwesend = null) {
  if (!best || !week) return 0;
  const geaendert = (best.geaenderte || []).filter((e) => selbstAntwortErlaubt(e, week.monday) && !(typeof abwesend === "function" && abwesend(e)));
  return (best.faellige || []).length + geaendert.length;
}

/** AUS : toujours (comme avant). EIN : seulement si le clic confirmerait au moins une Schicht. */
export const wochenKnopfZeigen = (best, week, abwesend = null) => !an() || wochenKlickZahl(best, week, abwesend) > 0;
