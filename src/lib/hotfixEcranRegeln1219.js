// ============================================================
//  I162 (compte 2, 19.12.2026) — RÈGLES D'ÉCRAN DU CHEF, hors compte 2 · deux clés fix, AUS par défaut, client seulement.
//  Fiches : docs/schalter/hotfix-ecran-std-1219.md, docs/schalter/hotfix-ecran-abwesend-1219.md.
//   · `hotfix:ecran_std_1219`      : « Std. » au lieu de « h » pour des heures affichées (R-h).
//   · `hotfix:ecran_abwesend_1219` : « abwesend » au lieu du motif (Urlaub, Krank) dans les vues d'équipe (R-motif).
//  AUS : chaque fonction rend la valeur d'aujourd'hui, le MÊME objet quand on lui en passe un (octet pour octet).
//  Fonctions PURES, jamais d'exception. Aucun calcul touché (paie comprise) : seul le texte affiché change.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const ECRAN_STD_1219_SCHALTER = "hotfix:ecran_std_1219";
export const ECRAN_ABWESEND_1219_SCHALTER = "hotfix:ecran_abwesend_1219";

export function ecranStdAn() {
  try { return schalterAn(ECRAN_STD_1219_SCHALTER) === true; } catch { return false; }
}
export function ecranAbwesendAn() {
  try { return schalterAn(ECRAN_ABWESEND_1219_SCHALTER) === true; } catch { return false; }
}

/** L'unité des heures : AUS « h » (d'aujourd'hui) ; AN « Std. ». */
export const stdEinheit = () => (ecranStdAn() ? "Std." : "h");

const MOTIF = new Set(["urlaub", "krank"]);
const ABWESEND = Object.freeze({ key: "abwesend", label: "abwesend" });

/** Une liste de statuts [{ key, label }] : AN, « urlaub » et « krank » deviennent UNE entrée « abwesend » (à la place de la
 *  première) ; AUS, la MÊME liste. */
export function abwesendListe(liste) {
  if (!ecranAbwesendAn() || !Array.isArray(liste)) return liste;
  const out = []; let gesetzt = false;
  for (const s of liste) {
    if (s && MOTIF.has(s.key)) { if (!gesetzt) { out.push(ABWESEND); gesetzt = true; } } else out.push(s);
  }
  return Object.freeze(out);
}

/** Un décompte par statut { urlaub, krank, … } : AN, urlaub + krank deviennent « abwesend » ; AUS, le MÊME objet. */
export function abwesendZaehlung(st) {
  if (!ecranAbwesendAn() || !st || typeof st !== "object") return st;
  const out = {}; let n = 0, da = false;
  for (const [k, v] of Object.entries(st)) {
    if (MOTIF.has(k)) { n += Number(v) || 0; da = true; } else out[k] = v;
  }
  if (da) out.abwesend = n;
  return out;
}
