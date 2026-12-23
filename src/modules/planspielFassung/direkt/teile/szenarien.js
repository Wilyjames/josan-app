// K1 · « Ganze Ereignisse » (ausfuhr/f/x4.js) : les 16 événements rejoués par le moteur de l'app sur la vraie semaine, un calcul à la fois. Rien n'est écrit.
import { eingangVon } from '../kommt/rechnen.js'
import { szenenSpielen } from '../kommt/szenen.js'
// Tant que le plan est le même objet, les événements valent un quart d'heure : l'horloge seule ne refait pas 30 calculs par minute. `jetzt` reste l'heure du vrai calcul.
const GILT_MIN = 15
let gemerkt = null   // { stand, heute, wert }
export const teil = {
  name: 'szenarien', braucht: ['AS'], liefert: ['SZENARIEN'], tabellen: ['uhr'],
  async rechne(K, { signal = null } = {}) {
    const [SZ, { rechnen }, EIN] = await Promise.all([import('../../../planspiel1215/host/plan1222/simkern/szenarien.js'), import('../../../planspiel1215/host/plan1222/simkern/index.js'), eingangVon(K)])
    if (gemerkt && gemerkt.stand === EIN.stand && gemerkt.wert.heute === EIN.heute && EIN.jetzt >= gemerkt.wert.jetzt && EIN.jetzt < gemerkt.wert.jetzt + GILT_MIN) return { SZENARIEN: gemerkt.wert }
    const szenarien = await szenenSpielen(Object.entries(SZ.SZENARIEN), EIN, { spielen: SZ.szenarioRechnen, rechnen, signal })
    if (szenarien.every((x) => !x.gelesen)) throw new Error(szenarien[0].grund)
    gemerkt = { stand: EIN.stand, wert: { jetzt: EIN.jetzt, heute: EIN.heute, szenarien } }
    return { SZENARIEN: gemerkt.wert }
  },
}
