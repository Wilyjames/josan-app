// C2-UEBUNG 23.12.2026 : « Ich bin vor Ort » au téléphone (state:sonstige_antraege, checkins). La ville ne le lisait pas : à 08:05, deux personnes sur place, elle
// disait « Einsatz : kommt noch ». Livre CHECKIN = { da: [« <Woche>:<Kasten>:<Tag>:<maId> »] | null, grund }. LECTURE SEULE ; ni l'heure d'arrivée ni la ponctualité ne sortent d'ici.
// Le droit est celui de l'écran « Anträge », où le bureau voit déjà les Check-ins. Lecture tombée → `da: null` et sa raison, jamais une liste vide.
import { glocke } from '../schluessel.js'
const KEY = 'state:sonstige_antraege'
export const teil = {
  name: 'checkin', braucht: [], liefert: ['CHECKIN'], tabellen: glocke([KEY]), kopieSelbst: [KEY],
  async rechne(K) {
    const [{ sGetStand }, R] = await Promise.all([import('../../../../lib/storage.js'), import('../../../../lib/roles.js')]), nein = (grund) => ({ CHECKIN: { da: null, grund } })
    if (!(R.ansichtenVon(K.profil) || []).includes('antr')) return nein('für dein Profil nicht sichtbar')
    const r = await sGetStand(KEY, null).catch(() => ({ wert: null, gefallen: 'fehler' })); if (r.gefallen) return nein('nicht gelesen')
    const l = r.wert && r.wert.checkins; if (r.wert != null && l != null && !Array.isArray(l)) return nein('nicht gelesen')
    return { CHECKIN: { da: [...new Set((l || []).map((x) => x && x.zuweisungRef).filter((x) => typeof x === 'string'))].sort(), grund: null } }
  },
}
