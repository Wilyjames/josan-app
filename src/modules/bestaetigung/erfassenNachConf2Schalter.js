// ============================================================
//  LOHN 18.11.2026 · ticket M3 (b) — L'ORDRE DE LA SAISIE « À LA PLACE » : state:conf2 D'ABORD.
//  INTERRUPTEUR : `read_from["bestaetigung:erfassen_nach_conf2_1118"] = "an"`.
//  AUS (défaut, carte illisible comprise) = la prod d'aujourd'hui : `erfassen` range le retour dans
//  state:warueck (« offen ») AVANT que `validieren` écrive state:conf2 ; si conf2 est refusée (mois clos au
//  serveur, droit, réseau), le retour reste dans la file — une écriture à moitié.
//  EIN : `erfassen` appelé par la saisie de l'écran (option `nachConf2`) ne range RIEN ; le retour attend en
//  mémoire sa validation, qui écrit state:conf2 PUIS state:warueck (« validiert », les deux lignes du Verlauf
//  erfasst et validiert). conf2 refusée → rien dans state:warueck ; un second essai reprend le même retour.
//  Fiche : docs/schalter/bestaetigung-erfassen-nach-conf2-1118.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const ERFASSEN_NACH_CONF2_SCHALTER = "bestaetigung:erfassen_nach_conf2_1118";
const forciert = new Map();
/** AUS par défaut ; une carte illisible vaut AUS. */
export function erfassenNachConf2An() {
  if (forciert.has(ERFASSEN_NACH_CONF2_SCHALTER)) return forciert.get(ERFASSEN_NACH_CONF2_SCHALTER);
  try { return schalterAn(ERFASSEN_NACH_CONF2_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force, `null` rend la main à la carte. */
export function erfassenNachConf2Setzen(an) {
  if (an == null) forciert.delete(ERFASSEN_NACH_CONF2_SCHALTER); else forciert.set(ERFASSEN_NACH_CONF2_SCHALTER, !!an);
}
