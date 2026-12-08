// ============================================================
//  M3 · 08.12.2026 — AUDIT LOHN, CORRECTIFS VISIBLES SOUS CLÉ.
//
//  read_from["lohn:audit_fix_1208"] === "an" allume les correctifs du circuit
//  Lohn qui changent un comportement visible sans être un bug franc (n°16, 18,
//  22, 27, 29-33 ; n°21 et 28 retirés). Absent / toute autre valeur = AUS : le comportement
//  d'avant, mot pour mot. Aucun calcul de paie ne passe par cette clé : elle
//  choisit un mois ouvert, ajoute un refus, ou répare un texte.
//  Fiche : docs/schalter/lohn-audit-fix-1208.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { sperreFailClosedAn, sperreUnbekanntFehler } from "../../lib/sperrLesung.js";

export const AUDIT_FIX_1208_SCHALTER = "lohn:audit_fix_1208";

/** Toute erreur de lecture = AUS. */
export function auditFix1208An() {
  try { return schalterAn(AUDIT_FIX_1208_SCHALTER) === true; } catch { return false; }
}

/** Le mois de paie est-il clos ? AUS : `istGeschlossen`, une lecture tombée = ouvert (comme avant).
 *  n°27 (clé + `lohn:sperre_failclosed`) : un verrou ILLISIBLE lève « Sperrstand nicht lesbar » — jamais « abgeschlossen »,
 *  que l'écran prendrait pour une invitation à reporter la retenue sur le mois suivant (abzugFolgeMonat.js). */
export async function monatZuGelesen(monat, abschlussRepository, was = "Lohnabzug") {
  if (auditFix1208An() && sperreFailClosedAn() && typeof abschlussRepository.sperrStand === "function") {
    let stand; try { stand = await abschlussRepository.sperrStand(monat); } catch { stand = "unbekannt"; }
    if (stand === "unbekannt") throw sperreUnbekanntFehler(was, monat);
    return stand === "zu";
  }
  try { return !!(await abschlussRepository.istGeschlossen(monat)); }
  catch { return false; }   // magasin illisible : le doute ne fabrique pas un refus
}
