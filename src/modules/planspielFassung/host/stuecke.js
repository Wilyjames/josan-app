// ============================================================
//  PLANSPIEL-FASSUNG · HÔTE — UNE PIÈCE MANQUE (C4-PLAN-WIRTSCHAFT, 23.12.2026). PUR.
//  Un Bauer tombé ne ferme pas la page. Sa pièce (d3.kom, d3.ged, …) :
//   · la dernière valeur lue par ce compte et ce profil reste, avec l'heure de SA lecture ;
//   · jamais lue, ou refusée à ce profil : absente et nommée ; la page dit « nicht gelesen » à sa place, jamais 0 ;
//   · `ged` et `bew` désignent personnes, chantiers et choses par leur RANG dans D1 : gardées seulement si ces listes n'ont pas bougé. Sinon les
//     réponses d'une personne iraient à une autre.
// ============================================================
import { SAGT, KEIN_RECHT } from '../direkt/nichtGelesen.js'
import { STUECKE, iso } from './protokoll.js'

const L = (x) => (Array.isArray(x) ? x : []), wort = (k) => SAGT['Z_' + k][0]
const nennt = (e, k) => !!e && String(e.was).split(', ').includes(wort(k))
const lies = (t) => { try { const x = typeof t === 'string' && t.trimStart()[0] === '{' ? JSON.parse(t) : null; return x && typeof x === 'object' ? x : {} } catch { return {} } }
const namen = (l, f) => L(l).map(f).join('\n')
/** Les listes dont une pièce cite les rangs ; '' : elle n'en cite aucun. */
export function rangVon(k, d1) {
  if (k !== 'ged' && k !== 'bew') return ''
  if (d1 && d1.rang) return d1.rang[k]   // le Worker les a déjà écrites (texte.js)
  const o = d1 || {}; return [namen(o.ma, (m) => m.n), namen(o.bs, (b) => b.n), k === 'bew' ? namen(o.o, (x) => x.a + '|' + x.n) : ''].join('\n\n')
}

/**
 * @param d1   la ville de ce passage ; d3 : ses pièces
 * @param ng   ce qui n'est pas lu : [{ was, grund?, stand? }] ; une pièce de d3 qui y figure date d'un passage d'avant
 * @param alt  la lecture d'avant, même compte et même profil : { gelesen (ms), d3 (texte JSON), nichtGelesen, rang } ou null
 * @returns    { d3, ng, rang } neufs ; rang : pour chaque pièce, les listes de SA lecture
 */
export function stueckeFuellen({ d1, d3, ng, alt = null }) {
  const aus = { ...d3 }, liste = [...ng], rang = {}; let vor = null
  for (const k of STUECKE) {
    let i = liste.findIndex((e) => nennt(e, k)); const jetzt = rangVon(k, d1), damals = alt && alt.rang ? alt.rang[k] : undefined
    if (i < 0 && aus[k] != null) { rang[k] = jetzt; continue }
    if (i < 0) i = liste.push(k === 'einst' && aus[k] === null ? { was: wort(k), grund: KEIN_RECHT } : { was: wort(k) }) - 1   // null : le Bauer dit « fermé à ce profil » (bauer/einst.js) ; absent : pas lu
    if (aus[k] == null && alt) { vor = vor || lies(alt.d3); if (vor[k] != null) aus[k] = vor[k] }
    if (aus[k] == null) continue
    if (liste[i].grund === KEIN_RECHT || damals !== jetzt) { delete aus[k]; liste[i] = { ...liste[i] }; delete liste[i].stand; continue }
    rang[k] = jetzt
    if (!liste[i].stand) { const v = (alt.nichtGelesen || []).find((e) => nennt(e, k) && e.stand); liste[i] = { ...liste[i], stand: v ? v.stand : iso(alt.gelesen) } }
  }
  return { d3: aus, ng: liste, rang }
}
