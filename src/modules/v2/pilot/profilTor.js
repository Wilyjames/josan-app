// ============================================================
//  V2 · PILOT · profilTor.js (compte 2, C2-PILOT-PROFIL, lot F10) — le lecteur de la clé maître concept:v2_pilot_profil_1219
//  et la porte par profil pour un hôte V2. Livrée AUS : absente, illisible, ≠ « an » → `v2PilotProfilAn()` faux et
//  `v2SichtbarFuer(clé, profil)` = `schalterAn(clé)`, exactement comme aujourd'hui. Fiche : docs/schalter/concept-v2-pilot-profil-1219.md.
// ============================================================
import { readFromKarte, schalterAn } from "../../../lib/schalterKarte.js";
import { sichtbarFuer } from "./profilSchalter.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";

export const V2_PILOT_PROFIL_SCHALTER = "concept:v2_pilot_profil_1219";
export const v2PilotProfilAn = () => { try { return schalterAn(V2_PILOT_PROFIL_SCHALTER) === true; } catch { return false; } };
/** La porte d'un écran V2 pour un profil, sur la carte déjà chargée (aucune lecture de plus). */
export function v2SichtbarFuer(key, profil) {
  try { return sichtbarFuer(key, profil, readFromKarte()); } catch { return false; }
}
/** C2-MONTAGES-C2 (F33) : la même porte pour le compte connecté — vrai si UN de ses profils (`droles`, à défaut `drole`)
 *  voit la clé. Clé maître AUS, aucun acteur, acteur illisible → exactement `schalterAn(clé)` (la carte dit « an »), comme
 *  les hôtes la lisaient. N'élargit aucun droit (profilSchalter.js : `sieht` de l'écran). `ich` : banc. */
export function v2SichtbarFuerIch(key, ich) {
  try {
    if (schalterAn(key) === true) return true;
    if (!v2PilotProfilAn()) return false;
    let a = ich;
    if (a === undefined) { try { a = verlaufAkteur(); } catch { a = null; } }
    if (typeof a === "string" || a == null) a = a ? { drole: a } : null;
    const l = a ? (Array.isArray(a.droles) && a.droles.length ? a.droles : a.drole ? [a.drole] : []) : [];
    return l.some((d) => v2SichtbarFuer(key, String(d == null ? "" : d).trim()));
  } catch { return false; }
}
