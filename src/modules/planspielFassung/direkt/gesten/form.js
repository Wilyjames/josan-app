// Z_gesten: zu jedem Handgriff der Seite sein Bildschirm in der App, so nah am Ding wie die App es kann; zu jedem Ding ohne Handgriff der Grund. Rein.
//   z  [[Pfad, Name des Bildschirms, am Ding? 1/0, [Montag, Kasten, Tag]? | 0, 1?], …]   der vierte Wert öffnet genau diesen Leistungsnachweis ; der fünfte: Dieses Profil hat den Bildschirm nicht
//   o  { [Ding]: [Nummer in z je Handgriff] }                                    gleiche Reihenfolge wie D1.o[Ding].h
//   w  { [Ding]: [Grund, Nummer in z] }                                          nur Dinge ohne Handgriff
//   n  { Handgriff: Nummer in z }                                                Handgriffe ohne Ding (Fälle)
//   k  { [Ding]: [Kasten der Woche, Tag 0–6, heute? 1/0] }                          Schichten ab heute, für die dieses Profil den Kontrollbogen vorbereiten darf ; der erste Schlüssel „p“: [Pfad, Name] des Bildschirms
import { adresseLesen, adresseNormal, WOCHEN_SICHTEN } from '../../../../lib/navigation/adresse.js'
import { s } from '../form/worte.js'
import { wochenTag } from '../profile/woche.js'
import { NAMEN, TABELLE_ZUERST, pfad, schirmFuer, schauSchirm, schirmName } from './tabelle.js'
const L = (x) => (Array.isArray(x) ? x : [])
const LEER = /^(|keine|nichts zu tun|hier ist gerade nichts zu tun)\.?$/i

/** „/?ort=…“ oder ein Pfad → der Pfad, wenn die App ihn lesen kann; sonst ''. */
export function pfadAus(ziel) {
  let p = String(ziel || ''); if (p.startsWith('/?ort=')) { try { p = decodeURIComponent(p.slice(6)) } catch { return '' } }
  const a = adresseLesen(p); return a ? adresseNormal(a) : ''
}
/** Schicht oder Leistungsnachweis: Montag, Kasten, Tag aus der Kennung; ohne Woche in der Kennung gilt die laufende. */
export function stelle(o, montag) {
  const m = /^(schicht|ln):(?:(\d{4}-\d\d-\d\d):)?(\d+)-(\d+)$/.exec(String((o && o.id) || '')); return m ? { montag: m[2] || montag, bi: +m[3], d: +m[4] } : null
}
/** Der Pfad, und was er trifft: der Kasten im Wochenplan, der Leistungsnachweis, die Woche. */
function platz(roh, o, montag) {
  const a = adresseLesen(roh), st = stelle(o, montag), woche = WOCHEN_SICHTEN.includes(a.view); let p = roh, genau = a.objekt ? 1 : 0, ln = null
  if (woche && !a.kw) p = pfad(a.view, st ? st.montag : montag, a.view === 'plan' && st ? { art: 'kasten', bi: st.bi } : null)
  else if (a.view === 'plan' && !a.objekt && st) p = pfad('plan', st.montag, { art: 'kasten', bi: st.bi })
  if (a.view === 'plan' && st) genau = 1
  if (a.view === 'ln' && st) { ln = [st.montag, st.bi, st.d]; genau = 1 }
  return { p, genau, ln }
}
const satz = (t) => (t ? t[0].toUpperCase() + t.slice(1) + (/[.!?]$/.test(t) ? '' : '.') : '')
/** Warum es hier keinen Handgriff gibt. Nur, was das Modell weiß; das Recht wird nicht geraten. */
export function grund(o) {
  const g = s((o.fuenf || {}).geste); if (!LEER.test(g)) return g
  const wer = s(o.verantwortlich), fehlt = s((o.fuenf || {}).fehlt)
  if (/^bestand:|^artikel-ruhig/.test(o.id || '')) return 'Eine Zusammenfassung. Nichts davon ist offen.'
  if (o.zustand === 'ok') return o.art === 'ablauf' ? (/^ablauf:fertig:/.test(o.id) ? 'Dieser Schritt ist erledigt.' : /^ablauf:bald:/.test(o.id) ? 'Kommt als Nächstes. Jetzt ist hier nichts zu tun.' : 'Gerade ist hier nichts zu tun.') : 'Alles in Ordnung. Hier ist nichts zu tun.'
  if (o.zustand === 'ohne') return satz(s(o.grund)) || 'Hier ist jetzt nichts fällig.'
  if (o.art === 'ablauf') return `${fehlt ? `Der Ablauf wartet auf: ${fehlt.replace(/\.$/, '')}.` : 'Der Ablauf wartet.'}${wer ? ` Dran ist: ${wer}.` : ''}`
  if (o.art === 'signal') return `Eine Meldung, kein Handgriff.${wer ? ` Dran ist: ${wer}.` : ''}`
  return `Die App hat hier keinen eigenen Handgriff.${wer ? ` Dran ist: ${wer}.` : ''}${fehlt && !/^nichts/i.test(fehlt) ? ` Offen: ${fehlt.replace(/\.$/, '')}.` : ''}`
}

/** @param {{ offen?: (view: string) => boolean, D1: object, DINGE: { o: object, h: string }[][], montag: string, schritt?: (ablauf: string, nr: number) => string }} e  schritt: das Fenster eines Schritts im Katalog der Abläufe ('' = unbekannt) */
/** Welche Schichten einen Kontrollbogen bekommen können: ab heute, nicht storniert. Das Ziel ist dasselbe wie im Leitwerk des QM (audit/qmTeile2.js). */
function bogenFuer(DINGE, montag, heute) {
  const k = {}; L(DINGE).forEach((l, i) => {
    const o = L(l).map((x) => x && x.o).find((x) => x && /^schicht:/.test(x.id || '')), st = o && o.zustand !== 'ohne' ? stelle(o, montag) : null; if (!st) return
    const d = new Date(st.montag + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + st.d); const tag = d.toISOString().slice(0, 10); if (tag >= heute) k[i] = [`${wochenTag(st.montag)}|${st.bi}`, st.d, tag === heute ? 1 : 0]
  })
  return Object.keys(k).length ? { p: [pfad('postfach'), schirmName('postfach')], ...k } : null
}
export function gestenForm({ D1, DINGE, montag, schritt = () => '', offen = () => true, bogen = '' }) {
  const amSchritt = (x) => { const m = /^ablauf:(?:\w+:)?funktion_folge:([^:]+):.*:(\d+)$/.exec((x && x.id) || ''); return m ? pfadAus(schritt(m[1], +m[2])) : '' }
  const z = [], zm = new Map(), nr = (view, p, genau, ln = null) => { const q = [p, schirmName(view), genau, ...(offen(view) ? (ln ? [ln] : []) : [ln || 0, 1])], k = JSON.stringify(q); if (!zm.has(k)) { zm.set(k, z.length); z.push(q) } return zm.get(k) }
  const setz = (roh, o) => { const { p, genau, ln } = platz(roh, o, montag); return nr(adresseLesen(p).view, p, genau, ln) }
  /* mehrere Dinge der App hinter einem Ding der Seite: zeigen sie auf Verschiedenes, bleibt nur der Bildschirm mit der Woche */
  const eins = (l) => { const u = [...new Set(l)]; if (u.length === 1) return u[0]; const a = adresseLesen(z[u[0]][0]), kw = u.every((i) => adresseLesen(z[i][0]).kw === a.kw); return nr(a.view, adresseNormal({ view: a.view, kw: kw ? a.kw : null }), 0) }
  const o = {}, w = {}
  D1.o.forEach((d, i) => {
    const quellen = L(DINGE[i]).filter((x) => x && x.o)
    if (d.h.length) { o[i] = d.h.map((name, j) => { const l = quellen.map(({ o: x, h }) => { const g = L(x.gesten).filter((y) => s(y.name))[j] || {}; return setz((!TABELLE_ZUERST.has(name.replace(/\.$/, '')) && pfadAus(g.ziel)) || (/^In „Abläufe“/.test(name) && amSchritt(x)) || pfad(schirmFuer(name, x, h)), x) }); return l.length ? eins(l) : setz(pfad(schirmFuer(name)), null) }); return }
    const q = quellen[0] || { o: {}, h: '' }, g = grund(q.o), tun = NAMEN.includes(g.replace(/\.$/, '')); w[i] = [g, setz(amSchritt(q.o) || pfad(tun ? schirmFuer(g, q.o, q.h) : schauSchirm(q.o, q.h)), q.o)]
  })
  const k = bogen && offen('postfach') ? bogenFuer(DINGE, montag, bogen) : null   // bogen: der Tag von heute, wenn das Recht da ist ; sonst ''
  return { z, o, w, ...(k ? { k } : {}), n: Object.fromEntries(NAMEN.map((x) => [x, nr(schirmFuer(x), pfad(schirmFuer(x), WOCHEN_SICHTEN.includes(schirmFuer(x)) ? montag : null), 0)])) }
}
