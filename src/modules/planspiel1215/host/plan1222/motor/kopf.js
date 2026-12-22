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

let OFFEN = null;   // { el, wurzel, uhr }
const zu = () => { if (!OFFEN) return; const o = OFFEN; OFFEN = null; clearInterval(o.uhr); o.wurzel.unmount(); o.el.remove(); };
/** Pose (ou garde) le bloc au-dessus de la ville ouverte. → true s'il est posé. */
export function alarmKopf(app, profil, { dok = document, wurzelBauen = createRoot, speicher = MOTOR_SPEICHER } = {}) {
  const platz = dok.querySelector(".ps1215-platz");
  if (profil !== ALARM_PROFIL || !platz) { zu(); return false; }
  if (OFFEN && OFFEN.el.parentNode !== platz) zu();
  if (!OFFEN) {
    const el = dok.createElement("div"); platz.insertBefore(el, platz.firstChild);
    OFFEN = { el, wurzel: wurzelBauen(el), uhr: setInterval(() => { if (!el.isConnected) zu(); }, 5000) };
  }
  OFFEN.wurzel.render(createElement(MotorKopf, { app, profil, speicher }));
  return true;
}
