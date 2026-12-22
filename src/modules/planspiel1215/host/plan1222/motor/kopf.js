// ============================================================
//  PLANSPIEL 1222 · MOTOR — le canal d'alarme AU-DESSUS de la ville, dès l'ouverture (konzept §4 fin : au-dessus de tous les
//  niveaux) : un Arbeitsunfall ou un Sicherheitsrisiko se voit sans ouvrir la tour. Geschäftsführung seule. Rien à signaler :
//  rien ne s'affiche. Pas lu : une ligne le dit. La ville elle-même ne change pas : le bloc est posé avant elle, dans son cadre
//  (.ps1215-platz, vide pour React). Appelé par le pied (stadtOffen) à chaque lecture de la ville ; il se démonte quand la ville est quittée.
// ============================================================
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { MotorKopf } from "./MotorKopf.jsx";
import { ALARM_PROFIL } from "./alarm.js";
import { MOTOR_SPEICHER } from "./speicher.js";

//  VOLLBILD : la ville seule est alors affichée (requestFullscreen) ; le bloc entre dans la ville, en tête, et en ressort avec elle. Un
//  intérieur ouvert commence sous lui (--pm-voll-h) : l'alarme n'est jamais couverte.
/** Met le bloc à sa place : dans la ville en plein écran, sinon au-dessus d'elle. */
export function kopfOrdnen(el, platz, stadt) {
  const voll = !!stadt && stadt.classList.contains("pl-voll"), ziel = voll ? stadt : platz;
  if (el.parentNode !== ziel) ziel.insertBefore(el, ziel.firstChild);
  el.toggleAttribute("data-alarm-voll", voll);
  if (stadt) { const h = voll ? el.offsetHeight : 0; if (h) stadt.style.setProperty("--pm-voll-h", `${h / 16}rem`); else stadt.style.removeProperty("--pm-voll-h"); }
  return voll;
}
let OFFEN = null;   // { el, wurzel, uhr, platz, stadt, wache, mass }
const zu = () => { if (!OFFEN) return; const o = OFFEN; OFFEN = null; clearInterval(o.uhr); if (o.wache) o.wache.disconnect(); if (o.mass) o.mass.disconnect(); if (o.stadt) o.stadt.style.removeProperty("--pm-voll-h"); o.wurzel.unmount(); o.el.remove(); };
/** Pose (ou garde) le bloc au-dessus de la ville ouverte. → true s'il est posé. */
export function alarmKopf(app, profil, { dok = document, wurzelBauen = createRoot, speicher = MOTOR_SPEICHER } = {}) {
  const platz = dok.querySelector(".ps1215-platz");
  if (profil !== ALARM_PROFIL || !platz) { zu(); return false; }
  const stadt = dok.querySelector(".ps1215 .pl.pl-in-app") || null;
  if (OFFEN && (!OFFEN.el.isConnected || OFFEN.platz !== platz || OFFEN.stadt !== stadt)) zu();
  if (!OFFEN) {
    const el = dok.createElement("div"); platz.insertBefore(el, platz.firstChild);
    const ordnen = () => kopfOrdnen(el, platz, stadt), da = typeof MutationObserver === "function" && !!stadt, wache = da ? new MutationObserver(ordnen) : null, mass = da && typeof ResizeObserver === "function" ? new ResizeObserver(ordnen) : null;
    if (wache) wache.observe(stadt, { attributes: true, attributeFilter: ["class"] }); if (mass) mass.observe(el);
    OFFEN = { el, platz, stadt, wache, mass, wurzel: wurzelBauen(el), uhr: setInterval(() => { if (!el.isConnected) zu(); }, 5000) };
  }
  OFFEN.wurzel.render(createElement(MotorKopf, { app, profil, speicher }));
  return true;
}
