// ZWILLING NEU — UN NOMBRE QU'UN PROFIL NE PEUT MESURER QU'EN PARTIE SE DIT (COORD4 et C4-ABNAHME-3, 23.12.2026).
// Le serveur garde ce qu'un poste a mesuré. Un profil sans l'écran des Leistungsnachweise ne compte que la semaine ouverte : « Fehlende Rechnungen: 6 », 79 dès
// qu'un autre a mesuré. Aucun droit n'est élargi : quand la file ne contient rien de plus que ce que CE profil a pu mesurer, la carte dit « mindestens » et pourquoi. PUR.
// « Pflichten vor dem Einsatz » n'en est pas : 2 au lieu de 56 venait d'une base neuve sans les Dokumenttypen de base, que la direction complète à sa première ouverture.
import { ansichtenVon } from "../../../lib/roles.js";

const OHNE_LN = (p) => { const a = ansichtenVon(p); return !(a.includes("ln") && a.includes("plan")); };   // la même porte que useC2Quellen (toutes les semaines)
const GRENZE = Object.freeze({ rechnung_fehlt: OHNE_LN });

/** @param gemessen { [regel]: nombre } ce que ce navigateur a mesuré ; null : rien. → les règles dont le nombre peut être plus grand que ce qui se voit */
export function teilweiseVon(profil, faelle, gemessen) {
  if (!Array.isArray(faelle) || !gemessen) return [];
  return Object.keys(GRENZE).filter((r) => { const n = faelle.filter((f) => f && f.regel === r).length; return n > 0 && gemessen[r] >= n && GRENZE[r](profil); });
}
