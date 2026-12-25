// ============================================================
//  Q10 (13.12.2026) · L'ÜBUNGSWELT DU TUTORIEL ↔ LE SIMULATEUR UNIQUE (l.136/143/211 ; audit konzept-A : organe simulation
//  « Übungswelt », M4.7 « entraînement sans modification »). Clé existante zwilling:leitstand_voll_1213, aucune clé neuve.
//  Dans le monde d'exercice du tutoriel (ordre de mission `josan_tutorial` dans l'onglet, lib/tutorial/welt.js) :
//   · le simulateur unique (simulator.js : simulieren, simulierenGemeinsam, simulierenQ6, simulierenGemischt,
//     einstellungZeilen, vorschauZeilen) rend ses résultats en modus « training » = Übung (mitModus : annehmbar false) ;
//   · les portes du Regler : un scénario s'enregistre toujours comme Übung ; « Übernehmen », Frist, Soll, Autonomie
//     (et uebernehmen / angewendet) refusés (0A000 : « eine Übung ändert nichts ») sans appel au serveur ; la lecture ne donne aucun droit de régler.
//  Clé éteinte, ou hors du tutoriel : `uebungsPorten(P)` rend P lui-même, `simModus()` rend null (l'écran d'hier).
// ============================================================
import { auftragLesen } from "../../../lib/tutorial/welt.js";
import { leitstandAn } from "./schalter.js";
import { mitModus } from "./simulator.js";

export const UEBUNG_MODUS = "training";
const tutorialLesen = () => { try { return auftragLesen(window.sessionStorage); } catch { return null; } };

/** Vrai seulement clé allumée ET ordre de mission du tutoriel présent dans cet onglet. */
export function uebungswelt(lesen = tutorialLesen) {
  try { return leitstandAn() && !!lesen(); } catch { return false; }
}

/** Le modus à passer au simulateur (`ctx.modus`) : « training » dans l'Übungswelt, sinon null. */
export const simModus = (lesen) => (uebungswelt(lesen) ? UEBUNG_MODUS : null);

/** Un résultat du simulateur vu depuis l'Übungswelt (null et AUS : inchangé). */
export const alsUebung = (r, modus = simModus()) => (r && typeof r === "object" && modus === UEBUNG_MODUS ? mitModus(r, { modus }) : r);

/** Les droits de régler retirés (lecture dans l'Übungswelt). */
export const ohneRechte = (d) => (d && !d.fehler && typeof d === "object" ? { ...d, darf_regeln: false, darf_autonomie: false } : d);

const UEBUNG_REFUS = Object.freeze({ fehler: true, code: "0A000" });

/** Les portes du Regler vues depuis l'Übungswelt. Hors d'elle : P, inchangé (même objet). */
export function uebungsPorten(P, lesen) {
  if (!P || !uebungswelt(lesen)) return P;
  const lesenOhne = (f) => async (...x) => ohneRechte(await f(...x));
  return {
    ...P,
    uebung: true,
    ...(typeof P.lesen === "function" ? { lesen: lesenOhne(P.lesen) } : {}),
    ...(typeof P.autonomieLesen === "function" ? { autonomieLesen: lesenOhne(P.autonomieLesen) } : {}),
    ...(typeof P.speichern === "function" ? { speichern: (a = {}) => P.speichern({ ...a, modus: UEBUNG_MODUS }) } : {}),
    annehmen: async () => UEBUNG_REFUS,
    uebernehmen: async () => UEBUNG_REFUS,
    angewendet: async () => UEBUNG_REFUS,
    fristSetzen: async () => UEBUNG_REFUS,
    sollSetzen: async () => UEBUNG_REFUS,
    profilzielSetzen: async () => UEBUNG_REFUS,
    autonomieSetzen: async () => UEBUNG_REFUS,
  };
}
