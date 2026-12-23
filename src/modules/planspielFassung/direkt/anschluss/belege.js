// C2-ANSCHLUSS-PLAN lot 4, 23.12.2026 : ce que les écrans Durchführung, Abwesenheiten et Anträge savent de plus, sur les cartes qui existent déjà. PUR.
//  Jamais : le motif d'un refus ou d'une absence, un montant, une adresse. Une note passe par `bueroText`.
import { bueroText } from '../../../../lib/planAuskunft1223.js'
import { IN_DER_APP, berlinAus, link, mehr, namen, txt, tt, isoTag, L, O } from './hilfe.js'

export const BELEGE_NAME = Object.freeze({ festgestellt: 'Durchführung', entschieden: 'Entscheidung', wirkung: 'Im Plan' })
export const BELEGE_QUELLE = Object.freeze({ durch: ['Festgestellte Durchführung', 'einsatzleitung'], abwesenheiten: ['Entscheidungen zu Abwesenheiten', 'antraege'], antraege: ['Entscheidungen zu Anträgen', 'antraege'] })
const wer = (x) => { const t = txt(x); return t && !/@/.test(t) ? t : '' }, am = (x) => { const b = berlinAus(x); return b ? ` am ${tt(b.tag)}, ${b.uhr} Uhr` : isoTag(x) ? ` am ${tt(x)}` : '' }

/** state:durchfuehrung : « tag_nom » → { schichten: { « b0:t2:p1 »: { st, akteur, ts, notiz } } }. */
function durchfuehrung(e, S, dazu) {
  const je = new Map()
  for (const [k, p] of Object.entries(O(e.durch))) for (const [sk, x] of Object.entries(O(O(p).schichten))) { const m = /^b(\d+):t(\d+)/.exec(sk), s = m && S.find((y) => k.startsWith(y.woche + '_') && y.bi === +m[1] && y.d === +m[2]); if (!s || !x) continue; if (!je.has(s)) je.set(s, []); je.get(s).push(x) }
  for (const [s, l] of je) {
    const ja = l.filter((x) => x.st === 'durchgefuehrt'), nein = l.filter((x) => x.st === 'nicht_durchgefuehrt'), neu = l.slice().sort((a, b) => txt(b.ts).localeCompare(txt(a.ts)))[0]; if (!ja.length && !nein.length) continue
    dazu(s.id, { k: 'festgestellt', text: `${[ja.length && `${ja.length} von ${Math.max(s.leute.size, l.length)} durchgeführt`, nein.length && `${nein.length} nicht durchgeführt, der Grund ${IN_DER_APP}`].filter(Boolean).join(', ')}. Festgestellt${wer(neu.akteur) ? ` von ${wer(neu.akteur)}` : ''}${am(neu.ts)}.`, ...(nein.length ? { ziel: link('durchfuehrung') } : {}) })
    const notiz = [...new Set(ja.map((x) => txt(x.notiz)).filter(Boolean))], gut = notiz.map((x) => bueroText(x)).filter(Boolean); for (const t of gut.slice(0, 3)) dazu(s.id, { k: 'festgestellt', text: `Notiz: ${t}` })
    const zu = notiz.length - gut.length; if (zu) dazu(s.id, { k: 'festgestellt', text: `${mehr(zu, 'Notiz', 'Notizen')}, ${IN_DER_APP}`, zu: 1, ziel: link('durchfuehrung') })
  }
}
/** Qui a décidé, et ce que la décision laisse dans le plan. Jamais le motif. */
function entscheidungen(e, S, dazu, wort) {
  const zu = /^(genehmigt|abgelehnt|umgesetzt)$/
  for (const a of L(e.abwesenheiten)) {
    if (!a || !txt(a.id) || !zu.test(a.status) || a.geloescht || a.deletedAt) continue
    const id = `abwesenheit:${txt(a.id)}`, ma = txt(a.maId || a.mitarbeiterId), von = isoTag(a.von), bis = isoTag(a.bis) || von
    dazu(id, { k: 'entschieden', text: `${a.status === 'abgelehnt' ? 'Abgelehnt' : 'Genehmigt'}${am(a.entschieden)}.` })
    if (a.status === 'abgelehnt' || !ma || !von) continue
    const im = S.filter((s) => s.leute.has(ma) && s.tag >= von && s.tag <= bis && s.tag >= e.heute); dazu(id, { k: 'wirkung', text: im.length ? `Noch in ${mehr(im.length, 'Schicht', 'Schichten')} eingeplant: ${namen(im.map((s) => `${s.name} am ${tt(s.tag)}`))}.` : 'In den gelesenen Wochen ist keine kommende Schicht betroffen.' })
  }
  for (const a of L(e.antraege)) if (a && txt(a.id) && zu.test(a.status) && !/lohn|vorschuss|abzug/i.test(txt(a.typ))) dazu(`antrag:${txt(a.id)}`, { k: 'entschieden', text: `${a.status === 'abgelehnt' ? 'Abgelehnt' : 'Genehmigt'}${txt(a.bearbeitetVon) ? ` von ${wort(txt(a.bearbeitetVon)) || wer(a.bearbeitetVon) || 'der Einsatzleitung'}` : ''}${am(a.entschiedenAm)}.` })
}
export function belegeDazu(e, S, dazu, wort, da) {
  if (da('durch')) durchfuehrung(e, S, dazu)
  entscheidungen({ ...e, abwesenheiten: da('abwesenheiten') ? e.abwesenheiten : [], antraege: da('antraege') ? e.antraege : [] }, S, dazu, wort)
}
