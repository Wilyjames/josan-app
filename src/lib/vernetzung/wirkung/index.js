// VERNETZUNG V6 (17.12.2026) — les fichiers de branchement par domaine, réunis en UN seul morceau chargé à la demande
// (lauf.js, import dynamique, seulement quand une clé vernetzung:wirkung_<domaine>_1217 est AN) : un domaine de plus
// n'ajoute aucun fichier au build (plafond de 140 assets).
import * as verw from "./verw.js";
import * as plan from "./plan.js";   // V6.plan (clé vernetzung:wirkung_plan_1217)
import * as terrain from "./terrain.js";   // V6.terrain (clé vernetzung:wirkung_terrain_1217)
import * as res from "./res.js";   // V6.res (clé vernetzung:wirkung_res_1217)
import * as komm from "./komm.js";   // V6.komm (clé vernetzung:wirkung_komm_1217)
import * as netz from "./netz.js";   // V6.netz (clé vernetzung:wirkung_netz_1217)
import * as geld from "./geld.js";   // V6.geld (clé vernetzung:wirkung_geld_1217)

export const DOMAENE = Object.freeze({ verw, plan, terrain, res, komm, netz, geld });
