// Les droits du profil sur toutes les sources du direct (C2-KONZEPT-RECHTE) : RECHTE = { profil, geprueft, sicht: { nom: mot }, saetze, … }. JSON simple.
// Un Teil qui veut savoir : braucht ['RECHTE'], puis zahl(K.RECHTE, ['ist_zeiten'], valeur) de ../rechte.js.
import { bedarf, sichtLesen, rechteSatz, LEITUNG } from '../rechte.js'

/** La réponse du serveur, une fois par passage : ce Teil et « quellen » (pour les cartes qui doivent distinguer « nicht freigegeben » de « nicht eingetragen »). */
export const sichtDesPasses = (K) => K.einmal('serverSicht', async () => {
  const { teile } = await (await import('../lauf.js')).alleTeile()
  return sichtLesen(K.sb, (K.wer ?? K.profil), bedarf(teile))
})
export const teil = {
  name: 'rechte', braucht: [], liefert: ['RECHTE'], tabellen: ['app_config', 'rechte_je_konto'],
  async rechne(K) {
    const S = await sichtDesPasses(K), R = { ...S, sicht: { ...S.sicht } }
    // « alles lesen » : der Verlauf kommt durch verlauf_seite, mit ihren Masken ; die Tabelle dahinter bleibt zu und sagt darüber nichts
    if (R.geprueft && (K.wer ?? K.profil) !== K.profil && R.sicht.event_log) R.sicht.event_log = 'offen'
    return { RECHTE: { ...R, leitung: LEITUNG.includes((K.wer ?? K.profil)), saetze: rechteSatz(R) } }
  },
}
