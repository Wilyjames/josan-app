// ============================================================
//  Q10 (13.12.2026) · L'ÜBUNGSWELT DU TUTORIEL ↔ LE SIMULATEUR COMMUN (clé existante zwilling:leitstand_voll_1213 ;
//  audit konzept-A : organe simulation « Übungswelt », M4.7 « entraînement sans modification »).
//  Dans le monde d'exercice du tutoriel (ordre de mission `josan_tutorial` dans l'onglet, lib/tutorial/welt.js), le
//  Regler simule avec le simulateur commun (simulator.js) en modus « training » = Übung :
//   · un scénario s'enregistre toujours comme Übung, jamais comme Entwurf ;
//   · rien n'est annehmbar : « Übernehmen », Fristen, Soll et Autonomie sont refusés (0A000 : « eine Übung ändert nichts ») ;
//   · la lecture annonce darf_regeln / darf_autonomie = false : les boutons qui changent quelque chose ne s'affichent pas.
//  Clé éteinte, ou hors du tutoriel : `uebungsPorten(P)` rend P lui-même et `simModus()` rend null (l'écran d'hier).
// ============================================================
import { auftragLesen } from "../../../lib/tutorial/welt.js";
import { leitstandAn } from "./schalter.js";
import { SIM_UEBUNG } from "./simulator.js";

const tutorialLesen = () => { try { return auftragLesen(window.sessionStorage); } catch { return null; } };

/** Vrai seulement clé allumée ET ordre de mission du tutoriel présent dans cet onglet. */
export function uebungswelt(lesen = tutorialLesen) {
  try { return leitstandAn() && !!lesen(); } catch { return false; }
}

/** Le modus à passer au simulateur (`ctx.modus`) : « training » dans l'Übungswelt, sinon null. */
export const simModus = (lesen) => (uebungswelt(lesen) ? SIM_UEBUNG : null);

/** Les droits de régler retirés (lecture dans l'Übungswelt). */
export const ohneRechte = (d) => (d && !d.fehler && typeof d === "object" ? { ...d, darf_regeln: false, darf_autonomie: false } : d);

const UEBUNG_REFUS = Object.freeze({ fehler: true, code: "0A000" });

/** Les portes du Regler vues depuis l'Übungswelt. Hors d'elle : P, inchangé (même objet). */
export function uebungsPorten(P, lesen) {
  if (!P || !uebungswelt(lesen)) return P;
  const ohneRecht = async (f) => ohneRechte(await f());
  return {
    ...P,
    uebung: true,
    lesen: () => ohneRecht(() => P.lesen()),
    autonomieLesen: () => ohneRecht(() => P.autonomieLesen()),
    speichern: (a = {}) => P.speichern({ ...a, modus: SIM_UEBUNG }),
    annehmen: async () => UEBUNG_REFUS,
    fristSetzen: async () => UEBUNG_REFUS,
    sollSetzen: async () => UEBUNG_REFUS,
    autonomieSetzen: async () => UEBUNG_REFUS,
  };
}
