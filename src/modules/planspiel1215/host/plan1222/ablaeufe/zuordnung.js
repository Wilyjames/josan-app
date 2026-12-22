// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — À QUEL DES 53 MODÈLES APPARTIENT UN DOSSIER. PUR.
//  Un dossier porte la copie figée de SON modèle ; depuis le 17.12 c'est souvent un Ablauf du nouveau catalogue (d1_…, fuhrpark_…).
//  Le lien vient de lib/zwilling/entsprechung1216.gen.json (étape d'hier → gestes repris dans le nouveau catalogue) :
//   direkt        l'id est l'un des 53 ;
//   schritt       l'étape exacte du nouveau catalogue ne reprend qu'une étape des 53 ;
//   ablauf        l'Ablauf ne reprend qu'un seul modèle (ou l'un nettement plus que les autres) ;
//   mehrdeutig    plusieurs modèles à égalité → aucun n'est choisi ;   ohne   aucun lien → dit tel quel.
// ============================================================
import E from "../../../../../lib/zwilling/entsprechung1216.gen.json";
import { motorId } from "../../../../../lib/zwilling/motorId1217.js";
import { ABLAUF_IDS } from "./rattachement.js";

const EIGEN = new Set(ABLAUF_IDS);
const jeSchritt = new Map(), jeAblauf = new Map();
for (const z of E.zeilen) {
  if (!Array.isArray(z.nach)) continue;
  const [alt, nr] = z.alt.split("#");
  z.nach.forEach((n, i) => {
    const id = motorId(n.ablauf), k = `${id}#${n.nr}`;
    if (!jeSchritt.has(k)) jeSchritt.set(k, new Set());
    jeSchritt.get(k).add(`${alt}#${nr}`);
    const w = jeAblauf.get(id) || new Map();
    w.set(alt, (w.get(alt) || 0) + 1 / (i + 1));   // la première correspondance pèse le plus
    jeAblauf.set(id, w);
  });
}

/** → { ablauf, nr, art } ; `ablauf` null quand rien n'est sûr. */
export function modellVon(ablaufId, nr = null) {
  if (EIGEN.has(ablaufId)) return { ablauf: ablaufId, nr, art: "direkt" };
  const s = jeSchritt.get(`${ablaufId}#${nr}`);
  if (s && s.size === 1) { const [a, n] = [...s][0].split("#"); return { ablauf: a, nr: Number(n), art: "schritt" }; }
  const w = jeAblauf.get(ablaufId);
  if (!w) return { ablauf: null, nr: null, art: "ohne" };
  const r = [...w.entries()].sort((a, b) => b[1] - a[1]);
  if (r.length > 1 && r[0][1] - r[1][1] < 1e-9) return { ablauf: null, nr: null, art: "mehrdeutig", moeglich: r.filter((x) => r[0][1] - x[1] < 1e-9).map((x) => x[0]) };
  return { ablauf: r[0][0], nr: null, art: "ablauf" };
}
