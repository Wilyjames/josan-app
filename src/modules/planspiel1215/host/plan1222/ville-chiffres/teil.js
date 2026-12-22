// PLANSPIEL 1222 · ville-chiffres (compte 4, K9) — la vérité des chiffres dans la ville. Clé planspiel:ville_chiffres_1222 ; AUS : rien n'est chargé.
import { villeChiffresAn } from "./schalter.js";
export function montieren(app) { return villeChiffresAn() ? import("./stadt.js").then((m) => m.inDieStadt(app)) : Promise.resolve(false); }
export default { id: "ville-chiffres", stadt: montieren };
