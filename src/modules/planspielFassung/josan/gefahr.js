// ============================================================
//  JOSAN UND ZWILLING, EIN KOPF · STUNDEN IN GEFAHR, AB JETZT, UND DIE REIHENFOLGE (S1-FRAGEN, 23.12.2026). PUR.
//  LE calcul de la ville (seite/klar.js#gefahr, tuile « In Gefahr »), ligne pour ligne : les Schichten rouges du Wochenplan ET celles qu'un cas coûte, chacune une fois,
//  seulement si elle finit après maintenant, avec les heures de TOUTE l'équipe (un manque, et l'équipe ne peut pas travailler).
//  Mesuré avant : Josan lisait la phrase de la maison « Wochenplan » (135), sans les cas (157,5). __tests__/gefahr.test.js joue le code de la page servie sur le même monde : même liste, même somme.
// ============================================================
import { berlinMinuten, berlinTeile } from '../../v2/kern/zeit.js'
import { eineLage } from '../leitstand/instrumente1226.js'
import { arbzgArbeitsMinuten } from '../../../lib/pauseRegel.js'

const L = (x) => (Array.isArray(x) ? x : [])
const plusTage = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10)
const RX = /^(?:\d+ Schicht(?:en, zuerst)?: )?(.+?), (?:Mo|Di|Mi|Do|Fr|Sa|So) (\d\d)\.(\d\d)\.(\d{4}), (\d\d:\d\d)–(\d\d:\d\d) Uhr/
const zeitraum = (tag, a, b) => { const von = berlinMinuten(tag, a); let bis = berlinMinuten(tag, b); if (bis <= von) bis = berlinMinuten(plusTage(tag, 1), b); return { tag, von, bis } }
/** Les sortes de cas qui coûtent une Schicht (klar.js#EINSATZ), avec leur cause. */
const GRUND = { niemand: 'niemand eingeteilt', abwesend: 'eine eingeteilte Person ist abwesend', 'absage-gemeldet': 'Absage gemeldet', abgesagt: 'abgelehnt, Ersatz fehlt', fahrzeug: 'Fahrzeug oder Fahrer fehlt', tuev: 'Auto ohne TÜV', pflicht: 'ein gültiger Nachweis fehlt', posten: 'eine Stelle ist nicht besetzt' }
const sorte = (id) => (/^(niemand|posten|abwesend|absage-gemeldet|abgesagt|fahrzeug-bedarf|fahrzeug|tuev|pflicht|zusage|material|unterkunft|antrag|nachweis|schaden|ln-fehlt|ln-pruefen|feierabend|planaenderung|tankbeleg|tankanfrage|rechnung|aufgabe|stunden|dokument|traeger|lohn)\b/.exec(String(id || '')) || ['', ''])[1]
const WOCHE = ['zusage', 'antrag', 'fahrzeug-bedarf', 'unterkunft', 'material'], BUERO = ['ln-pruefen', 'ln-fehlt', 'feierabend', 'rechnung', 'tankanfrage', 'tankbeleg', 'nachweis', 'schaden', 'planaenderung', 'aufgabe', 'stunden'], APP = ['dokument', 'traeger', 'lohn']
/** Les Schichten d'un cas, dans ses propres phrases (klar.js#schichten, avant le Wochenplan). `teamStd` : les heures de l'équipe, si le plan est lu. */
function ausFolgen(f, teamStd = () => null) {
  const m = new Map(), aus = (t, h, d) => { const q = RX.exec(String(t || '')); if (!q) return; const z = zeitraum(`${q[4]}-${q[3]}-${q[2]}`, q[5], q[6]), k = q[1].toLowerCase() + '|' + z.von + '|' + (d >= 0 ? d : ''); if (!m.has(k)) m.set(k, { bn: q[1], d: d >= 0 ? d : -1, std: (d >= 0 && teamStd(d)) || h || null, ...z }) }
  L(f.fo).forEach((q) => aus(q[1], q[2], q[5])); if (!m.size) aus(f.stt, f.st, -1)
  return [...m.values()]
}
const bisVon = (f) => { const m = / bis (\d\d)\.(\d\d)\.(\d{4})/.exec(f.x || ''); return m ? `${m[3]}-${m[2]}-${m[1]}` : '' }
export const sorteVon = sorte
/** 0 = coûte une Schicht · 1 = ouvert cette semaine · 2 = bureau · 3 = l'app (klar.js#gruppe) ; `l` : ses Schichten à venir ou en cours */
export function gruppeVon(f, l, heute) { const s = sorte(f.id), vorbei = /^(unterkunft|fahrzeug-bedarf|material)$/.test(s) && !!bisVon(f) && bisVon(f) < heute; return GRUND[s] && l.length ? 0 : WOCHE.includes(s) && !vorbei ? 1 : APP.includes(s) ? 3 : 2 }
/** L'ordre de la page (klar.js#rang) : ce qui coûte une Schicht, la prochaine d'abord ; puis cette semaine ; puis le bureau ; enfin l'app. */
export function rangNeu({ heute, jetzt }) {
  const offen = (f) => ausFolgen(f).filter((s) => s.bis > jetzt).sort((a, b) => a.von - b.von)
  return (f) => {
    const s = sorte(f.id), l = offen(f), g = gruppeVon(f, l, heute), i = [...WOCHE, ...BUERO, ...APP].indexOf(s)
    return g * 1e7 + (g === 0 ? Math.max(0, l[0].von - jetzt) * 10 + (f.z === 'x' ? 0 : 5) : (i < 0 ? 99 : i) * 1000)
  }
}

const FN = { 100: 'Sicherungsposten', 150: 'Sakra', 175: 'Sakra Weiche', 200: 'Helfer', 225: 'Arbeiter Weiche', 250: 'Bahnerder', 275: 'Monteur / Lokführer', 300: 'Schaltantragsteller', 325: 'Bahnübergangsposten', 350: 'Hilfs-Bahnübergangsposten', 375: 'Hilfsbediener', 400: 'ATWS-Bediener', 425: 'Weichenschließer / HFE' }
const RXD = new RegExp(`(^|[^\\d.,])(${Object.keys(FN).join('|')}) (?:SI|SA W|SA|HELFER|ARB W|ARB|BAE|BE|MO LF|SAS|HBÜP|BÜP|HIB|ATWS BED|ATWS B|WS HFE)(?![A-Za-zÄÖÜäöüß])(?: (?:${Object.values(FN).map((t) => t.replace(/[/.]/g, '\\$&')).join('|')}))?`, 'g')
/** Codes werden Worte, wie in der Stadt : « 1 × 150 SA nicht besetzt » → « 1 × Sakra nicht besetzt ». */
export const fkt = (t) => String(t == null ? '' : t).replace(RXD, (m, v, c) => v + FN[c])

/** Leitstand (offen1226.js#hausFehlt) : sans la maison « Einsatzleitung », la semaine vient du monde du calculateur ; les heures de l'équipe : ses places, sans la Pause. Aucune maison derrière, donc d = -1. */
const planAusWelt = (kern) => L(kern.welt && kern.welt.engagements).filter((e) => e.segment && String(e.engagementId).startsWith(kern.wk + '|'))
  .map((e) => { const n = L(e.posten).reduce((s, p) => s + (Number(p.anzahl) || 0), 0); return { bn: e.baustelle, d: -1, tag: berlinTeile(e.segment.von).tag, von: e.segment.von, bis: e.segment.bis, std: n ? Math.round(n * arbzgArbeitsMinuten(e.segment.bis - e.segment.von) / 6) / 10 : null } })
/** Le plan de la page et les Schichten d'un cas (à venir ou en cours), avec les heures de l'équipe. */
function lesen(D1, kern) {
  const O = D1.o, J = kern.jetzt, alle = Object.values(kern.eo)
  const teamStd = (d) => { const o = O[d]; if (!o || o.a !== 'schicht') return null; const t = L(o.q)[0] || '', v = /verlangt: (\d+) Person/.exec(t), h = /(\d+(?:,\d+)?) Std\. je Person/.exec(t); return v && h ? v[1] * parseFloat(h[1].replace(',', '.')) : o.s || null }
  const plan = alle.map((d) => { const o = O[d], z = o && /^(\d\d:\d\d)–(\d\d:\d\d) Uhr/.exec(L(o.q)[0] || ''), t = o && /^(\d\d)\.(\d\d)\.(\d{4})/.exec(o.f || ''); return z && t ? { bn: o.n, d, std: teamStd(d), ...zeitraum(`${t[3]}-${t[2]}-${t[1]}`, z[1], z[2]) } : null }).filter(Boolean)
  const schichten = (f) => { const l = ausFolgen(f, teamStd); l.forEach((s) => { if (s.d >= 0) return; const q = plan.find((x) => x.von === s.von && x.bn.toLowerCase() === s.bn.toLowerCase()); if (q) { s.d = q.d; s.std = s.std || q.std } }); return l.filter((s) => s.bis > J) }
  return { plan, schichten }
}
/** (f) => ses Schichten, la prochaine d'abord ; sans le plan : dans ses propres phrases seulement. */
export function schichtenVon({ D1, kern }) {
  const da = D1 && Array.isArray(D1.o) && kern.eo ? lesen(D1, kern).schichten : (f) => ausFolgen(f).filter((s) => s.bis > kern.jetzt)
  return (f) => da(f).sort((a, b) => a.von - b.von)
}
/** Les Schichten en danger, la prochaine d'abord : [{ bn, tag, von, bis, std, grund, fall, d }]. null : ni le plan ni l'heure n'ont été lus. */
export function gefahrVon({ D1, D2, kern, offen = null, hausFehlt = false } = {}) {
  if (!D1 || !Array.isArray(D1.o) || !kern || !kern.eo || !Number.isFinite(kern.jetzt)) return null
  const O = D1.o, J = kern.jetzt, alle = Object.values(kern.eo); if (alle.length && !alle.some((d) => O[d] && L(O[d].q).length)) return null   // sans les heures des Schichten, la somme serait trop petite
  if (hausFehlt) return ohneHaus({ D1, D2, kern, offen })
  const { plan, schichten } = lesen(D1, kern)
  const m = new Map(), k = (s) => (s.d >= 0 ? 'd' + s.d : s.bn.toLowerCase() + '|' + s.von)
  for (const s of plan) if (O[s.d].z === 'x' && s.bis > J) m.set(k(s), { ...s, grund: fkt(O[s.d].g || '').replace(/^Niemand/, 'niemand').replace(/[.\s]+$/, '') || 'nicht vollständig', fall: '' })
  for (const f of L(D2 && D2.f)) { const g = GRUND[sorte(f.id)]; if (g) for (const s of schichten(f)) { const x = m.get(k(s)); if (!x) m.set(k(s), { ...s, grund: g, fall: f.id }); else if (!x.fall) x.fall = f.id } }
  // Leitstand (offen1226.js) : ce que le calculateur trouve ouvert compte aussi, avec les heures de l'équipe ; sans lui, la liste d'avant
  const rot = [...m.values()], jeD = new Map(plan.map((s) => [s.d, s])), dazu = L(offen).filter((s) => jeD.has(s.d) && s.bis > J).map((s) => ({ ...jeD.get(s.d), grund: s.gr, fall: '' }))
  return eineLage({ rot, gelb: [], ok: [], n: rot.length }, dazu).rot.sort((a, b) => a.von - b.von || (a.bn < b.bn ? -1 : 1))
}
/** La même liste sans la maison « Einsatzleitung » : les cas que ce profil lit, puis ce que le calculateur trouve ouvert ; chaque Schicht une fois (Baustelle et début), avec les heures de toute l'équipe. */
function ohneHaus({ D1, D2, kern, offen }) {
  const k = (s) => s.bn.toLowerCase() + '|' + s.von, je = new Map(planAusWelt(kern).map((s) => [k(s), s])), { schichten } = lesen(D1, kern), m = new Map()
  const dazu = (s, grund, fall) => { const p = je.get(k(s)), x = m.get(k(s)); if (!x) m.set(k(s), { ...s, ...(p || {}), std: (p && p.std) ?? s.std ?? null, d: -1, grund, fall }); else if (!x.fall) x.fall = fall }
  for (const f of L(D2 && D2.f)) { const g = GRUND[sorte(f.id)]; if (g) for (const s of schichten(f)) dazu(s, g, f.id) }
  for (const s of L(offen)) if (s.bis > kern.jetzt && s.bn) dazu({ bn: s.bn, von: s.von, bis: s.bis, tag: berlinTeile(s.von).tag, std: s.min ? s.min / 60 : null }, s.gr, '')
  return [...m.values()].sort((a, b) => a.von - b.von || (a.bn < b.bn ? -1 : 1))
}
/** La somme, ou null si une seule durée manque : une somme trop petite serait fausse. */
export const summe = (l) => (l.every((s) => s.std != null) ? Math.round(l.reduce((n, s) => n + s.std, 0) * 10) / 10 : null)
export const uhr = (m) => berlinTeile(m).uhr

const WT = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'], T = (iso) => { const [j, m, t] = iso.split('-'); return `${t}.${m}.${j}` }, wt = (iso) => new Date(iso + 'T12:00:00Z').getUTCDay()
const gross = (t) => t.charAt(0).toUpperCase() + t.slice(1)
const komma = (v) => (Math.round(v * 10) / 10).toLocaleString('de-DE'), zahl = (n, e, v) => `${n} ${n === 1 ? e : v}`
/** Le dimanche de cette semaine (lundi à dimanche) : UNE semaine, celle du Wochenplan. Un cas peut nommer une Schicht du lundi suivant : elle n'est pas « diese Woche » (ABNAHME-2 : 180 au lieu de 157,5). */
export const sonntagVon = (heute) => plusTage(heute, (7 - wt(heute)) % 7)
/** « bis Sonntag, 27.12.2026 » : la fin de cette semaine. */
export function bisTag(heute) { const t = sonntagVon(heute); return `${WT[wt(t)]}, ${T(t)}` }
/** Une cause = une ligne : même Baustelle, même cause. La perte de la prochaine d'abord. */
export function gruppen(l, heute) {
  const m = new Map(); for (const s of l) { const k = s.bn + '|' + s.grund; if (!m.has(k)) m.set(k, []); m.get(k).push(s) }
  const tag = (t) => (t === heute ? 'heute' : t === plusTage(heute, 1) ? 'morgen' : `${WT[wt(t)].slice(0, 2)} ${T(t)}`)
  return [...m.values()].map((q) => { const h = summe(q), w = q.map((s) => `${tag(s.tag)}, ${uhr(s.von)}–${uhr(s.bis)} Uhr`); return { name: q[0].bn, pastille: h == null ? '' : komma(h) + ' Std.', zeile: `${gross(q[0].grund)}\n` + (q.length > 1 ? `${zahl(q.length, 'Schicht', 'Schichten')}: ` : '') + w.slice(0, 3).join(' · ') + (q.length > 3 ? ` · und ${q.length - 3} weitere` : '') + '.', fall: q.map((s) => s.fall).find(Boolean) || '' } })
}
/** La réponse de « Wie viele Stunden sind in Gefahr? ». Cas non lus : « mindestens », jamais une somme entière. */
export function gefahrZahl(b) {
  const alle = gefahrVon(b); if (!alle) return { zahl: null, grund: 'nicht gelesen' }
  const so = sonntagVon(b.kern.heute), l = alle.filter((s) => s.tag <= so), spaeter = alle.filter((s) => s.tag > so), sh = summe(spaeter)   // eine Nacht, die am Sonntag beginnt, gehört noch zu dieser Woche
  const danach = spaeter.length ? ` Nicht mitgezählt, weil erst nächste Woche: ${zahl(spaeter.length, 'Schicht', 'Schichten')}${sh == null ? '' : ` mit ${komma(sh)} Std.`}.` : ''
  const ohneF = !(b.D2 && Array.isArray(b.D2.f)), ohne = ohneF || b.offenFehlt === true || b.hausFehlt === true, bis = bisTag(b.kern.heute), h = summe(l), n = zahl(l.length, 'Schicht', 'Schichten')
  if (ohne && !l.length) return { zahl: null, grund: ohneF ? 'nicht gelesen: die Fälle' : b.offenFehlt ? 'nicht gelesen: die Rechnung der Woche' : 'nicht gelesen: der Stand der Einsatzleitung. Im Digitalen Zwilling steht er' }
  if (!l.length) return { zahl: 0, satz: `Von jetzt bis ${bis} ist keine Stunde in Gefahr.`, dinge: [], ...(danach ? { regel: danach.trim() } : {}) }
  const satz = h == null ? `${n} ${l.length === 1 ? 'ist' : 'sind'} ab jetzt bis ${bis} in Gefahr. Wie viele Stunden das sind, ist nicht gelesen.` : `${ohne ? 'Mindestens in Gefahr' : 'In Gefahr'}, ab jetzt bis ${bis}: ${komma(h)} Std. Arbeit, ${n}.`
  return { zahl: h == null ? l.length : h, satz, dinge: [], karten: gruppen(l, b.kern.heute), regel: 'Gezählt sind die Stunden des ganzen Teams: Fehlt einer, kann das Team nicht arbeiten. Was schon vorbei ist, zählt nicht mit.' + danach, ...(ohne ? { fehlt: [ohneF ? 'die Fälle' : b.offenFehlt ? 'die Rechnung der Woche' : 'der Stand der Einsatzleitung (im Digitalen Zwilling steht er)'] } : {}) }
}
