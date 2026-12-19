// V2 · K-TEILBAR-REGEL (compte 3, 19.12.2026) — la clé `fix:v2_teilbar_regel_1219`, livrée AUS. AN → szenario/gesamt.js passe au
// moteur personnel la Teilbarkeit de chaque Bedarf (./teilbarRegel.js) : une règle inconnue reste calculée indivisible, mais là où
// cela change le résultat (équipe partiellement couverte), le motif dit les deux lectures. Lecteur pur de la carte (lib/schalterKarte.js).
// Sans carte, carte illisible, toute autre valeur que « an » : éteinte → sortie d'avant à l'octet. Fiche : docs/schalter/fix-v2-teilbar-regel-1219.md.
import { schalterAn } from "../../../lib/schalterKarte.js";

export const TEILBAR_REGEL_SCHALTER = "fix:v2_teilbar_regel_1219";
export function teilbarRegelAn() {
  try { return schalterAn(TEILBAR_REGEL_SCHALTER) === true; } catch { return false; }
}
