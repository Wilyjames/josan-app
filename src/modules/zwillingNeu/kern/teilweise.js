// ZWILLING NEU — UN NOMBRE QUE LE DROIT DE LIRE RACCOURCIT SE DIT (COORD4 et C4-ABNAHME-3, 23.12.2026).
// Le serveur garde ce qu'un poste a mesuré. Un profil qui ne lit pas les pièces médicales mesurait « Pflichten vor dem Einsatz: 2 », la direction 56 ; un profil sans
// l'écran des Leistungsnachweise ne compte que la semaine ouverte : « Fehlende Rechnungen: 6 » au lieu de 79. Le nombre dépendait de qui avait ouvert l'app avant.
// Aucun droit n'est élargi : quand la file ne contient rien de plus que ce que CE profil a pu mesurer, la carte dit « mindestens » et pourquoi. PUR.
import { ansichtenVon } from "../../../lib/roles.js"; import { rechtOderStandard } from "../../../lib/rechteSpeicher.js";

const MEDIZIN = (p) => !rechtOderStandard("dokumente.medizinisch.select", p, ["master", "chefin", "verwaltung"]);   // la même porte que verwaltung/medizinUrteil.js#medizinVerdeckt
const OHNE_LN = (p) => { const a = ansichtenVon(p); return !(a.includes("ln") && a.includes("plan")); };   // la même porte que useC2Quellen (toutes les semaines)
const GRENZE = Object.freeze({ pflicht_vor_einsatz: MEDIZIN, nachweis_laeuft_ab: MEDIZIN, rechnung_fehlt: OHNE_LN });

/** @param gemessen { [regel]: nombre } ce que ce navigateur a mesuré ; null : rien. → les règles dont le nombre peut être plus grand que ce qui se voit */
export function teilweiseVon(profil, faelle, gemessen) {
  if (!Array.isArray(faelle) || !gemessen) return [];
  return Object.keys(GRENZE).filter((r) => { const n = faelle.filter((f) => f && f.regel === r).length; return n > 0 && gemessen[r] >= n && GRENZE[r](profil); });
}
