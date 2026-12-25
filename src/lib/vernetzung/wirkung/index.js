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
import * as ln from "./ln.js";   // V6.ln (clé vernetzung:wirkung_ln_1217)
import * as projekte from "./projekte.js";   // V6.projekte (clé vernetzung:wirkung_projekte_1217)
import * as notation from "./notation.js";   // V6.notation (clé vernetzung:wirkung_notation_1217)
import { mitAllenTueren } from "./alleTueren1225.js";   // Concept 1 n° 6 (25.12.) : die 147 Abläufe, die im Register fehlten (Schlüssel vernetzung:alle_tueren_1225 ; AUS : nichts)
import * as lohn from "./paie.js";   // V6.lohn (clé vernetzung:wirkung_lohn_1217, LOT 54 : la paie par ses portes existantes)

// V7 (clé vernetzung:ereignis_1217) : le Melder, réexporté ici ; ausfuehren.js l'importe statiquement (aucun import dynamique).
export { ereignisMelden, ablaufEndeMelden } from "../ereignis.js";

//  Erst beim ersten Zugriff gebaut : alleTueren1225.js liest lauf.js, das diese Datei liest ; ein Aufruf schon beim Laden bräche ab, wenn der Ring dort beginnt.
let mitTueren = null; const alle = () => (mitTueren ??= mitAllenTueren({ verw, plan, terrain, res, komm, netz, geld, ln, projekte, notation, lohn }));
export const DOMAENE = Object.freeze({ get verw() { return alle().verw; }, get plan() { return alle().plan; }, get terrain() { return alle().terrain; }, get res() { return alle().res; }, get komm() { return alle().komm; }, get netz() { return alle().netz; }, get geld() { return alle().geld; }, get ln() { return alle().ln; }, get projekte() { return alle().projekte; }, get notation() { return alle().notation; }, get lohn() { return alle().lohn; } });
