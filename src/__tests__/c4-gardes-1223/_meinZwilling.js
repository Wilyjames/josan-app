// Z1 (efd91f4cccb, 23.12.2026) : « Deine Schritte nach Profil » se tait sous zwilling:nach_planspiel_1223 (AUS : l'écran d'hier). LISTE FERMÉE des trois
// morceaux de tagesbericht/components/MeinZwilling.jsx, [aujourd'hui, avant] ; chacun une fois, sinon l'aide lève. Tout autre mot reste rouge.
export const MEIN_ZWILLING_Z1 = Object.freeze([
  Object.freeze(['import { zwillingNeuAn } from "../../zwillingNeu/kern/schalter.js"; ', ""]),
  Object.freeze(["ms2An() && !zwillingNeuAn() ?", "ms2An() ?"]),
  Object.freeze([" ; sous zwilling:nach_planspiel_1223 : null aussi, les nouveaux Abläufe le disent)", ")"]),
]);
export const meinZwillingVor = (t) => MEIN_ZWILLING_Z1.reduce((s, [neu, alt]) => { if (s.split(neu).length !== 2) throw new Error(`NON PROUVÉ : MeinZwilling.jsx : ${neu}`); return s.replace(neu, () => alt); }, t);
