// K1 · « Die nächste Stunde » (ausfuhr/f/x11.js) : ce qui devient rouge, et les Schichten de l'heure, du jour, des 7 jours, à l'heure du passage.
import { montagVon } from '../kontext.js'
import { kommtVon } from '../kommt/rechnen.js'
export const teil = {
  name: 'kommt', braucht: ['EIN', 'HEUTEROT', 'OZ'], liefert: ['KOMMT'], tabellen: [],   // le plan et l'heure viennent d'EIN : ses tables sont dans `appstand` et `eingang`
  async rechne(K) { return { KOMMT: kommtVon(K.EIN, K.HEUTEROT, { OZ: K.OZ, Z: await import('../../../v2/kern/zeit.js'), montagVon, montag: K.montag }) } },
}
