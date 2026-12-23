// Z_profil : avec quel cas chaque profil commence (la page le lit dans ZUSATZ.profil.liste). La règle est dans profile/ersterFall.js.
// `ich` : qui est connecté et quelles vues il peut ouvrir (ich.js). Un profil inconnu est une erreur, jamais la ville de la direction.
import { ichVon } from '../ich.js'
import { ersteFaelle } from '../profile/ersterFall.js'
export const teil = {
  name: 'bauer-profil', braucht: ['FAELLE'], liefert: ['Z_profil'], tabellen: [],
  async rechne(K) {
    const F = Array.isArray(K.FAELLE) ? K.FAELLE : K.FAELLE && K.FAELLE.faelle
    if (!Array.isArray(F)) throw new Error('FAELLE: keine Liste')
    return { Z_profil: { liste: ersteFaelle(F, K.heute), ich: ichVon(K.wer ?? K.profil) } }
  },
}
