// 25.12.2026 (LOTS-RESTES) — LA PORTE DE LA VILLE pour « Was hast du gelernt? ». La lecture de la ville tire tout le bureau : qui n'ouvre pas la ville
//  (un Mitarbeiter) ne la charge même pas. Preuve : scripts/c2-sicht-ma-tete/inventar.test.mjs, « la porte ».
import { stadtZeigen } from "../../modules/planspielFassung/josan/oeffnen.js";

export const stadtOffen = (drole) => stadtZeigen(drole) === true;
export const stadtLesung = async (drole) => (stadtOffen(drole) ? (await import("../../modules/planspielFassung/josan/lesung.js")).lesungNeu() : null);
