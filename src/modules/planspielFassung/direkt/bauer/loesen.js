// JUMEAU-1 · 24.12.2026 — Bauer `loesen` : Die Seite kennt ihre Dinge nur nach Nummer. Hier bekommt jedes offene Ding seine Kennung in der App und die Personen dahinter,
//   damit ein Knopf in der Stadt genau diese Dinge meint (lib/zwilling/loesen/vertrag.js). Liest nichts.
//   Z_loesen = { i: { [Nummer]: Kennung | [Kennungen] }, p: { [Nummer]: [Mitarbeiter-Id] }, a: { [Kennung]: [Kennungen, die diese Zeile zusammenfasst] }, t: { [Nummer]: Tag der Schicht }, s: { Sorte eines Falls: Ursache } }   mehrere: dasselbe Ding liegt in mehreren Häusern oder fasst mehrere zusammen
import { LOEST_SCHALTER, SORTE_URSACHE } from '../../../../lib/zwilling/loesen/vertrag.js'
import { schalterAn } from '../../../../lib/schalterKarte.js'
import { vierAppsAn } from '../../../../lib/vierApps/schalter.js'
/** Was in den vier Anwendungen dieselbe Sache ist (lib/vierApps/sache.js) */
const VIER = /^(?:mitarbeiter|schicht|baustelle|fahrzeug|ln|nachweis|dokument|anfrage|beleg|tank|aufgabe|todo):/
const L = (x) => (Array.isArray(x) ? x : [])

/** Le jour de la Schicht, seulement quand l'objet le dit : son `tag`, son id, ou l'unique jour des Schichten liées. Une Frist n'est pas un jour de Schicht. */
const TAG = /^\d{4}-\d\d-\d\d$/, vonSchicht = (id) => { const m = /^(?:schicht|ln):(\d{4}-\d\d-\d\d):\d+-([0-6])$/.exec(String(id || '')); return m ? new Date(Date.parse(`${m[1]}T12:00:00Z`) + m[2] * 864e5).toISOString().slice(0, 10) : '' }
const linkIds = (o) => L(o.links).map((l) => (l && typeof l === 'object' ? l.id || l.ziel : l))
export function tagVon(q) { const l = new Set(q.flatMap((o) => { if (TAG.test(o.tag || '')) return [o.tag]; const t = vonSchicht(o.id); return t ? [t] : linkIds(o).map(vonSchicht).filter(Boolean) })); return l.size === 1 ? [...l][0] : '' }

export function loesenForm(D1, DINGE, vier = false) {
  const i = {}, p = {}, a = {}, t = {}, v = vier ? {} : null   // v : die Nummern der Sachen, die in Ordnung sind (vier Anwendungen, eine)
  L(D1 && D1.o).forEach((d, nr) => {
    if (v && d.z !== 'x' && d.z !== 'w') { const l = [...new Set(L(DINGE[nr]).map((x) => x && x.o && x.o.id).filter((x) => x != null).map(String))]; if (l.length === 1 && VIER.test(l[0])) v[nr] = l[0] }
    if (d.z !== 'x' && d.z !== 'w') return   // was in Ordnung ist, braucht keinen Knopf
    const q = L(DINGE[nr]).map((x) => x && x.o).filter((o) => o && o.id != null), ids = [...new Set(q.map((o) => String(o.id)))]; if (!ids.length) return
    i[nr] = ids.length === 1 ? ids[0] : ids
    for (const o of q) { const w = [...new Set(L(o.auch).map(String))]; if (w.length > 1) a[String(o.id)] = w.slice(0, 50) }   // eine Zeile der Meldungen fasst gleiche zusammen : bestätigt werden alle
    const tag = tagVon(q); if (tag) t[nr] = tag
    const leute = [...new Set(q.flatMap((o) => [o.id, ...L(o.links).map((l) => (l && typeof l === 'object' ? l.id : l))]).map((l) => (/^mitarbeiter:(.+)$/.exec(String(l || '')) || [])[1]).filter(Boolean))]; if (leute.length) p[nr] = leute
  })
  return { i, p, a, t, ...(v ? { v } : {}), s: SORTE_URSACHE }
}
export const teil = {
  name: 'loesen', braucht: ['D1', 'DINGE'], liefert: ['Z_loesen'], tabellen: [],
  async rechne(K) { return { Z_loesen: schalterAn(LOEST_SCHALTER) ? loesenForm(K.D1, K.DINGE, vierAppsAn()) : null } },   // clé éteinte : null, « il n'y en a pas » ; un nom absent se dirait « nicht gelesen » en tête de la ville
}
