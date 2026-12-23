// Die 16 Szenarien der App auf der laufenden Woche: nur Rechnung, ein Aufruf des Rechenkerns nach dem anderen (szenen.js). Dieselbe Datei für die Seite und für
// den Worker (../szenen.worker.js): ein Code, ein Ergebnis.
import { szeneRoh } from './szenen.js'

/** Le moteur pour les scènes d'UN calcul : la semaine d'avant est lue une fois, et le même événement sur le même état n'est joué qu'une fois (la même Krankmeldung sert à deux scènes). */
export function rechnerGemerkt(E, rechnen, merk) {
  const da = new Map(), gleich = (e) => Object.keys(e).every((k) => k === 'heute' || k === 'jetzt' || e[k] === E[k])
  return (e, ereignisse = [], opt = {}) => {
    if (!gleich(e)) return rechnen(e, ereignisse, { ...opt, merk })
    const k = JSON.stringify([e.heute, e.jetzt ?? null, ereignisse, opt]); if (!da.has(k)) da.set(k, rechnen(e, ereignisse, { ...opt, merk })); return da.get(k)
  }
}
/** → { <Szenario>: { r } } ; `SZ` = simkern/szenarien.js, `rechnen` = simkern/index.js, `merk` = la mémoire du moteur pour ce calcul. */
export async function szenenRechnen(E, { SZ, rechnen, merk, signal = null }) {
  const wert = {}, rechner = rechnerGemerkt(E, rechnen, merk), beispiele = (() => { try { return SZ.beispieleWaehlen(E, merk) } catch { return null } })(), spielen = (id, e, o) => SZ.szenarioRechnen(id, e, { ...o, beispiele })
  for (const [id, titel] of Object.entries(SZ.SZENARIEN)) wert[id] = { r: await szeneRoh(id, titel, E, { spielen, rechnen: rechner, signal }) }
  return wert
}
