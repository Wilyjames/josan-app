// PLANSPIEL-FASSUNG, DIRECT — remplace simkern/lesen.js dans le `kern.js` de la page : le monde n'est pas relu, il arrive tout fait dans Z_kern
// (direkt/bauer/kern.js). Mêmes noms, mêmes réponses que simkern/lesen.js ; à garder d'accord avec lui (banc : direkt/__tests__/kern-seite.test.js).
import { tagVon, plusTage, istIsoTag } from '../../../v2/kern/zeit.js'
import { schalterLeserSetzen } from '../../../../lib/schalterKarte.js'
import { KERN_IMMER } from './schalter.js'
export const liste = (x) => (Array.isArray(x) ? x : [])
export const txt = (v) => (v == null ? '' : String(v)).trim()
export const gleich = (a, b) => txt(a).toLowerCase() === txt(b).toLowerCase()
export const MAX_WOCHEN = 6
export function montagDes(iso) { const [y, m, d] = iso.split('-').map(Number); return plusTage(iso, -((new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7)) }
export function wochenZwischen(von, bis) { const out = []; for (let t = montagDes(von); t <= bis && out.length < MAX_WOCHEN; t = plusTage(t, 7)) out.push(t); return out }
let WELT = null
/** @param w { welt, fremd, schein, mehrdeutig, nichtGelesen, namen: Map } — Z_kern, avec les noms de D1. `welt.schalter` : les clés de l'app (kern/schalter.js) */
export const weltSetzen = (w) => { WELT = w; const k = { ...((w && w.welt && w.welt.schalter) || {}), ...KERN_IMMER }; schalterLeserSetzen(() => k) }
export const mitWochen = (stand) => stand
/** `stand.welt` : un monde déjà changé par une option prise ; `stand.fremdPlus` : qui n'est proposé nulle part. */
export function weltLesen(stand, montage) {
  if (!WELT) return { gelesen: false, grund: 'Der Wochenplan ist nicht gelesen.' }
  const von = montage[0], bis = plusTage(montage[montage.length - 1], 6), tag = (s) => tagVon(s.von)
  return { gelesen: true, welt: fahrerSetzen(stand && stand.welt ? stand.welt : WELT.welt, stand), von, bis, mehrdeutig: new Set(liste(WELT.mehrdeutig)), idVon: (id) => String(id), fremd: [...liste(WELT.fremd), ...liste(stand && stand.fremdPlus)],
    inFenster: (s) => tag(s) >= von && tag(s) <= bis, namen: WELT.namen, nichtGelesen: liste(WELT.nichtGelesen) }
}
// la page change son monde (weltSetzen) sans changer l'état : elle ne garde rien d'un calcul à l'autre
export const merkNeu = () => null, weltGemerkt = (stand, montage) => weltLesen(stand, montage)
function schein(id, bis) { const s = WELT && WELT.schein ? WELT.schein[id] : null; if (s == null) return 'unbekannt'; if (typeof s === 'string') return s; let r = s[0][1]; for (const [ab, x] of s) if (bis >= ab) r = x; return r }
export function fahrerSetzen(welt) {
  if (!welt || !liste(welt.engagements).some((e) => e.fahrzeug)) return welt
  const team = new Map(); for (const z of liste(welt.personal && welt.personal.zuteilungen)) { if (!team.has(z.engagementId)) team.set(z.engagementId, new Set()); team.get(z.engagementId).add(z.ressourceId) }
  return { ...welt, engagements: welt.engagements.map((e) => (!e.fahrzeug ? e : { ...e, fahrzeug: { ...e.fahrzeug, fahrer: [...(team.get(e.engagementId) || [])].map((personId) => ({ personId, fuehrerschein: schein(personId, e.segment.bis) })) } })) }
}
export const scheinVon = (stand, bis) => (id) => schein(id, bis)
export { istIsoTag, plusTage, tagVon }
