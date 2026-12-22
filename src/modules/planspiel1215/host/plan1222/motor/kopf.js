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

//  Trois places, une seule règle : rien ne couvre l'alarme, elle ne couvre rien (la place est faite par --pm-kopf-h, stil.js) :
//   · « oben »  la ville réordonnée en grille (plan1222/bild, .ps1215-platz en display:contents) : la porte lui laisse sa hauteur ;
//   · « voll »  la ville seule en plein écran (requestFullscreen ne montre qu'elle) : le bloc entre dans la ville, au-dessus de tout ;
//   · sinon     au-dessus de la ville, dans le flux, comme à la première version.
/** Met le bloc à sa place et dit laquelle. */
export function kopfOrdnen(el, platz, stadt, { stil = (e) => getComputedStyle(e) } = {}) {
  const voll = !!stadt && stadt.classList.contains("pl-voll"), oben = !voll && stil(platz).display === "contents", tor = platz.closest(".ps1215-tor"), ziel = voll ? stadt : platz;
  if (el.parentNode !== ziel) ziel.insertBefore(el, ziel.firstChild);
  el.toggleAttribute("data-alarm-voll", voll); el.toggleAttribute("data-alarm-oben", oben);
  const h = el.offsetHeight, setzen = (e, an) => { if (!e) return; if (an && h) e.style.setProperty("--pm-kopf-h", `${h / 16}rem`); else e.style.removeProperty("--pm-kopf-h"); e.toggleAttribute("data-pm-kopf", an && h > 0); };
  setzen(stadt, voll); setzen(tor, oben);
  return voll ? "voll" : oben ? "oben" : "fluss";
}
const raeumen = (o) => { for (const e of [o.stadt, o.platz.closest(".ps1215-tor")]) if (e) { e.style.removeProperty("--pm-kopf-h"); e.removeAttribute("data-pm-kopf"); } };
let OFFEN = null;   // { el, wurzel, uhr, platz, stadt, wache, mass }
const zu = () => { if (!OFFEN) return; const o = OFFEN; OFFEN = null; clearInterval(o.uhr); if (o.wache) o.wache.disconnect(); if (o.mass) o.mass.disconnect(); raeumen(o); o.wurzel.unmount(); o.el.remove(); };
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
