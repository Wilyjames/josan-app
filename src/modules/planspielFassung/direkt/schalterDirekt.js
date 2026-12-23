// PLANSPIEL-FASSUNG, DIRECT — les clés du Planspiel que la page en direct allume pour elle-même, quel que soit leur état dans l'app.
// Mesuré le 23.12.2026 au banc, sur les clés de la production : sans « planspiel:innen_modell_1222 », la ville ne s'ouvre pas (aucune maison n'a son
// modèle). La clé reste éteinte dans l'app : l'ancien Planspiel ne change pas. Seulement des clés de LECTURE du Planspiel, jamais une règle de l'app
// (celles du calcul : kern/schalter.js) ni une clé qui écrit.
import { schalterAn } from '../../../lib/schalterKarte.js'

export const DIREKT_IMMER = Object.freeze(['planspiel:innen_modell_1222'])
const IMMER = new Set(DIREKT_IMMER)
/** Le lecteur de clés du direct : les siennes d'abord, sinon la carte de l'app. À passer comme `an` à tout ce qui ouvre un intérieur. */
export const direktAn = (k) => IMMER.has(k) || schalterAn(k)
