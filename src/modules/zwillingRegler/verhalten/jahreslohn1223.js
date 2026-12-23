// CONTROLLING · « Wirtschaftlichkeit » : la somme du travail déposée par période compte dans « gemessen » et dans la prévision (compte 4, 23.12.2026).
// Clé fix:controlling_jahreslohn_1223, livrée AUS (docs/schalter/fix-controlling-jahreslohn-1223.md). AUS, illisible : les chiffres d'hier.
import { schalterAn } from "../../../lib/schalterKarte.js";

export const JAHRESLOHN_SCHALTER = "fix:controlling_jahreslohn_1223";
export const jahreslohnAn = (an = schalterAn) => { try { return an(JAHRESLOHN_SCHALTER) === true; } catch { return false; } };
