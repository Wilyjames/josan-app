// ============================================================
//  V2 · PILOT · profilTor.js (compte 2, C2-PILOT-PROFIL, lot F10) — le lecteur de la clé maître concept:v2_pilot_profil_1219
//  et la porte par profil pour un hôte V2. Livrée AUS : absente, illisible, ≠ « an » → `v2PilotProfilAn()` faux et
//  `v2SichtbarFuer(clé, profil)` = `schalterAn(clé)`, exactement comme aujourd'hui. Fiche : docs/schalter/concept-v2-pilot-profil-1219.md.
// ============================================================
import { readFromKarte, schalterAn } from "../../../lib/schalterKarte.js";
import { sichtbarFuer } from "./profilSchalter.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import { v2PopulationAn, v2SichtbarFuerKontext } from "./populationTor.js";   // I147 : la valeur "population" atteint les hôtes

export const V2_PILOT_PROFIL_SCHALTER = "concept:v2_pilot_profil_1219";
export const v2PilotProfilAn = () => { try { return schalterAn(V2_PILOT_PROFIL_SCHALTER) === true; } catch { return false; } };
/** La porte d'un écran V2 pour un profil, sur la carte déjà chargée (aucune lecture de plus). */
export function v2SichtbarFuer(key, profil) {
  try { return sichtbarFuer(key, profil, readFromKarte()); } catch { return false; }
}
/** I147 (C2-POPULATION-PORTE) : le contexte de population d'UN profil du compte connecté — profil, compte (e-mail de
 *  l'acteur), Baustellen et équipes si l'acteur les porte ; rien d'autre. Donnée absente = « nicht gelesen ». */
function populationKontext(a, profil) {
  const k = { profil };
  const konto = a.konto != null ? a.konto : a.email;
  if (konto != null && konto !== "") k.konto = String(konto);
  if (Array.isArray(a.baustellen)) k.baustellen = a.baustellen;
  if (Array.isArray(a.teams)) k.teams = a.teams;
  return k;
}
/** C2-MONTAGES-C2 (F33) : la même porte pour le compte connecté — vrai si UN de ses profils (`droles`, à défaut `drole`)
 *  voit la clé. Clé maître AUS, aucun acteur, acteur illisible → exactement `schalterAn(clé)` (la carte dit « an »), comme
 *  les hôtes la lisaient. N'élargit aucun droit (profilSchalter.js : `sieht` de l'écran). `ich` : banc. */
export function v2SichtbarFuerIch(key, ich) {
  try {
    if (schalterAn(key) === true) return true;
    // I147 : clé d'écran à "population" ET clé maître concept:v2_population_1219 "an" → la porte de population
    // (populationTor.js), indépendante de la clé pilote. Sinon : la porte d'avant, à l'octet.
    const population = readFromKarte()[key] === "population" && v2PopulationAn();
    if (!population && !v2PilotProfilAn()) return false;
    let a = ich;
    if (a === undefined) { try { a = verlaufAkteur(); } catch { a = null; } }
    if (typeof a === "string" || a == null) a = a ? { drole: a } : null;
    const l = a ? (Array.isArray(a.droles) && a.droles.length ? a.droles : a.drole ? [a.drole] : []) : [];
    if (population) return l.some((d) => v2SichtbarFuerKontext(key, populationKontext(a, String(d == null ? "" : d).trim())));
    return l.some((d) => v2SichtbarFuer(key, String(d == null ? "" : d).trim()));
  } catch { return false; }
}
