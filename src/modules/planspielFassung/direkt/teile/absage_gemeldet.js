// K8, 23.12.2026 : « Kann nicht » au téléphone n'écrit QUE un message (state:msgs, « ✋ ABSAGE · chantier · jour : motif ») ; le plan ne bouge pas.
// Livre ABSAGEMSG = { meldungen: [{ id, personId, baustelle, tag, ts }] | null, ohneTag, grund }. LECTURE SEULE. Le motif et le nom écrits dans le message ne sortent JAMAIS d'ici.
// Le droit est celui de l'écran « Mitteilungen » : la vue « msgs » et le sujet du message (roles.js). Message effacé au téléphone → plus dans la liste.
// Lecture tombée → `meldungen: null` et sa raison ; jamais une liste vide à la place.
import { glocke } from '../schluessel.js'
const KEY = 'state:msgs', NICHT = 'nicht gelesen', ZU = 'für dein Profil nicht sichtbar', t = (v) => (v == null ? '' : String(v).trim())
const TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'], FORM = new RegExp(`^✋\\s*ABSAGE\\s*·\\s*(.+?)\\s*·\\s*(${TAGE.join('|')})(?:\\s+(\\d\\d)\\.(\\d\\d)\\.(\\d{4}|\\d\\d))?:`)
/**
 * « ✋ ABSAGE · Ort · Mittwoch 23.12.26: Motif » → { baustelle, tag } ; le motif n'est pas repris. tag null : le jour n'est pas lisible.
 * Un téléphone hors du fuseau de Berlin écrit le bon jour de semaine et la date d'à côté : le jour de semaine (celui du plan) décide, à un jour près.
 */
export function absageLesen(text) {
  const m = FORM.exec(t(text)); if (!m) return /^✋\s*ABSAGE\b/.test(t(text)) ? { baustelle: null, tag: null } : null
  const mitte = m[3] ? Date.UTC(Number(m[5].length === 2 ? '20' + m[5] : m[5]), m[4] - 1, m[3], 12) : NaN, d = [0, 1, -1].map((n) => new Date(mitte + n * 864e5)).find((x) => TAGE[x.getUTCDay()] === m[2])
  return { baustelle: m[1], tag: d ? d.toISOString().slice(0, 10) : null }
}
/** Pur. `themen` : les sujets que ce profil lit ; `ab` : le premier jour qui compte (JJJJ-MM-TT). */
export function absagenAus(msgs, { themen, ab, istAbsage, themaVon }) {
  const meldungen = []; let ohneTag = 0
  for (const m of msgs) {
    if (!istAbsage(m) || m.zurueckgezogen === true || !themen.includes(themaVon(m))) continue
    const a = absageLesen(m.text), alt = t(m.ts).slice(0, 10) < ab
    if (!a.tag || !t(m.maId)) { if (!alt) ohneTag++; continue }   // un vieux message illisible ne concerne plus aucune Schicht
    if (a.tag >= ab) meldungen.push({ id: t(m.id), personId: t(m.maId), baustelle: a.baustelle, tag: a.tag, ts: t(m.ts) || null })
  }
  return { meldungen, ohneTag, grund: null }
}
export const teil = {
  name: 'absage_gemeldet', braucht: [], liefert: ['ABSAGEMSG'], tabellen: glocke([KEY]), kopieSelbst: [KEY],
  async rechne(K) {
    const [{ sGetStand }, R, { istAbsageNachricht }] = await Promise.all([import('../../../../lib/storage.js'), import('../../../../lib/roles.js'), import('../../../notifications/absageZurueck1124.js')])
    const nein = (grund) => ({ ABSAGEMSG: { meldungen: null, ohneTag: 0, grund } }), themen = R.themenVon(K.profil)
    if (!(R.ansichtenVon(K.profil) || []).includes('msgs') || !themen.includes('allgemein')) return nein(ZU)
    let r; try { r = await sGetStand(KEY, null) } catch { return nein(NICHT) }
    if (r.gefallen || (r.wert != null && !Array.isArray(r.wert))) return nein(NICHT)
    // une nuit peut avoir commencé hier : le jour d'avant compte encore, la Schicht finie est écartée par le Fall
    const ab = new Date(Date.parse(K.heute + 'T12:00:00Z') - 864e5).toISOString().slice(0, 10)
    return { ABSAGEMSG: absagenAus(r.wert || [], { themen, ab, istAbsage: istAbsageNachricht, themaVon: R.msgTopic }) }
  },
}
