// ============================================================
//  V2 · ANSCHLUSS · dossierSichtenTor1220.js (compte 3, 20.12.2026) — §12.2 l. 906 dans « Meine Signale » : la clé et le raccord.
//  Clé concept:v2_dossier_vier_sichten_1220 (AUS : signaleTor.js n'appelle rien, la ligne d'hier, même objet).
//  Le calcul est pur (propagation/dossierSichten1220.js) ; le texte ajouté passe ENSUITE par le filtre de droits de la ligne
//  (sicht.js signalZeileSicht → textFuer), comme toute la ligne. Ne lit pas le calcul (echt.js / lage.js) : il reçoit le
//  résultat de v2Signale déjà calculé par signaleTor.js. Aucune lecture, aucune écriture.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { ZUSTAND_WORT } from "./marken.js";
import { akteZeile } from "../propagation/dossierSichten1220.js";

export const V2_DOSSIER_VIER_SICHTEN = "concept:v2_dossier_vier_sichten_1220";
export const v2DossierSichtenAn = () => { try { return schalterAn(V2_DOSSIER_VIER_SICHTEN) === true; } catch { return false; } };

/** La ligne avec la part de l'Akte lisible par L ; AUS, ou rien à ajouter : la MÊME ligne (identité). Ne lève jamais. */
export function akteZeileFuer(z, sg, L, { an = v2DossierSichtenAn } = {}) {
  try { return an() === true ? akteZeile(z, sg, L, ZUSTAND_WORT) : z; } catch { return z; }
}
