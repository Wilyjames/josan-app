// ============================================================
//  C22 (17.12.2026) — planAblaufBefund et planAuffaelligBefund DITS EN « Std. » (C4, hotfix:du_std_1216, audit 3.3).
//  Le même habillage que C4 avait posé dans planZwilling.js, déplacé ici pour que planZwilling.js reste à l'octet de sa base
//  (gardes 1215 : fichier épinglé, intouché). AUS : stdTief rend l'objet reçu, à l'identique. AppZwilling.jsx importe d'ici.
// ============================================================
import { planAblaufBefund as planAblaufBefundRoh, planAuffaelligBefund as planAuffaelligBefundRoh } from "./planZwilling.js";
import { stdTief } from "../../../lib/kohaerenz1216.js";

export const planAblaufBefund = (a) => stdTief(planAblaufBefundRoh(a));
export const planAuffaelligBefund = (a) => stdTief(planAuffaelligBefundRoh(a));
