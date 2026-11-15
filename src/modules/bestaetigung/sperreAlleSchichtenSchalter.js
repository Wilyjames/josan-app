// ============================================================
//  T42 · MOIS CLOS (ordre M4 lp05) — « Rückmeldung validieren » VÉRIFIE TOUTES LES SCHICHTEN COUVERTES.
//  INTERRUPTEUR : `read_from["rueck:sperre_alle_schichten"] = "an"`.
//  AUS (défaut, carte illisible comprise) = la prod d'aujourd'hui : `validieren` ne vérifie le mois clos que
//  pour les Schichten effectivement écrites (`angewendet`) ; un retour dont toutes les Schichten d'un mois clos
//  sont sautées (décision plus récente) passe « validiert » et solde leurs cloches.
//  EIN : la garde lit toutes les Schichten couvertes (`anwendungen`) ; une seule dans un mois clos = refus, rien écrit.
//  Fiche : docs/schalter/rueck-sperre-alle-schichten.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const SPERRE_ALLE_SCHICHTEN_SCHALTER = "rueck:sperre_alle_schichten";
const forciert = new Map();
/** AUS par défaut ; une carte illisible vaut AUS. */
export function sperreAlleSchichtenAn() {
  if (forciert.has(SPERRE_ALLE_SCHICHTEN_SCHALTER)) return forciert.get(SPERRE_ALLE_SCHICHTEN_SCHALTER);
  try { return schalterAn(SPERRE_ALLE_SCHICHTEN_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force, `null` rend la main à la carte. */
export function sperreAlleSchichtenSetzen(an) {
  if (an == null) forciert.delete(SPERRE_ALLE_SCHICHTEN_SCHALTER); else forciert.set(SPERRE_ALLE_SCHICHTEN_SCHALTER, !!an);
}
