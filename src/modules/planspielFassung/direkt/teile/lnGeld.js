// K2 · LN et argent en direct : LNGELD = la semaine de K.montag, Schicht par Schicht, telle que la disent l'écran LN et l'écran Rechnung.
// Lectures : les dépôts mêmes de ces écrans. Les montants du registre servent au rapprochement et ne sortent pas d'ici.
import { magasin } from '../schluessel.js'
import { lnGeldWoche, rechnungenZaehlen } from '../lnGeldRechnen.js'
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null)

const SCHLUESSEL = ['app:stammdaten', 'state:finanzen', 'state:rechnreg', 'state:rechnungzuordnung']
export const teil = {
  name: 'lnGeld', braucht: ['Q'], liefert: ['LNGELD'],
  tabellen: [...magasin([...SCHLUESSEL, 'state:dokumente']), 'ln_kv_nachweise', 'rechnung_kv_eintraege', 'dokumentregister', 'plan_wochen', 'schichten', 'schicht_zeilen', 'schicht_bestaetigungen', 'uhr'],
  schluessel: SCHLUESSEL, kopieSelbst: ['app:stammdaten', 'state:finanzen', 'state:rechnreg', 'state:rechnungzuordnung'],
  async rechne(K) {
    const [{ sGet }, { leseFehlerFuer }, { queryClient }, { dokumenteListeAbfrage }, { dayDate, isoDay }] = await Promise.all([import('../../../../lib/storage.js'), import('../../../../lib/leseFehler.js'), import('../../../../data/queryClient.js'), import('../../../../lib/dokument/listenLeser.js'), import('../../../../lib/dates.js')])
    const kv = async (k) => { try { const w = await sGet(k, null); return leseFehlerFuer(k) ? null : w } catch { return null } }
    const L = K.Q && K.Q.leitstand, wochen = L && Array.isArray(L.weeks) ? L.weeks : null
    if (!wochen) throw new Error('Wochenplan nicht gelesen')
    const woche = wochen.find((w) => w && w.monday && isoDay(dayDate(w.monday, 0)) === K.montag)
    if (!woche) return { LNGELD: { montag: K.montag, ohneWoche: true, schichten: [], nachgewiesen: null, berechnet: null, rechnungen: null, nichtGelesen: [] } }
    const [stamm, dokumente, rechnreg, zuordnung, fin] = await Promise.all([kv('app:stammdaten'), queryClient.fetchQuery(dokumenteListeAbfrage()).catch(() => null), kv('state:rechnreg'), kv('state:rechnungzuordnung'), kv('state:finanzen')])
    const q = { lnState: obj(L.lnState), stamm: obj(stamm), dokumente: Array.isArray(dokumente) ? dokumente : null, rechnreg: obj(rechnreg), zuordnung: obj(zuordnung), fin: obj(fin), heute: K.heute, uhr: K.uhr }
    return { LNGELD: { ...lnGeldWoche(woche, q), rechnungen: rechnungenZaehlen(q.rechnreg, q.zuordnung, K.heute) } }
  },
}
