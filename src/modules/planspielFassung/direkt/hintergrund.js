// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT : un calcul long dans un Worker (C2-PLAN-BILD, 23.12.2026). Pas de Worker (essai, vieux navigateur), un état qui ne se copie pas,
//  un Worker en panne : null, et l'appelant calcule dans la page, comme avant. Jamais un trou, jamais une valeur à moitié.
//  Un Worker par calcul : il emporte sa mémoire en partant (la page reste ouverte des heures) ; un passage abandonné l'arrête aussitôt.
// ============================================================
import { readFromKarte } from '../../../lib/schalterKarte.js'
import { werDaPaket } from '../../../lib/verfuegbarkeit/wirksam1226.js'
import { v2Werkzeuge } from '../../v2/anschluss/werkzeugTor.js'

export const WORKER_MAX_MS = 45000   // au-delà : la page calcule elle-même, dans le délai du Teil (lauf.js#TEIL_MAX_MS) ou au passage suivant
let fabrik = () => new Worker(new URL('./szenen.worker.js', import.meta.url), { type: 'module' })
/** Pour les essais : la fabrique du Worker ; null = pas de Worker. */
export function _workerFabrik(f) { const alt = fabrik; fabrik = f; return () => { fabrik = alt } }

/** Une scène que le Worker n'a pas pu jouer (szenen.js#szeneRoh) : la page les refait toutes, elle sait peut-être ce qui lui manquait. */
const ausgefallen = (wert) => Object.values(wert).some((x) => x && x.r && String(x.r.grund || '').startsWith('Nicht gerechnet:'))

/** Les scènes de cet état → leur valeur, ou null (à calculer dans la page). Un passage abandonné : l'erreur du signal. */
export function szenenImHintergrund(EIN, { signal = null, maxMs = WORKER_MAX_MS } = {}) {
  let w = null, uhr = null, ab = null
  const p = new Promise((ja, nein) => {
    try {
      if (signal && signal.aborted) throw null
      if (!fabrik) return ja(null)
      w = fabrik(); w.onmessage = (e) => { const d = e.data || {}; if (d.nr === 1) ja(d.fehler || !d.wert || ausgefallen(d.wert) ? null : d.wert) }; w.onerror = () => ja(null); w.onmessageerror = () => ja(null)
      if (signal) signal.addEventListener('abort', ab = () => nein(signal.reason || new Error('abgebrochen')), { once: true })
      uhr = setTimeout(() => ja(null), maxMs)
      w.postMessage({ nr: 1, EIN, karte: { ...readFromKarte() }, ...(werDaPaket() ? { werDa: werDaPaket() } : {}), werkzeuge: Object.keys(v2Werkzeuge()) })
    } catch { if (signal && signal.aborted) nein(signal.reason || new Error('abgebrochen')); else ja(null) }
  })
  return p.finally(() => { clearTimeout(uhr); if (ab) signal.removeEventListener('abort', ab); if (w) try { w.terminate() } catch { /* déjà parti */ } })
}
