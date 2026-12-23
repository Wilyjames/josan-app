// K1 · « Die nächste Stunde » (ausfuhr/f/x11.js) : ce qui devient rouge, et les Schichten de l'heure, du jour, des 7 jours, à l'heure du passage.
import { montagVon } from '../kontext.js'
import { kommtVon } from '../kommt/rechnen.js'
export const teil = {
  name: 'kommt', behaelt: true, braucht: ['EIN', 'HEUTEROT', 'OZ'], liefert: ['KOMMT'], tabellen: [],   // le plan et l'heure viennent d'EIN : ses tables sont dans `appstand` et `eingang`
  async rechne(K) {
    const [Z, LE] = await Promise.all([import('../../../v2/kern/zeit.js'), import('../../../planspiel1215/host/plan1222/simkern/lesen.js')])
    return { KOMMT: kommtVon(K.EIN, K.HEUTEROT, { OZ: K.OZ, Z, LE, montagVon, montag: K.montag }) }
  },
}
