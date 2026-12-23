// Les 16 Szenarien de l'app, recalculés sur la semaine en cours (dans la maquette : calcul fait à la main ; aucun script ne le livrait).
// Environ 2 s en tout, un calcul du moteur à la fois (kommt/szenen.js) : l'écran respire entre deux, aussi au milieu d'une scène.
// Tant que le plan est le même objet, les scènes valent un quart d'heure : l'horloge seule ne refait pas 30 calculs par minute.
import { szeneRoh } from '../kommt/szenen.js'
const GILT_MIN = 15
let gemerkt = null   // { stand, heute, ab, wert }
export const teil = {
  name: 'szenen', braucht: ['EIN'], liefert: ['SZERG'], tabellen: [],
  async rechne(K, { signal = null } = {}) {
    const E = K.EIN, g = gemerkt
    if (g && E.stand && g.stand === E.stand && g.heute === E.heute && E.jetzt >= g.ab && E.jetzt < g.ab + GILT_MIN) return { SZERG: g.wert }
    const [SZ, { rechnen }] = await Promise.all([import('../../../planspiel1215/host/plan1222/simkern/szenarien.js'), import('../../../planspiel1215/host/plan1222/simkern/index.js')]), wert = {}
    for (const [id, titel] of Object.entries(SZ.SZENARIEN)) wert[id] = { r: await szeneRoh(id, titel, E, { spielen: SZ.szenarioRechnen, rechnen, signal }) }
    gemerkt = { stand: E.stand, heute: E.heute, ab: E.jetzt, wert }
    return { SZERG: wert }
  },
}
