// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT (23.12.2026) — le socle commun.
//  Contrat : bus `reprise/plan-1217`, docs/plan-1217/planspiel-direkt-1223/CONTRAT-DIRECT-1223.md
//
//  Un TEIL est un petit module : il dit ce qu'il lui faut, ce qu'il livre et les tables dont il dépend, puis il calcule.
//    export const teil = { name, braucht: ['Q'], liefert: ['BAU'], tabellen: ['schichten'], async rechne(K) { return { BAU: … } } }
//  `gern` (facultatif) : ce qu'il prend s'il est là. Calculé avant lui, recalcule avec lui, mais son absence ne l'arrête pas : il dit lui-même ce qui manque.
//  Un BAUER a la même forme ; il livre un morceau des données de la page (D1, D2, Z_kern, Z_kom …).
//  Personne n'inscrit son module à la main : les dossiers `teile/` et `bauer/` sont lus d'un coup (aucun fichier partagé, aucun conflit).
//
//  Règles tenues ici :
//   . un Teil qui échoue n'arrête pas les autres ; ce qui dépend de lui est « ausgelassen », avec la raison, jamais remplacé par un faux zéro ;
//   . après un changement dans une table, seuls les Teile concernés et ceux qui en dépendent sont recalculés ;
//   . une seule heure de lecture par passage (K.jetzt) : aucune constante de date dans un Teil.
// ============================================================
const L = (x) => (Array.isArray(x) ? x : [])

/** Erreurs de forme d'un Teil, en clair. Vide = bon. */
export function teilFehler(t) {
  const f = []
  if (!t || typeof t !== 'object') return ['kein Teil']
  if (typeof t.name !== 'string' || !t.name) f.push('name fehlt')
  for (const k of ['braucht', 'liefert', 'tabellen']) if (!Array.isArray(t[k])) f.push(k + ' ist keine Liste')
  if (t.gern !== undefined && !Array.isArray(t.gern)) f.push('gern ist keine Liste')
  if (!L(t.liefert).length) f.push('liefert nichts')
  if (typeof t.rechne !== 'function') f.push('rechne fehlt')
  return f
}

/** L'ordre de calcul d'après `braucht` / `liefert`. Un besoin que personne ne livre, un double livreur ou un cercle : dit, jamais deviné. */
export function ordnen(teile) {
  const von = new Map(), fehler = []
  for (const t of teile) for (const w of L(t.liefert)) { if (von.has(w)) fehler.push(`${w} wird zweimal geliefert: ${von.get(w).name} und ${t.name}`); else von.set(w, t) }
  const fertig = new Map(), folge = []
  const geh = (t, weg) => {
    if (fertig.get(t) === 2) return
    if (fertig.get(t) === 1) { fehler.push('Kreis: ' + [...weg, t.name].join(' → ')); return }
    fertig.set(t, 1)
    for (const b of L(t.braucht)) { const v = von.get(b); if (!v) fehler.push(`${t.name} braucht ${b}, und niemand liefert es`); else if (v !== t) geh(v, [...weg, t.name]) }
    for (const b of L(t.gern)) { const v = von.get(b); if (v && v !== t) geh(v, [...weg, t.name]) }
    fertig.set(t, 2); folge.push(t)
  }
  for (const t of teile) geh(t, [])
  return { folge, fehler: [...new Set(fehler)], von }
}

/** Les Teile touchés par un changement dans ces tables, avec tout ce qui en dépend. */
export function betroffen(teile, tabellen) {
  const tab = new Set(tabellen), { folge } = ordnen(teile), neu = new Set(), namen = new Set()
  for (const t of folge) if (L(t.tabellen).some((x) => tab.has(x)) || [...L(t.braucht), ...L(t.gern)].some((b) => neu.has(b))) { namen.add(t.name); for (const w of t.liefert) neu.add(w) }
  return namen
}

/**
 * Un passage. `K` est le contexte (voir kontext.js) ; les résultats y restent sous leur nom (K.werte.BAU, et K.BAU en lecture).
 * `nur` : un Set de noms (betroffen) ; les autres gardent leur dernière valeur.
 * Rend le compte rendu : par Teil { name, zustand: 'fertig' | 'fehler' | 'ausgelassen' | 'behalten', ms, grund }.
 */
export async function laufen(K, teile, { nur = null, melde = null, atmen = null } = {}) {
  const { folge, fehler } = ordnen(teile), bericht = [], t0 = Date.now()
  const setz = (e) => { bericht.push(e); if (melde) melde(e) }
  for (const t of folge) {
    if (nur && !nur.has(t.name) && L(t.liefert).every((w) => K.werte.has(w))) { setz({ name: t.name, zustand: 'behalten', ms: 0 }); continue }
    const fehlt = L(t.braucht).filter((b) => !K.werte.has(b))
    if (fehlt.length) { for (const w of t.liefert) K.werte.delete(w); setz({ name: t.name, zustand: 'ausgelassen', ms: 0, grund: 'es fehlt ' + fehlt.join(', ') }); continue }
    const t1 = Date.now()
    try {
      const r = (await t.rechne(K)) || {}
      const leer = t.liefert.filter((w) => r[w] === undefined)
      if (leer.length) throw new Error('nicht geliefert: ' + leer.join(', '))
      for (const w of t.liefert) K.werte.set(w, r[w])
      setz({ name: t.name, zustand: 'fertig', ms: Date.now() - t1 })
    } catch (e) {
      // l'ancienne valeur ne passe pas pour une lecture fraîche : elle est retirée, et la raison est dite
      for (const w of t.liefert) K.werte.delete(w)
      setz({ name: t.name, zustand: 'fehler', ms: Date.now() - t1, grund: String((e && e.message) || e).slice(0, 200) })
    }
    if (atmen) await atmen()   // laisse le navigateur dessiner entre deux Teile
  }
  return { bericht, fehler, ms: Date.now() - t0, gelesen: K.jetzt }
}

/** Tous les Teile et Bauer du dossier, sans registre partagé. */
export async function alleTeile() {
  const dateien = { ...import.meta.glob('./teile/*.js'), ...import.meta.glob('./bauer/*.js') }, aus = [], fehler = []
  for (const [pfad, lade] of Object.entries(dateien)) {
    const m = await lade(), t = m.teil, f = teilFehler(t)
    if (f.length) fehler.push(pfad + ': ' + f.join(', ')); else aus.push(t)
  }
  return { teile: aus, fehler }
}
