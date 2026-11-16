// ma-v22-k4 k4-2 · Plan P1 : pose la feuille de l'ordre v22 (styles/maPlanV22.js).
// Même schéma que maResponsiv.js : un <style> en dernier dans <head>, dès que `.maapp` existe ;
// ni styles.js ni qualitaet.js ne bougent. Retirer l'import de main.jsx = retour à l'ordre du 03.11.
import { MA_PLAN_V22_CSS } from "../styles/maPlanV22.js";

export function stilEinsetzen(doc) {
  if (!doc || !doc.head || doc.getElementById("ma-plan-v22")) return false;
  const st = doc.createElement("style");
  st.id = "ma-plan-v22";
  st.textContent = MA_PLAN_V22_CSS;
  doc.head.appendChild(st);
  return true;
}

export function installierePlanV22(doc = typeof document !== "undefined" ? document : null, win = typeof window !== "undefined" ? window : null) {
  if (!doc || !win || doc.__maPlanV22) return false;
  doc.__maPlanV22 = true;
  const pruefe = () => { if (doc.querySelector && doc.querySelector(".maapp")) { stilEinsetzen(doc); return true; } return false; };
  if (pruefe()) return true;
  if (typeof win.MutationObserver !== "function" || !doc.body) return true;
  const beo = new win.MutationObserver(() => { if (pruefe()) beo.disconnect(); });
  beo.observe(doc.body, { childList: true, subtree: true });
  return true;
}

installierePlanV22();
