// ============================================================
//  Bloc 4 (mission 48) — « Ne charge pas toutes les années en une seule
//  fois. Utilise une navigation performante : pagination ; sélection de
//  période ; chargement progressif ; filtres. »
//
//  L'index des semaines (plan:index) peut porter des décennies. Au boot,
//  seule la FENÊTRE récente se charge (peinture rapide) ; le reste
//  s'hydrate en arrière-plan par vagues — à la fin, tout est là, mais
//  jamais « toutes les années en une seule fois ». L'ordre de l'index
//  fait foi ; la semaine affichée se ré-ancre par TAG, jamais par index
//  numérique (sinon l'écran sauterait quand l'historique arrive).
// ============================================================
import { today0 } from "./dates.js";

/** La FIN de semaine encodée dans le tag « 13.07-19.07.26 » → Date.
 *  yy < 70 → 20yy, sinon 19yy (personne ne planifie 1926). */
export function tagEnde(tag) {
  const m = /-(\d{2})\.(\d{2})\.(\d{2})$/.exec(String(tag || ""));
  if (!m) return null;
  const jj = +m[3];
  const d = new Date(jj < 70 ? 2000 + jj : 1900 + jj, +m[2] - 1, +m[1]);
  return isNaN(d) ? null : d;
}

/** Découpe l'index en { sofort, spaeter } : `sofort` = la fenêtre autour
 *  d'aujourd'hui (assez large pour Lohn/AZK des derniers mois et tout
 *  l'horizon de planification proche), `spaeter` = le reste, hydraté en
 *  arrière-plan. Un tag illisible reste dans `sofort` (prudence). */
export function wochenFenster(idx, heute = today0(), { vorTage = 240, nachTage = 420 } = {}) {
  const von = heute.getTime() - vorTage * 86400000;
  const bis = heute.getTime() + nachTage * 86400000;
  const sofort = [], spaeter = [];
  for (const tag of idx || []) {
    const e = tagEnde(tag);
    if (e && (e.getTime() < von || e.getTime() > bis)) spaeter.push(tag);
    else sofort.push(tag);
  }
  return { sofort, spaeter };
}

/** Vagues de chargement — assez petites pour ne jamais bloquer l'écran. */
export function inBloecken(arr, n = 20) {
  const out = [];
  for (let i = 0; i < (arr || []).length; i += n) out.push(arr.slice(i, i + n));
  return out;
}

/** Range les semaines chargées dans l'ORDRE DE L'INDEX. En cas de doublon
 *  de tag, la PREMIÈRE occurrence gagne — l'appelant met l'état vivant
 *  (édition en cours, temps réel) AVANT les vagues d'hydratation, qui ne
 *  peuvent donc jamais écraser une version plus fraîche. */
export function ordneNachIndex(idx, weeks) {
  const byTag = new Map();
  for (const w of weeks || []) {
    if (w && w.tag != null && !byTag.has(w.tag)) byTag.set(w.tag, w);
  }
  return (idx || []).map((t) => byTag.get(t)).filter(Boolean);
}
