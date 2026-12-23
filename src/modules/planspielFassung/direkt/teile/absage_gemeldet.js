// K8, 23.12.2026 : « Kann nicht » au téléphone n'écrit QUE un message (state:msgs, « ✋ ABSAGE · chantier · jour : motif ») ; le plan ne bouge pas.
// Livre ABSAGEMSG = { meldungen: [{ id, personId, baustelle, tag, ts }] | null, ohneTag, grund, zusagenOffen }. LECTURE SEULE. Le motif et le nom écrits dans le message ne sortent JAMAIS d'ici.
// Le droit est celui de l'écran « Mitteilungen » : la vue « msgs » et le sujet du message (roles.js). Message effacé au téléphone → plus dans la liste.
// Lecture tombée → `meldungen: null` et sa raison ; jamais une liste vide à la place.
// Se raviser (K8, COORD4) : la seule trace sûre est une Bestätigung de CETTE Schicht (state:conf2) dont l'heure suit celle du message ; l'app y met l'heure de la décision
// et ne réécrit jamais une Schicht déjà confirmée. Une réponse libre dans le fil, « gelesen » ou la cloche rangée ne disent pas que la personne vient.
import { glocke } from '../schluessel.js'
import { montagVon } from '../kontext.js'
import { wochenTag } from '../faelle/regeln.js'
import { DOCH_KOPF } from '../../../maHeute/tagesStand.js'
const KEY = 'state:msgs', CONF2 = 'state:conf2', glatt = (v) => t(v).replace(/\s+/g, ' '), NICHT = 'nicht gelesen', ZU = 'für dein Profil nicht sichtbar', t = (v) => (v == null ? '' : String(v).trim())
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
/** Pur (C2-UEBUNG). Les messages (bruts) sans les Absagen que la même personne a retirées APRÈS par « Ich kann doch kommen » : même Baustelle, même jour, comme au téléphone (tagesStand.js#absageOffen). */
export function ohneDochKommen(msgs) {
  const doch = msgs.filter((m) => m && m.from === 'ma' && t(m.text).startsWith(DOCH_KOPF)).map((m) => ({ von: t(m.maId), um: Date.parse(t(m.ts)), a: absageLesen('✋ ABSAGE · ' + t(m.text).slice(DOCH_KOPF.length)) }))
  return !doch.length ? msgs : msgs.filter((m) => {
    const a = absageLesen(m && m.text), um = Date.parse(t(m && m.ts)); if (!a || !a.tag || !t(m.maId) || !Number.isFinite(um)) return true
    return !doch.some((d) => d.von === t(m.maId) && d.um >= um && d.a && d.a.tag === a.tag && glatt(d.a.baustelle) === glatt(a.baustelle))
  })
}
/** Pur. Les messages (bruts) sans ceux que leur auteur a contredits en confirmant la même Schicht APRÈS. `eintrag` : le lecteur de l'app (lib/wochenEintrag.js). */
export function ohneZugesagte(msgs, conf2, eintrag) {
  return msgs.filter((m) => {
    const a = absageLesen(m && m.text), um = Date.parse(t(m && m.ts)); if (!a || !a.tag || !Number.isFinite(um)) return true
    const e = eintrag(conf2, wochenTag(montagVon(a.tag)), t(m.name), t(m.maId)); if (!e || !e.schichten || (t(e.maId) && t(e.maId) !== t(m.maId))) return true
    return !Object.values(e.schichten).some((s) => s && s.st === 'bestaetigt' && Date.parse(t(s.ts)) > um && s.snap && s.snap.d === a.tag && glatt(s.snap.b) === glatt(a.baustelle))
  })
}
export const teil = {
  name: 'absage_gemeldet', braucht: [], liefert: ['ABSAGEMSG'], tabellen: glocke([KEY, CONF2]), kopieSelbst: [KEY, CONF2],
  async rechne(K) {
    const [{ sGetStand }, R, { istAbsageNachricht }, { wochenEintrag }] = await Promise.all([import('../../../../lib/storage.js'), import('../../../../lib/roles.js'), import('../../../notifications/absageZurueck1124.js'), import('../../../../lib/wochenEintrag.js')])
    const nein = (grund) => ({ ABSAGEMSG: { meldungen: null, ohneTag: 0, grund, zusagenOffen: false } }), themen = R.themenVon(K.profil)
    if (!(R.ansichtenVon(K.profil) || []).includes('msgs') || !themen.includes('allgemein')) return nein(ZU)
    const lies = (k) => sGetStand(k, null).catch(() => ({ wert: null, gefallen: 'fehler' })), [r, c] = await Promise.all([lies(KEY), lies(CONF2)]), zusagenOffen = !!c.gefallen
    if (r.gefallen || (r.wert != null && !Array.isArray(r.wert))) return nein(NICHT)
    // une nuit peut avoir commencé hier : le jour d'avant compte encore, la Schicht finie est écartée par le Fall
    const ab = new Date(Date.parse(K.heute + 'T12:00:00Z') - 864e5).toISOString().slice(0, 10)
    const alle = ohneDochKommen(r.wert || []).filter(istAbsageNachricht), gilt = zusagenOffen ? alle : ohneZugesagte(alle, c.wert || {}, wochenEintrag)
    return { ABSAGEMSG: { ...absagenAus(gilt, { themen, ab, istAbsage: istAbsageNachricht, themaVon: R.msgTopic }), zusagenOffen: zusagenOffen && alle.length > 0 } }
  },
}
