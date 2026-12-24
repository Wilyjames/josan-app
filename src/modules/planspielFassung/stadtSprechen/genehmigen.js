// ============================================================
//  T2 lot 4 (ZWILLING-SMART-1, 24.12.2026) — « Was passiert, wenn ich den Urlaub von Ali genehmige? » : Wily dit LA phrase de la carte avant le geste.
//  Rien n'est recalculé ici : l'événement, le calcul et la phrase sont ceux de zwillingFolgen/ (ZWILLING-SMART-2), sur les dates de l'Antrag.
//  Plusieurs Anträge ouverts : Wily demande lequel. Aucun : il le dit, et ne prend jamais « bis Sonntag » à la place. Rien n'est écrit, rien n'est genehmigt.
// ============================================================
import { flach } from '../josan/frage.js'
import { NUR_GERECHNET } from '../josan/antwort.js'
import { loesungAn } from '../../../lib/assistent/wissen/fragen/loesung1224.js'

const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => (x == null ? '' : String(x)).trim(), T = (iso) => iso.split('-').reverse().join('.')
const OFFEN = ['eingereicht', 'in_pruefung'], WORT = { urlaub: 'Urlaubsantrag', krank: 'Krankmeldung' }, tag = (x) => txt(x).slice(0, 10)
const antwort = (kopf, dazu = [], mehr = {}) => ({ sprache: 'de', art: 'antwort', saetze: [{ text: kopf, kopf: true }, ...dazu], gesten: [], vorschlaege: [], ...mehr })
const zeit = (a) => (tag(a.bis || a.von) === tag(a.von) ? `am ${T(tag(a.von))}` : `vom ${T(tag(a.von))} bis ${T(tag(a.bis))}`)
const frage = (was, name, a) => `Was passiert, wenn ich ${was === 'krank' ? 'die Krankmeldung' : 'den Urlaub'} von ${name}${a ? ` vom ${T(tag(a.von))}` : ''} genehmige?`

/** L'état que l'app a déjà lu ; sans le Wochenplan, il se charge par le chemin de la maison (zwillingFolgen/rechnen.js#wocheHolen). */
const PORTEN = {
  async stand() { const [A, R] = await Promise.all([import('../../v2/anschluss/appStand.js'), import('../../zwillingFolgen/rechnen.js')]); await R.wocheHolen(() => { const x = A.appStand(); return !!(x && Array.isArray(x.weeks)) }); return A.appStand() },
  async folgen(was, antrag) {
    const [E, R, S] = await Promise.all([import('../../zwillingFolgen/ereignis.js'), import('../../zwillingFolgen/rechnen.js'), import('../../zwillingFolgen/sicht.js')])
    const q = E.ereignisseAus(was, { antrag }), e = q && await R.folgenRechnen(q.ereignisse); return e ? S.folgenSicht(e.r, { titelVon: e.titelVon, wer: q.wer }) : null
  },
}
/** @param q { art: 'genehmigen', was: 'urlaub'|'krank'|'abwesend', wer: les mots du nom (aplatis), von: « JJJJ-MM-TT » | null } */
export async function genehmigenAntwort(q0, porten = PORTEN) {
  let q = q0
  const st = await porten.stand().catch(() => null), nochmal = { vorschlaege: [{ text: 'Noch einmal lesen', frage: q.roh || '' }].filter((v) => v.frage) }
  if (!st || !Array.isArray(st.antraege)) return antwort('Die Anträge sind gerade nicht gelesen. Ich kann nicht sagen, was dann passiert.', [], nochmal)
  const worte = q.wer.split(' ').filter(Boolean)
  const da = st.antraege.filter((a) => a && !a.deletedAt && (q0.was === 'abwesend' ? ['urlaub', 'krank'].includes(txt(a.typ)) : txt(a.typ) === q0.was) && OFFEN.includes(txt(a.status)) && tag(a.von)), n = (a) => flach(txt(a.name)).split(' ')
  const alle = da.filter((a) => worte.every((w) => n(a).includes(w))), l = (q.von ? alle.filter((a) => tag(a.von) === q.von) : alle).sort((a, b) => (tag(a.von) < tag(b.von) ? -1 : 1))
  if (q.was === 'abwesend') q = { ...q, was: l.length ? txt(l[0].typ) : 'urlaub' }   // « die Abwesenheit » : la sorte se lit dans l'Antrag
  const art = WORT[q.was]
  if (!l.length) {
    const fiche = L(st.sd && st.sd.mitarbeiter).filter((p) => p && worte.every((w) => flach(txt(p.name)).split(' ').includes(w))), wer = fiche.length === 1 ? txt(fiche[0].name) : ''
    return antwort(`${wer ? `Für ${wer}` : 'Unter diesem Namen'} liegt ${q.was === 'krank' ? 'keine offene Krankmeldung' : 'kein offener Urlaubsantrag'} vor${q.von ? `, der am ${T(q.von)} beginnt` : ''}.`, [], wer ? { vorschlaege: [{ text: `Was passiert, wenn ${wer} ausfällt?`, frage: `Was passiert, wenn ${wer} ausfällt?` }] } : {})
  }
  const gemischt = new Set(l.map((a) => txt(a.typ))).size > 1
  if (l.length > 1) return antwort(`Da sind ${l.length} offene ${gemischt ? 'Anträge' : q.was === 'krank' ? 'Krankmeldungen' : 'Urlaubsanträge'}. Welchen meinst du?`.replace('Krankmeldungen. Welchen', 'Krankmeldungen. Welche'), [], { art: 'praezisierung', vorschlaege: l.slice(0, 8).map((a) => ({ text: `${txt(a.name)}, ${gemischt ? `${WORT[txt(a.typ)]} ` : ''}${zeit(a)}`, frage: frage(txt(a.typ), txt(a.name), a) })) })
  const a = l[0], s = await porten.folgen(q.was, a).catch(() => null)
  if (!s) return antwort(`Die Folgen für ${txt(a.name)}, ${zeit(a)}, sind gerade nicht gerechnet.`, [], nochmal)
  // josan:loesung_knopf_1224 : la suite se dit, et l'ordre de la Verwaltung (voll1224/personalAbwesenheit.js) garde ses contrôles, son droit et son propre « Ja »
  const tun = loesungAn() ? { text: 'Ja, genehmigen', frage: `Genehmige ${q.was === 'krank' ? 'die Krankmeldung' : 'den Urlaub'} von ${txt(a.name)} ${zeit(a)}` } : null
  // la phrase de la carte en deux morceaux, mêmes mots : le nombre en tête (l'écran en fait une tuile), la meilleure solution en phrase entière, jamais coupée en tuiles
  const zwei = s.zahl && s.was && s.loesung && s.satz === `${s.zahl} ${s.was}. ${s.loesung.satz}`
  return antwort(zwei ? `${s.zahl} ${s.was}.` : s.satz, [...(zwei ? [{ text: s.loesung.satz }] : []), { text: `Gerechnet für: ${art} von ${txt(a.name)}, ${zeit(a)}.` }, ...L(s.teile).map((t) => ({ text: `${t.label}: ${t.text}` })), ...L(s.nichtGelesen).length ? [{ text: `Nicht gelesen: ${s.nichtGelesen.join(', ')}. Es kann mehr sein.`, grenze: true }] : [], { text: NUR_GERECHNET, grenze: true }, ...(tun ? [{ text: 'Soll ich genehmigen?', block: 'loesung' }] : [])], tun ? { kurz: true, ohneWort: true, vorschlaege: [tun] } : {})
}
