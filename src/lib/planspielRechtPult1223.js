// RECHTE-PULT-1223 · les droits du Planspiel dans la page elle-même (Steuerpult, Stopp, « Einstellen », Regelkreis, « Was wäre wenn », lectures).
// Clé à part `planspiel:rechte_pult_1223` (AUS), car `planspiel:rechte_1223` est déjà allumée en production et le Chef lit et approuve
// chaque changement de droits. AUS, ou rechte_1223 éteinte : chaque fonction rend la valeur d'hier. AN : le jugement de planspielRecht1223.js.
import { schalterAn } from "./schalterKarte.js";
import * as R from "./planspielRecht1223.js";
import { PLANSPIEL_PULT_SCHALTER } from "./planspielRechtRein1223.js";

export const NUR_ANSEHEN = R.NUR_ANSEHEN;
export function planspielRechteAn() { try { return schalterAn(PLANSPIEL_PULT_SCHALTER) === true && R.planspielRechteAn(); } catch { return false; } }
export const tiefDarf = (gestern) => (planspielRechteAn() ? R.tiefDarf(gestern) : gestern);
export const lesenDarf = (gestern) => (planspielRechteAn() ? R.lesenDarf(gestern) : gestern);
export const simulierenDarf = (gestern) => (planspielRechteAn() ? R.simulierenDarf(gestern) : gestern);
export const nurAnsehen = (gestern) => (planspielRechteAn() ? NUR_ANSEHEN : gestern);
