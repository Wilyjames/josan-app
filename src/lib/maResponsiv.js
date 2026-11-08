// ============================================================
//  ma-v19-angleich 2e (07.11.2026) — la feuille responsive de l'app MA.
//
//  Posée UNE fois, en dernier dans <head>, dès que `.maapp` existe ; elle ne
//  touche ni styles.js ni styles/qualitaet.js (le train 25 modifie déjà
//  qualitaet.js : un conflit de pose serait garanti). Hors de l'app MA, rien.
// ============================================================
import { MA_V22_CSS } from "../styles/maV22.js";

export function stilEinsetzen(doc) {
  if (!doc || !doc.head || doc.getElementById("ma-v22-responsiv")) return false;
  const st = doc.createElement("style");
  st.id = "ma-v22-responsiv";
  st.textContent = MA_V22_CSS;
  doc.head.appendChild(st);
  return true;
}

/** Attend que `.maapp` apparaisse, pose la feuille, puis cesse d'observer. */
export function installiereResponsiv(doc = typeof document !== "undefined" ? document : null, win = typeof window !== "undefined" ? window : null) {
  if (!doc || !win || doc.__maResponsiv) return false;
  doc.__maResponsiv = true;
  const pruefe = () => { if (doc.querySelector && doc.querySelector(".maapp")) { stilEinsetzen(doc); return true; } return false; };
  if (pruefe()) return true;
  if (typeof win.MutationObserver !== "function" || !doc.body) return true;
  const beo = new win.MutationObserver(() => { if (pruefe()) beo.disconnect(); });
  beo.observe(doc.body, { childList: true, subtree: true });
  return true;
}

installiereResponsiv();
