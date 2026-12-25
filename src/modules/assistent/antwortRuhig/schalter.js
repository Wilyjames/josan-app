// 25.12.2026 · DIE RUHIGE ANTWORT VON WILY (ordre du Chef, 25.12. : « c'est une catastrophe l'endroit où Wily donne ses réponses »).
// Schalter : josan:antwort_ruhig_1225 (docs/schalter/josan-antwort-ruhig-1225.md). AUS : die Antwort von gestern, Zeichen für Zeichen.
import { schalterAn } from "../../../lib/schalterKarte.js";

export const ANTWORT_RUHIG_SCHALTER = "josan:antwort_ruhig_1225";
let forciert = null;
export function antwortRuhigAn() { if (forciert !== null) return forciert; try { return schalterAn(ANTWORT_RUHIG_SCHALTER) === true; } catch { return false; } }
/** Nur für Bänke : true / false erzwingt, null gibt die Karte zurück. */
export function antwortRuhigSetzen(an) { forciert = an == null ? null : !!an; }
/** Wo : die Büroprofile (ihre Seite, die Plattform, das Fenster). Die App des Mitarbeiters behält ihre abgenommene Tenue. */
export const ruhigFuer = (kontext, maModus = false) => !maModus && !!(kontext && kontext.drole) && antwortRuhigAn();
