// PLANSPIEL-FASSUNG · HÔTE — la ville couvre l'écran : l'app derrière se repose (lib/appRuht.js), sauf quand la page lui demande quelque chose à montrer.
import { appRuhtLos, durch } from '../../../lib/appRuht.js'

/** Messages de la page qui ne montrent rien dans l'app : l'hôte les sert lui-même, ou la réponse part sans écran. */
const OHNE_BILD = new Set(['bereit', 'gezeigt', 'fehler', 'lesen', 'stopp-lesen'])
/** Une fenêtre de l'app devant la ville (« In der App übernehmen », Stopp, réglages) : tant qu'elle est là, l'app dessine comme toujours. */
export function fensterOffen(dok = document) {
  const a = dok.activeElement; if (a && a !== dok.body && !a.closest('.pfh')) return true
  return [...dok.querySelectorAll('[aria-modal="true"],dialog[open],.modal-bg')].some((x) => !x.classList.contains('pfh') && !x.closest('.pfh'))
}
export function ruheHalten(w = window) {
  const hoeren = (e) => { if (e.origin === w.location.origin && e.data && e.data.art && !OHNE_BILD.has(e.data.art)) durch(10000) }
  w.addEventListener('message', hoeren); const ende = appRuhtLos(() => fensterOffen(w.document))
  return () => { w.removeEventListener('message', hoeren); ende() }
}
