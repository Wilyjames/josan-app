// K1 · « Ganze Ereignisse » (ausfuhr/f/x4.js) : ce que la ville montre des 16 événements. Le calcul est fait une fois, dans le Teil `szenen` (SZERG).
import { szeneVon } from '../kommt/szene.js'
export const teil = {
  name: 'szenarien', braucht: ['EIN', 'SZERG'], liefert: ['SZENARIEN'], tabellen: [],
  async rechne(K) {
    const szenarien = Object.values(K.SZERG).map((x) => szeneVon(x.r))
    if (szenarien.every((x) => !x.gelesen)) throw new Error((szenarien[0] && szenarien[0].grund) || 'Nicht gelesen.')
    return { SZENARIEN: { jetzt: K.EIN.jetzt, heute: K.EIN.heute, szenarien } }
  },
}
