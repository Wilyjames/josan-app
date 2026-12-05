// ============================================================
//  M13 · 05.12.2026 · audit TODO — les emoji d'affichage du module deviennent les icônes au trait de la maison
//  (LinienIcon, via la carte `secIkonName` de SecIkone.jsx : 🤖 → stern, 📅 → plan, ⏰ ⏳ → clock, 📌 → pin, ✍ → stift,
//  ☀ → sonne, 🗒 → liste, 🔔 → glocke). Décoratives : aria-hidden, le texte à côté dit la chose. Hors de `components/` :
//  ce n'est pas un écran (audit-schirm-rendu).
// ============================================================
import LinienIcon from "../gemeinsam/LinienIcon.jsx";
import { secIkonName } from "../gemeinsam/SecIkone.jsx";

const EIGEN = { "≣": "liste" };

/** L'icône au trait d'un emoji d'affichage ; rien si l'emoji est inconnu. */
export function TodoIc({ e }) {
  const s = String(e == null ? "" : e).replace(/[︎️‍]/g, "").trim();
  const name = EIGEN[[...s][0]] || secIkonName(s);
  return name ? <span className="td-ic" aria-hidden="true"><LinienIcon name={name} size={14} /></span> : null;
}
