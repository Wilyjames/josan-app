// K1 · « Die nächste Stunde » (ausfuhr/f/x11.js) : ce qui devient rouge, et les Schichten de l'heure, du jour, des 7 jours, à l'heure du passage.
import { montagVon } from '../kontext.js'
import { eingangVon, kommtVon } from '../kommt/rechnen.js'
export const teil = {
  name: 'kommt', braucht: ['AS'], liefert: ['KOMMT'], tabellen: ['uhr'],   // le plan et ses parts viennent d'AS : ses tables sont dans le Teil `appstand`
  async rechne(K) {
    const [OZ, Z, EIN] = await Promise.all([import('../../../planspiel1215/host/plan1222/optimum/zwillingModell.js'), import('../../../v2/kern/zeit.js'), eingangVon(K)])
    return { KOMMT: kommtVon(EIN, { OZ, Z, montagVon, montag: K.montag }) }
  },
}
