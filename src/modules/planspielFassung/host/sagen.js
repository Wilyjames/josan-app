// PLANSPIEL-FASSUNG · HÔTE — ce que la page dit quand quelque chose n'est pas lu : la règle (direkt/nichtGelesen.js) et les droits (direkt/rechte.js),
//  mis dans la forme de la page : [{ was, grund?, stand?: ISO }]. PUR.
//   · un refus du serveur n'est pas une panne, et il n'est jamais tu ; une ancienne valeur garde l'heure de SA lecture.
import { nichtGelesenListe, nichtLesbar, SAGT, KEIN_RECHT, NICHT_GELESEN } from '../direkt/nichtGelesen.js'
import { berichtMitRechten } from '../direkt/rechte.js'
import { iso } from './protokoll.js'
import { wortFuer } from '../direkt/gefallen.js'
import { wortFuer as wortSicher } from '../direkt/hilfe/luecke.js'

// un nom de livraison que personne ne livre (« AS ») devient son mot, ou se tait : jamais un code à l'écran
const worte = (t) => [...new Set(t.split(', ').map((w) => (/^[A-Z][A-Z0-9_]*$/.test(w) || /^Z_/.test(w) ? (SAGT[w] || [])[0] : w)).filter(Boolean))].join(', ')
/** @param qstand  les sources du Planspiel de l'app qui ne sont pas lues (Teil « quellen ») : [{ name, zustand, gelesenAm }]
 *  @param gefallen  les sources tombées dans ce passage qu'aucun Teil ne porte (direkt/gefallen.js) */
export function sagen(bericht, teile, wann, rechte = null, qstand = [], gefallen = []) {
  const b = bericht.map((e) => (e.zustand === 'gesperrt' ? { ...e, zustand: 'fehler', grund: 'permission denied: ' + (e.grund || '') } : e)), grund = new Map(b.map((e) => [e.name, e.grund]))
  // une source tombée se dit UNE fois, par son nom et avec l'heure de la plus vieille valeur qui en reste ; ni chaque Teil qui en vit, ni ce qui en dépend
  const quelleVon = (e) => e.quellen || (e.gehalten ? e.kopie.map((k) => 'app_state#' + k) : null) || (e.kopie && e.kopie.length && e.kopie.every((k) => wortFuer('app_state#' + k)) ? e.kopie.map((k) => 'app_state#' + k) : [])   // une clé sans mot, ou la session finie (« * ») : la ligne du Teil dit mieux
  const vonQuelle = new Set(bericht.filter((e) => quelleVon(e).length).map((e) => e.name)), nach = new Map(teile.map((t) => [t.name, t])), liefert = new Map(teile.flatMap((t) => t.liefert.map((w) => [w, t.name]))), z = new Map(bericht.map((e) => [e.name, e]))
  const nurDaher = (n, weg = new Set()) => { if (vonQuelle.has(n)) return true; const e = z.get(n); if (!e || e.zustand !== 'ausgelassen' || weg.has(n)) return false; weg.add(n); const w = ((nach.get(n) || {}).braucht || []).map((x) => liefert.get(x)).filter((x) => x && z.has(x) && ['fehler', 'gesperrt', 'ausgelassen'].includes(z.get(x).zustand)); return w.length > 0 && w.every((x) => nurDaher(x, weg)) }
  const tief = new Map(); for (const e of bericht) for (const q of quelleVon(e)) { // livré avec un trou (lauf.js `luecke`) : l'heure de ce qui est resté d'avant, pas celle du Teil, qui est neuf
    const w = wortFuer(q) || (e.gehalten ? wortSicher(q.slice(10)) : 'Weitere Angaben'), am = e.gehalten ? e.gehalten.seit : wann.get(e.name); tief.set(w, Math.min(tief.get(w) ?? Infinity, am ?? Infinity)) }
  const aus = [...tief].map(([was, am]) => ({ was, grund: 'keine Antwort vom Server', ...(Number.isFinite(am) ? { stand: iso(am) } : {}) }))
  for (const x of nichtGelesenListe(b, teile, wann).filter((y) => !nurDaher(y.teil)).map((x) => {
    if (x.kurz === KEIN_RECHT) return { was: x.was, grund: KEIN_RECHT }
    const fehlt = /Es fehlt: (.+?)\.(?: Letzter Stand|$)/.exec(x.satz), fw = fehlt ? worte(fehlt[1]) : '', g = fehlt ? (fw && fw !== x.was ? 'es fehlt: ' + fw : '') : nichtLesbar(grund.get(x.teil)).slice(NICHT_GELESEN.length).replace(/^: /, '')
    return { was: x.was, ...(g ? { grund: g } : {}), ...(wann.has(x.teil) ? { stand: iso(wann.get(x.teil)) } : {}) }
  })) aus.push(x)
  // livré malgré une source tombée, ou tombé sans qu'aucun Teil le déclare : la source est nommée ; sans mot humain, elle se tait (un autre écran de l'app)
  const nenne = (was, mehr) => { if (was && !aus.some((x) => x.was === was)) aus.push({ was, ...mehr }) }
  const luecke = { grund: 'Zahlen dazu sind unvollständig' }, erklaert = bericht.flatMap((e) => e.luecken || [])
  for (const n of [...erklaert, ...gefallen]) nenne(wortFuer(n), luecke)
  if (erklaert.some((n) => !wortFuer(n))) nenne('Weitere Angaben', luecke)
  for (const q of qstand) if (q.zustand !== 'aus' && !aus.some((x) => x.was === q.name)) aus.push({ was: q.name, ...(/recht|gesperrt|verweigert|verborgen/.test(`${q.zustand} ${q.grund}`) ? { grund: KEIN_RECHT } : q.zustand === 'wird' ? { grund: q.grund } : Number.isFinite(Date.parse(q.gelesenAm)) || Number.isFinite(q.gelesenAm) ? { stand: iso(new Date(q.gelesenAm).getTime()) } : {}) })
  if (rechte && rechte.geprueft === false) aus.push({ was: 'Rechte', grund: 'leere Stellen können verborgen sein' })
  if (rechte && rechte.geprueft) for (const w of new Set(berichtMitRechten(b, teile, rechte).flatMap((e) => e.nichtSichtbar || []))) aus.push({ was: w, grund: KEIN_RECHT })
  return aus
}
