// Les 16 Szenarien de l'app, recalculés sur la semaine en cours (dans la maquette : calcul fait à la main ; aucun script ne le livrait).
// Environ 2 s en tout, un calcul du moteur à la fois (kommt/szenen.js) : l'écran respire entre deux, aussi au milieu d'une scène.
// Tant que le plan est le même objet, les scènes valent un quart d'heure : l'horloge seule ne refait pas 30 calculs par minute.
import { szeneRoh } from '../kommt/szenen.js'
import { kernMerk } from '../kern/merk.js'
const GILT_MIN = 15
/** Le moteur pour les scènes d'UN calcul : la semaine d'avant est lue une fois, et le même événement sur le même état n'est joué qu'une fois (la même Krankmeldung sert à deux scènes). */
export function rechnerGemerkt(E, rechnen, merk) {
  const da = new Map(), gleich = (e) => Object.keys(e).every((k) => k === 'heute' || k === 'jetzt' || e[k] === E[k])
  return (e, ereignisse = [], opt = {}) => {
    if (!gleich(e)) return rechnen(e, ereignisse, { ...opt, merk })
    const k = JSON.stringify([e.heute, e.jetzt ?? null, ereignisse, opt]); if (!da.has(k)) da.set(k, rechnen(e, ereignisse, { ...opt, merk })); return da.get(k)
  }
}
let gemerkt = null   // { stand, heute, ab, wert }
export const teil = {
  name: 'szenen', braucht: ['EIN'], liefert: ['SZERG'], tabellen: [],
  async rechne(K, { signal = null } = {}) {
    const E = K.EIN, g = gemerkt
    if (g && E.stand && g.stand === E.stand && g.heute === E.heute && E.jetzt >= g.ab && E.jetzt < g.ab + GILT_MIN) return { SZERG: g.wert }
    const [SZ, { rechnen, merkNeu }, da] = await Promise.all([import('../../../planspiel1215/host/plan1222/simkern/szenarien.js'), import('../../../planspiel1215/host/plan1222/simkern/index.js'), kernMerk(K)]), merk = da || merkNeu(), wert = {}, rechner = rechnerGemerkt(E, rechnen, merk), beispiele = (() => { try { return SZ.beispieleWaehlen(E, merk) } catch { return null } })(), spielen = (id, e, o) => SZ.szenarioRechnen(id, e, { ...o, beispiele })
    for (const [id, titel] of Object.entries(SZ.SZENARIEN)) wert[id] = { r: await szeneRoh(id, titel, E, { spielen, rechnen: rechner, signal }) }
    gemerkt = { stand: E.stand, heute: E.heute, ab: E.jetzt, wert }
    return { SZERG: wert }
  },
}
