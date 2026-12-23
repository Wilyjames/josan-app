// PLANSPIEL-FASSUNG · HÔTE — ce que la page dit quand quelque chose n'est pas lu : la règle (direkt/nichtGelesen.js) et les droits (direkt/rechte.js),
//  mis dans la forme de la page : [{ was, grund?, stand?: ISO }]. PUR.
//   · un refus du serveur n'est pas une panne, et il n'est jamais tu ; une ancienne valeur garde l'heure de SA lecture.
import { nichtGelesenListe, nichtLesbar, SAGT, KEIN_RECHT, NICHT_GELESEN } from '../direkt/nichtGelesen.js'
import { berichtMitRechten } from '../direkt/rechte.js'
import { iso } from './protokoll.js'
import { wortFuer } from '../direkt/gefallen.js'

// un nom de livraison que personne ne livre (« AS ») devient son mot, ou se tait : jamais un code à l'écran
const worte = (t) => [...new Set(t.split(', ').map((w) => (/^[A-Z][A-Z0-9_]*$/.test(w) || /^Z_/.test(w) ? (SAGT[w] || [])[0] : w)).filter(Boolean))].join(', ')
export function sagen(bericht, teile, wann, rechte = null, { gefallen = [], quellen = [] } = {}) {
  const b = bericht.map((e) => (e.zustand === 'gesperrt' ? { ...e, zustand: 'fehler', grund: 'permission denied: ' + (e.grund || '') } : e)), grund = new Map(b.map((e) => [e.name, e.grund]))
  // une source tombée se dit UNE fois, par son nom et avec l'heure de la plus vieille valeur qui en reste ; ni chaque Teil qui en vit, ni ce qui en dépend
  const vonQuelle = new Set(bericht.filter((e) => e.quellen).map((e) => e.name)), nach = new Map(teile.map((t) => [t.name, t])), liefert = new Map(teile.flatMap((t) => t.liefert.map((w) => [w, t.name]))), z = new Map(bericht.map((e) => [e.name, e]))
  const nurDaher = (n, weg = new Set()) => { if (vonQuelle.has(n)) return true; const e = z.get(n); if (!e || e.zustand !== 'ausgelassen' || weg.has(n)) return false; weg.add(n); const w = ((nach.get(n) || {}).braucht || []).map((x) => liefert.get(x)).filter((x) => x && z.has(x) && ['fehler', 'gesperrt', 'ausgelassen'].includes(z.get(x).zustand)); return w.length > 0 && w.every((x) => nurDaher(x, weg)) }
  const tief = new Map(); for (const e of bericht) for (const q of e.quellen || []) { const w = wortFuer(q) || 'Weitere Angaben', am = wann.get(e.name); tief.set(w, Math.min(tief.get(w) ?? Infinity, am ?? Infinity)) }
  const aus = [...tief].map(([was, am]) => ({ was, grund: NICHT_GELESEN, ...(Number.isFinite(am) ? { stand: iso(am) } : {}) }))
  for (const x of nichtGelesenListe(b, teile, wann).filter((y) => !nurDaher(y.teil)).map((x) => {
    if (x.kurz === KEIN_RECHT) return { was: x.was, grund: KEIN_RECHT }
    const fehlt = /Es fehlt: (.+?)\.(?: Letzter Stand|$)/.exec(x.satz), fw = fehlt ? worte(fehlt[1]) : '', g = fehlt ? (fw ? 'es fehlt: ' + fw : '') : nichtLesbar(grund.get(x.teil)).slice(NICHT_GELESEN.length).replace(/^: /, '')
    return { was: x.was, ...(g ? { grund: g } : {}), ...(wann.has(x.teil) ? { stand: iso(wann.get(x.teil)) } : {}) }
  })) { const y = nach.has(x.was) ? { ...x, was: 'Weitere Angaben' } : x; if (!aus.some((q) => q.was === y.was && q.grund === y.grund)) aus.push(y) }   // le nom d'un Teil n'est pas un mot de l'écran
  // livré malgré une source tombée, ou tombé sans qu'aucun Teil le déclare : la source est nommée ; sans mot humain, elle se tait (un autre écran de l'app)
  const nenne = (was, mehr) => { if (was && !aus.some((x) => x.was === was)) aus.push({ was, ...mehr }) }
  const luecke = { grund: 'Zahlen dazu sind unvollständig' }, erklaert = bericht.flatMap((e) => e.luecken || [])
  for (const n of [...erklaert, ...gefallen]) nenne(wortFuer(n), luecke)
  if (erklaert.some((n) => !wortFuer(n))) nenne('Weitere Angaben', luecke)
  // ce que le Teil « quellen » sait lui-même : pas lu, ou tenu par sa dernière valeur
  for (const q of quellen || []) if (q.zustand !== 'aus') nenne(q.name, { grund: q.zustand === 'kein_recht' ? KEIN_RECHT : NICHT_GELESEN, ...(q.gelesenAm && Number.isFinite(+new Date(q.gelesenAm)) ? { stand: iso(+new Date(q.gelesenAm)) } : {}) })
  if (rechte && rechte.geprueft === false) aus.push({ was: 'Rechte', grund: 'leere Stellen können verborgen sein' })
  if (rechte && rechte.geprueft) for (const w of new Set(berichtMitRechten(b, teile, rechte).flatMap((e) => e.nichtSichtbar || []))) aus.push({ was: w, grund: KEIN_RECHT })
  return aus
}
