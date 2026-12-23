// K1 · « Ganze Ereignisse » (ausfuhr/f/x4.js) : ce que la ville montre des 16 événements. Le calcul est fait une fois, dans le Teil `szenen` (SZERG).
import { montagVon } from '../kontext.js'
import { adresse } from '../kommt/rechnen.js'
import { szeneVon } from '../kommt/szene.js'
export const teil = {
  name: 'szenarien', behaelt: true, braucht: ['EIN', 'SZERG'], liefert: ['SZENARIEN'], tabellen: [],
  async rechne(K) {
    const Z = await import('../../../v2/kern/zeit.js'), wo = ({ schicht, ...y }) => ({ ...y, objekt: schicht ? adresse(schicht, { Z, montagVon, montag: K.montag }) : null })
    const szenarien = Object.values(K.SZERG).map((x) => szeneVon(x.r)).map((x) => ({ ...x, schritte: x.schritte.map(wo) }))
    if (szenarien.every((x) => !x.gelesen)) throw new Error((szenarien[0] && szenarien[0].grund) || 'Nicht gelesen.')
    // des scènes gardées pendant qu'on refait les nouvelles (lauf.js#danach) disent l'heure de LEUR calcul (EIN.jetzt compte en minutes)
    const am = K.zeiten && K.zeiten.get('SZERG'), alter = am == null ? 0 : Math.max(0, Math.round((K.jetzt - am) / 60000))
    return { SZENARIEN: { jetzt: K.EIN.jetzt - alter, heute: K.EIN.heute, szenarien } }
  },
}
