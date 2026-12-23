// PLANSPIEL-FASSUNG · HÔTE — la dernière lecture gardée dans la base (table planspiel_fassung, h95 ; fonction planspiel_fassung_ablegen ; direkt/ablage.js).
//  Lire : { d1, d2, d3, gelesen (ms) } ou null (rien de rangé, refusé, illisible, table pas encore là) ; la page attend alors le premier passage.
//  Ranger : un passage COMPLET, au plus toutes les 5 minutes ; un refus ne gêne jamais la page.
//  Elle vient de la direction, avec les montants : buehne.js ne la demande et ne la range que pour un profil qui les voit.
import { letzteLesung, ablageNeu } from '../direkt/ablage.js'

/** Le nom de la lecture directe ; à changer quand la page ne sait plus lire les blocs d'avant : une vieille forme ne s'ouvre jamais dans une page neuve. */
export const FASSUNG_DIREKT = 'direkt-1223'
const TEILE = ['d1', 'd2', 'd3']
export async function letzteHolen(sb) { const l = await letzteLesung(sb, FASSUNG_DIREKT, TEILE); return l.teile ? { ...l.teile, gelesen: l.gelesen } : null }
export const ablegenNeu = (sb) => ablageNeu(sb, FASSUNG_DIREKT)
