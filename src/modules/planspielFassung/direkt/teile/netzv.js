// NETZV : quelle fonction n'a ni titulaire ni remplaçant, jour par jour (script d'origine : f/p15.js).
import { leitungRpc } from '../nurLeitung.js'
export const teil = {
  name: 'netzv', braucht: ['Q'], liefert: ['NETZV'],
  tabellen: ['tagesbericht_fenster', 'tagesbericht_zuordnungen', 'tagesbericht_funktionen', 'profiles'],
  async rechne(K) {
    const wo = Object.entries(K.Q).find(([, v]) => v && typeof v === 'object' && Array.isArray(v.funktionen) && v.funktionen[0] && v.funktionen[0].ohne_vertretung)
    const { data, error } = await leitungRpc(K, 'netz_zwilling_verlauf', { p_tage: wo ? wo[1].tage : 30 })
    if (error || !data || !Array.isArray(data.funktionen)) throw new Error('netz_zwilling_verlauf: ' + ((error && error.message) || 'nicht gelesen'))
    return { NETZV: { k: wo ? wo[0] : null, v: data } }
  },
}
