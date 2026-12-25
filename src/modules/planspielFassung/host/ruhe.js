// PLANSPIEL-FASSUNG · HÔTE — la ville couvre l'écran : l'app derrière se repose (lib/appRuht.js), sauf quand la page lui demande quelque chose à montrer.
import { appRuhtLos, durch } from '../../../lib/appRuht.js'
import { queryClient } from '../../../data/queryClient.js'
import { prioNorm } from '../../notifications/logic.js'

/** Messages de la page qui ne montrent rien dans l'app : l'hôte les sert lui-même, ou la réponse part sans écran. */
const OHNE_BILD = new Set(['bereit', 'gezeigt', 'fehler', 'lesen', 'stopp-lesen'])
/** Une fenêtre de l'app devant la ville (« In der App übernehmen », Stopp, réglages) : tant qu'elle est là, l'app dessine comme toujours. */
export function fensterOffen(dok = document) {
  const a = dok.activeElement; if (a && a !== dok.body && !a.closest('.pfh')) return true
  return [...dok.querySelectorAll('[aria-modal="true"],dialog[open],.modal-bg,[data-ueber-stadt]')].some((x) => !x.classList.contains('pfh') && !x.closest('.pfh'))
}
/** Eine rote Glocke: kritisch und noch nicht quittiert, oder eine Absage, ein Notfall, ein Stopp, gleich mit welcher Wichtigkeit. */
const ROT = /absage|abgesagt|notfall|unfall|stopp|krank/
export const istRot = (n) => !!n && (prioNorm(n.prioritaet) === 'kritisch' ? !n.bestaetigt_am : !n.gelesen_am && ROT.test(String(n.typ || '').toLowerCase()))
/** Kommt eine NEUE rote Glocke in den Speicher der App, zeichnet sie sofort. Rend l'arrêt. */
export function rotHoeren(client, auf) {
  const da = new Set(), neu = (l) => { let n = false; for (const x of Array.isArray(l) ? l : []) if (istRot(x) && !da.has(x.id)) { da.add(x.id); n = true } return n }
  for (const q of client.getQueryCache().findAll({ queryKey: ['notifications'] })) neu(q.state.data)
  return client.getQueryCache().subscribe((e) => { if (e.type === 'updated' && e.query.queryKey[0] === 'notifications' && e.action && e.action.type === 'success' && neu(e.query.state.data)) auf() })
}
export function ruheHalten(w = window, client = queryClient) {
  const hoeren = (e) => { if (e.origin === w.location.origin && e.data && e.data.art && !OHNE_BILD.has(e.data.art)) durch(10000) }
  w.addEventListener('message', hoeren); const ohr = rotHoeren(client, () => durch(5000)), ende = appRuhtLos(() => fensterOffen(w.document))
  return () => { w.removeEventListener('message', hoeren); ohr(); ende() }
}
