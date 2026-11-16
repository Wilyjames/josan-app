// ma-v22-k4 k4-2 · Plan P2 : pose la feuille de la carte v22 (styles/maPlanV22Karte.js). Même schéma que
// maPlanV22.js : un <style> en dernier dans <head> dès que `.maapp` existe. Retirer l'import de main.jsx = carte de P1.
import { MA_PLAN_V22_KARTE_CSS } from "../styles/maPlanV22Karte.js";

export function stilEinsetzen(doc) {
  if (!doc || !doc.head || doc.getElementById("ma-plan-v22-karte")) return false;
  const st = doc.createElement("style");
  st.id = "ma-plan-v22-karte";
  st.textContent = MA_PLAN_V22_KARTE_CSS;
  doc.head.appendChild(st);
  return true;
}

export function installierePlanV22Karte(doc = typeof document !== "undefined" ? document : null, win = typeof window !== "undefined" ? window : null) {
  if (!doc || !win || doc.__maPlanV22Karte) return false;
  doc.__maPlanV22Karte = true;
  const pruefe = () => { if (doc.querySelector && doc.querySelector(".maapp")) { stilEinsetzen(doc); return true; } return false; };
  if (pruefe()) return true;
  if (typeof win.MutationObserver !== "function" || !doc.body) return true;
  const beo = new win.MutationObserver(() => { if (pruefe()) beo.disconnect(); });
  beo.observe(doc.body, { childList: true, subtree: true });
  return true;
}

installierePlanV22Karte();
