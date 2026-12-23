// Les droits du profil sur toutes les sources du direct (C2-KONZEPT-RECHTE) : RECHTE = { profil, geprueft, sicht: { nom: mot }, saetze, … }. JSON simple.
// Un Teil qui veut savoir : braucht ['RECHTE'], puis zahl(K.RECHTE, ['ist_zeiten'], valeur) de ../rechte.js.
import { bedarf, sichtLesen, rechteSatz, LEITUNG } from '../rechte.js'

export const teil = {
  name: 'rechte', braucht: [], liefert: ['RECHTE'], tabellen: ['app_config', 'rechte_je_konto'],
  async rechne(K) {
    const { teile } = await (await import('../lauf.js')).alleTeile()
    const R = await sichtLesen(K.sb, K.profil, bedarf(teile))
    return { RECHTE: { ...R, leitung: LEITUNG.includes(K.profil), saetze: rechteSatz(R) } }
  },
}
