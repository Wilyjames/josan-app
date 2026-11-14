// ============================================================
//  T40 · étape 5 (M3.t40e5, 13.11.2026) — LES SEMAINES PROCHES, PUR. Déplacé de schaetzQuellen.js (l.26-39) sans
//  changement : schaetzQuellen.js (référence navigateur) et l'edge ks-schaetz-waechter l'importent tous deux.
// ============================================================
import { tagEnde } from "../../lib/ladeplan.js";

const TAG = 86400000;

/** Les tags de l'index dont la semaine finit entre heute−21 j et heute+7 j (un tag illisible est gardé). */
export function nahe(idx, heuteIsoTag) {
  const h = Date.parse(`${heuteIsoTag}T12:00:00Z`);
  const vu = new Set(), aus = [];
  for (const t of idx || []) {
    if (vu.has(t)) continue;
    vu.add(t);
    const e = tagEnde(t);
    if (!e || (e.getTime() >= h - 21 * TAG && e.getTime() <= h + 7 * TAG)) aus.push(t);
  }
  return aus;
}
