// PLANSPIEL-FASSUNG · HÔTE — ce que la page dit quand quelque chose n'est pas lu : la règle (direkt/nichtGelesen.js) et les droits (direkt/rechte.js),
//  mis dans la forme de la page : [{ was, grund?, stand?: ISO }]. PUR.
//   · un refus du serveur n'est pas une panne, et il n'est jamais tu ; une ancienne valeur garde l'heure de SA lecture.
import { nichtGelesenListe, nichtLesbar, SAGT, KEIN_RECHT, NICHT_GELESEN } from '../direkt/nichtGelesen.js'
import { berichtMitRechten } from '../direkt/rechte.js'
import { iso } from './protokoll.js'

// un nom de livraison que personne ne livre (« AS ») devient son mot, ou se tait : jamais un code à l'écran
const worte = (t) => [...new Set(t.split(', ').map((w) => (/^[A-Z][A-Z0-9_]*$/.test(w) || /^Z_/.test(w) ? (SAGT[w] || [])[0] : w)).filter(Boolean))].join(', ')
/** @param qstand  les sources du Planspiel de l'app qui ne sont pas lues (Teil « quellen ») : [{ name, zustand, gelesenAm }] */
export function sagen(bericht, teile, wann, rechte = null, qstand = []) {
  const b = bericht.map((e) => (e.zustand === 'gesperrt' ? { ...e, zustand: 'fehler', grund: 'permission denied: ' + (e.grund || '') } : e)), grund = new Map(b.map((e) => [e.name, e.grund]))
  const aus = nichtGelesenListe(b, teile, wann).map((x) => {
    if (x.kurz === KEIN_RECHT) return { was: x.was, grund: KEIN_RECHT }
    const fehlt = /Es fehlt: (.+?)\.(?: Letzter Stand|$)/.exec(x.satz), fw = fehlt ? worte(fehlt[1]) : '', g = fehlt ? (fw ? 'es fehlt: ' + fw : '') : nichtLesbar(grund.get(x.teil)).slice(NICHT_GELESEN.length).replace(/^: /, '')
    return { was: x.was, ...(g ? { grund: g } : {}), ...(wann.has(x.teil) ? { stand: iso(wann.get(x.teil)) } : {}) }
  })
  for (const q of qstand) if (!aus.some((x) => x.was === q.name)) aus.push({ was: q.name, ...(/recht|gesperrt|verweigert|verborgen/.test(`${q.zustand} ${q.grund}`) ? { grund: KEIN_RECHT } : Number.isFinite(Date.parse(q.gelesenAm)) || Number.isFinite(q.gelesenAm) ? { stand: iso(new Date(q.gelesenAm).getTime()) } : {}) })
  if (rechte && rechte.geprueft === false) aus.push({ was: 'Rechte', grund: 'leere Stellen können verborgen sein' })
  if (rechte && rechte.geprueft) for (const w of new Set(berichtMitRechten(b, teile, rechte).flatMap((e) => e.nichtSichtbar || []))) aus.push({ was: w, grund: KEIN_RECHT })
  return aus
}

export const UNTERWEGS = 'wird noch gelesen'
/** Au premier temps d'un passage (dauerlauf.js, `vorab`) : ce qui arrive ensuite, une ligne par chose. Ce qui est déjà nommé pour une panne le reste. */
export function unterwegs(spaeter, schon = []) {
  const aus = new Map(), da = new Set(schon.flatMap((x) => String(x.was).split(', ')))
  for (const t of spaeter) for (const w of t.liefert) { const s = (SAGT[w] || [])[0]; if (s && !da.has(s) && !aus.has(s)) aus.set(s, { was: s, grund: UNTERWEGS, ...(t.zuletzt != null ? { stand: iso(t.zuletzt) } : {}) }) }
  return [...aus.values()]
}
