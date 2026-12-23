// D1, die Häuser der Stadt, KENN (Kennung der App → ihre Plätze) und DINGE (Ding → Objekte der App). Die Form steht in form/haeuser.js; hier wird nur eingesammelt.
// SAKRA und BSALT dürfen fehlen: dann sagen Sakra und Unterkunft „Nicht gelesen.“, und eine ruhende Baustelle zeigt keine frühere Woche.
export const teil = {
  name: 'haeuser', braucht: ['BAU', 'EINZEL', 'STAMM'], gern: ['SAKRA', 'BSALT', 'LEIT'], liefert: ['D1', 'KENN', 'DINGE'], tabellen: [],
  async rechne(K) {
    const [{ haeuserForm }, { verdeckteWorte }] = await Promise.all([import('../form/haeuser.js'), import('../keinRecht.js')]), da = (n) => (K.werte.has(n) ? K.werte.get(n) : null)
    return haeuserForm({ BAU: K.BAU, EINZEL: K.EINZEL, STAMM: K.STAMM, SAKRA: da('SAKRA'), BSALT: da('BSALT'), LEIT: da('LEIT'), verdeckt: verdeckteWorte(K.profil), heute: K.heute })
  },
}
