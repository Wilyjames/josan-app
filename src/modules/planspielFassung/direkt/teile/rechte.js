// Les droits du profil sur toutes les sources du direct (C2-KONZEPT-RECHTE) : RECHTE = { profil, geprueft, sicht: { nom: mot }, saetze, … }. JSON simple.
// Un Teil qui veut savoir : braucht ['RECHTE'], puis zahl(K.RECHTE, ['ist_zeiten'], valeur) de ../rechte.js.
import { bedarf, sichtLesen, rechteSatz, LEITUNG } from '../rechte.js'

export const teil = {
  name: 'rechte', braucht: [], liefert: ['RECHTE'], tabellen: ['app_config', 'rechte_je_konto'],
  async rechne(K) {
    const { teile } = await (await import('../lauf.js')).alleTeile()
    const R = await sichtLesen(K.sb, (K.wer ?? K.profil), bedarf(teile))
    // « alles lesen » : der Verlauf kommt durch verlauf_seite, mit ihren Masken ; die Tabelle dahinter bleibt zu und sagt darüber nichts
    if (R.geprueft && (K.wer ?? K.profil) !== K.profil && R.sicht.event_log) R.sicht.event_log = 'offen'
    return { RECHTE: { ...R, leitung: LEITUNG.includes((K.wer ?? K.profil)), saetze: rechteSatz(R) } }
  },
}
