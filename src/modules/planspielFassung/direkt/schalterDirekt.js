// PLANSPIEL-FASSUNG, DIRECT — les clés du Planspiel que la page en direct allume pour elle-même, quel que soit leur état dans l'app.
// Mesuré le 23.12.2026 au banc, sur les clés de la production : sans « planspiel:innen_modell_1222 », la ville ne s'ouvre pas (aucune maison n'a son
// modèle) ; sans les autres, 314 Schichten ne disent plus si le plan est veröffentlicht ou encore un Entwurf. Elles restent ce qu'elles sont dans
// l'app : l'ancien Planspiel ne change pas. Seulement des clés de LECTURE du Planspiel, jamais une règle de l'app (celles du calcul :
// kern/schalter.js) ni une clé qui écrit.
import { schalterAn } from '../../../lib/schalterKarte.js'

export const DIREKT_IMMER = Object.freeze([
  'planspiel:innen_modell_1222',          // chaque maison a son bâtiment dessiné
  'fix:planspiel_plan_stand_1222',        // « veröffentlichter Plan » ou « Planentwurf, Änderung noch nicht gesendet »
  'fix:planspiel_innen_grund_1222',       // le motif d'une source qui manque
  'fix:planspiel_belege_heute_1222',      // les pièces de la semaine en cours
  'fix:planspiel_tagesberichte_1222',     // les rapports du jour, comptés comme leur écran
  'fix:planspiel_quellen_alter_1222',     // l'âge de chaque source
  'fix:planspiel_machbarkeit_echt_1222',  // faisable : jugé sur ce qui est lu
])
const IMMER = new Set(DIREKT_IMMER)
/** Le lecteur de clés du direct : les siennes d'abord, sinon la carte de l'app. À passer comme `an` à tout ce qui ouvre un intérieur. */
export const direktAn = (k) => IMMER.has(k) || schalterAn(k)
