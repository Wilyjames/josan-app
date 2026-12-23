// Les 16 Szenarien de l'app, recalculés sur la semaine en cours (dans la maquette : calcul fait à la main ; aucun script ne le livrait).
// Le plus long calcul du passage : il se fait dans un Worker (../hintergrund.js), l'écran et les autres Teile continuent. Sans Worker : ici même, un calcul du
// moteur à la fois (kommt/szenen.js), l'écran respire entre deux.
// Tant que le plan est le même objet, les scènes valent un quart d'heure : l'horloge seule ne refait pas 30 calculs par minute.
import { szenenRechnen } from '../kommt/szenenRechnen.js'
import { szenenImHintergrund } from '../hintergrund.js'
import { kernMerk } from '../kern/merk.js'
const GILT_MIN = 15
let gemerkt = null   // { stand, heute, ab, wert }
export const teil = {
  name: 'szenen', daneben: true, braucht: ['EIN'], liefert: ['SZERG'], tabellen: [],
  async rechne(K, { signal = null } = {}) {
    const E = K.EIN, g = gemerkt
    if (g && E.stand && g.stand === E.stand && g.heute === E.heute && E.jetzt >= g.ab && E.jetzt < g.ab + GILT_MIN) return { SZERG: g.wert }
    let wert = await szenenImHintergrund(E, { signal })
    if (!wert) {
      const [SZ, { rechnen, merkNeu }, da] = await Promise.all([import('../../../planspiel1215/host/plan1222/simkern/szenarien.js'), import('../../../planspiel1215/host/plan1222/simkern/index.js'), kernMerk(K)])
      wert = await szenenRechnen(E, { SZ, rechnen, merk: da || merkNeu(), signal })
    }
    gemerkt = { stand: E.stand, heute: E.heute, ab: E.jetzt, wert }
    return { SZERG: wert }
  },
}
