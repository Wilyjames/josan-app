// D1, die Häuser der Stadt, KENN (Kennung der App → ihre Plätze) und DINGE (Ding → Objekte der App). Die Form steht in form/haeuser.js; hier wird nur eingesammelt.
// SAKRA und BSALT dürfen fehlen: dann sagen Sakra und Unterkunft „Nicht gelesen.“, und eine ruhende Baustelle zeigt keine frühere Woche.
import { bauMit } from '../teile/glocke.js'
import { berlin } from '../kontext.js'
export const teil = {
  name: 'haeuser', braucht: ['BAU', 'EINZEL', 'STAMM'], gern: ['GLOCKE', 'SAKRA', 'BSALT', 'LEIT'], liefert: ['D1', 'KENN', 'DINGE'], tabellen: [],
  async rechne(K) {
    const [{ haeuserForm }, { verdecktLesen }] = await Promise.all([import('../form/haeuser.js'), import('../rechteHaus.js')]), da = (n) => (K.werte.has(n) ? K.werte.get(n) : null)
    // Sakra und Unterkunft: nur die Kopie des Geräts gelesen, dann bleibt der letzte gute Stand von heute, mit seiner Uhr. Ein Verbot hält nichts.
    const l = !K.werte.has('SAKRA') && K.letzte.get('SAKRA'), alt = l && l.kopie && typeof l.gelesen === 'number' && berlin(l.gelesen).tag === K.heute ? l : null
    return haeuserForm({ BAU: bauMit(K), EINZEL: K.EINZEL, STAMM: K.STAMM, SAKRA: alt ? alt.wert : da('SAKRA'), sakraSeit: alt ? alt.gelesen : null, BSALT: da('BSALT'), LEIT: da('LEIT'), heute: K.heute, verdeckt: await verdecktLesen(K.profil) })
  },
}
