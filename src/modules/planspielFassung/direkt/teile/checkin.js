// C2-UEBUNG 23.12.2026 : « vor Ort » au téléphone. La ville ne le lisait pas : à 08:05, deux personnes sur place, elle disait « Einsatz : kommt noch ».
// Deux gestes, deux magasins, comme au téléphone (maHeute/tagesStand.js) : « Ich bin vor Ort » de Heute (state:sonstige_antraege, checkins) et « Vor Ort » du Plan ou du Sakra (state:anwesen).
// Livre CHECKIN = { da: [« <Woche>:<Kasten>:<Tag>:<maId> »] | null, grund }. LECTURE SEULE ; ni l'heure d'arrivée ni la ponctualité ne sortent d'ici.
// Le droit est celui des écrans « Anträge » et « Durchführung » ; un seul des deux ferait un compte trop petit. Lecture tombée → `da: null` et sa raison, jamais une liste vide.
import { glocke } from '../schluessel.js'
const KEY = 'state:sonstige_antraege', ANW = 'state:anwesen', STAMM = 'app:stammdaten', DA = new Set(['vorort', 'feierabend', 'anwesend'])
/** Pur. state:anwesen → les mêmes kennungen. Un nom que deux personnes portent, ou que personne ne porte, ne compte pour personne. */
export function daAusAnwesen(anwesen, leute, gleich) {
  return Object.entries(anwesen || {}).map(([k, z]) => {
    const m = /^(.+)_(\d+)_(\d+)_\d+$/.exec(k); if (!m || !z || typeof z !== 'object' || !DA.has(z.st)) return null
    const id = z.maId || (() => { const l = leute.filter((x) => x && x.id && gleich(x.name, z.name)); return l.length === 1 ? l[0].id : null })()
    return id ? `${m[1]}:${m[2]}:${m[3]}:${id}` : null
  }).filter(Boolean)
}
export const teil = {
  name: 'checkin', braucht: [], liefert: ['CHECKIN'], tabellen: glocke([KEY, ANW]), kopieSelbst: [KEY, ANW],
  async rechne(K) {
    const [{ sGetStand }, R, { gleicherName }] = await Promise.all([import('../../../../lib/storage.js'), import('../../../../lib/roles.js'), import('../../../../lib/format.js')]), nein = (grund) => ({ CHECKIN: { da: null, grund } })
    const sicht = R.ansichtenVon(K.profil) || []; if (!sicht.includes('antr') || !sicht.includes('durchfuehrung')) return nein('für dein Profil nicht sichtbar')
    const [r, a, s] = await Promise.all([KEY, ANW, STAMM].map((k) => sGetStand(k, null).catch(() => ({ wert: null, gefallen: 'fehler' })))); if (r.gefallen || a.gefallen || s.gefallen) return nein('nicht gelesen')
    const l = r.wert && r.wert.checkins; if (r.wert != null && l != null && !Array.isArray(l)) return nein('nicht gelesen')
    const refs = (l || []).map((x) => x && x.zuweisungRef).filter((x) => typeof x === 'string')
    return { CHECKIN: { da: [...new Set([...refs, ...daAusAnwesen(a.wert, (s.wert && s.wert.mitarbeiter) || [], gleicherName)])].sort(), grund: null } }
  },
}
