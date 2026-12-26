// D1, die Häuser der Stadt, KENN (Kennung der App → ihre Plätze) und DINGE (Ding → Objekte der App). Die Form steht in form/haeuser.js; hier wird nur eingesammelt.
// ANSCHLUSS (vor Ort, Sicherungspläne, Ziele, Aufgaben …) darf fehlen: die Häuser stehen dann ohne diese Zeilen, und die Seite nennt sie als offen.
// PLUS (teile/raeumePlus.js) hängt weitere Räume an drei Häuser ; ohne ihn bleiben sie, wie sie sind.
// SAKRA und BSALT dürfen fehlen: dann sagen Sakra und Unterkunft „Nicht gelesen.“, und eine ruhende Baustelle zeigt keine frühere Woche.
import { bauMit } from '../teile/glocke.js'
export const teil = {
  name: 'haeuser', braucht: ['BAU', 'EINZEL', 'STAMM'], gern: ['GLOCKE', 'SAKRA', 'BSALT', 'LEIT', 'ANSCHLUSS', 'PLUS', 'ABSAGEMSG', 'CHECKIN'], liefert: ['D1', 'KENN', 'DINGE'], tabellen: [],
  async rechne(K) {
    const [{ haeuserForm }, { verdecktLesen }, { seitherGebaut, seitherOrt }, { schirmName }, { menueVon }] = await Promise.all([import('../form/haeuser.js'), import('../rechteHaus.js'), import('../seitherGebaut.js'), import('../gesten/tabelle.js'), import('../gesten/menue.js')]), da = (n) => (K.werte.has(n) ? K.werte.get(n) : null)
    const menue = menueVon(K.wer ?? K.profil), seitherWo = (id) => { const o = seitherOrt(id); return o && { pfad: '/' + o.view, name: schirmName(o.view), offen: menue.has(o.view) } }
    return haeuserForm({ seither: seitherGebaut, seitherWo, BAU: bauMit(K), EINZEL: K.EINZEL, STAMM: K.STAMM, SAKRA: da('SAKRA'), sakraFehlt: K.gehalten && K.gehalten.get('SAKRA'), sakraSeit: K.gehalten && K.gehalten.has('SAKRA') ? K.zeiten.get('SAKRA') : null, BSALT: da('BSALT'), LEIT: da('LEIT'), ANSCHLUSS: da('ANSCHLUSS'), PLUS: da('PLUS'), heute: K.heute, uhr: K.uhr, absagen: (da('ABSAGEMSG') || {}).meldungen || null, checkin: (da('CHECKIN') || {}).da || null, verdeckt: await verdecktLesen(K.wer ?? K.profil) })
  },
}
