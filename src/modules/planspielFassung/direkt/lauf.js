// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT (23.12.2026) — le socle commun.
//  Contrat : bus `reprise/plan-1217`, docs/plan-1217/planspiel-direkt-1223/CONTRAT-DIRECT-1223.md
//
//  Un TEIL est un petit module : il dit ce qu'il lui faut, ce qu'il livre et les tables dont il dépend, puis il calcule.
//    export const teil = { name, braucht: ['Q'], liefert: ['BAU'], tabellen: ['schichten'], async rechne(K) { return { BAU: … } } }
//  `gern` (facultatif) : ce qu'il prend s'il est là. Calculé avant lui, recalculé avec lui, mais son absence ne l'arrête pas : il dit lui-même ce qui manque.
//  Un BAUER a la même forme ; il livre un morceau des données de la page (D1, D2, Z_kern, Z_kom …).
//  Personne n'inscrit son module à la main : les dossiers `teile/` et `bauer/` sont lus d'un coup (aucun fichier partagé, aucun conflit).
//
//  Règles tenues ici :
//   . un Teil qui échoue n'arrête pas les autres ; ce qui dépend de lui est « ausgelassen », avec la raison, jamais remplacé par un faux zéro ;
//   . après un changement dans une table, seuls les Teile concernés et ceux qui en dépendent sont recalculés ;
//   . un Teil a un délai maximum (`maxMs`, 60 s si rien n'est dit) : passé ce délai il est « nicht gelesen », le reste continue ;
//   . entre deux Teile le navigateur reprend la main ; ce qui bloque l'écran est mesuré (`stau`, en ms) et nommé ;
//   . `allein: true` : ce Teil change un état partagé de l'app (session, profil), rien ne tourne à côté de lui ;
//   . une seule heure de lecture par passage (K.jetzt) : aucune constante de date dans un Teil.
// ============================================================
import { durchatmen } from './kontext.js'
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

/**
 * Une table déclarée par un Teil et une table changée se touchent-elles ? Le magasin clé/valeur se nomme aussi clé par clé :
 * « app_state#state:conf2 » (une clé), « app_state#state:dt_* » (une famille), « app_state » (toutes). Le changement dit de même ce qu'il sait.
 */
export function trifft(erklaert, geaendert) {
  if (erklaert === geaendert) return true
  const [t1, k1] = String(erklaert).split(/#(.*)/s), [t2, k2] = String(geaendert).split(/#(.*)/s)
  if (t1 !== t2) return false
  if (k1 === undefined || k2 === undefined) return true
  return k1.endsWith('*') ? k2.startsWith(k1.slice(0, -1)) : k1 === k2
}
/** Les Teile touchés par un changement dans ces tables, avec tout ce qui en dépend. */
export function betroffen(teile, tabellen) {
  const tab = [...tabellen], { folge } = ordnen(teile), neu = new Set(), namen = new Set()
  for (const t of folge) if (L(t.tabellen).some((x) => tab.some((y) => trifft(x, y))) || [...L(t.braucht), ...L(t.gern)].some((b) => neu.has(b))) { namen.add(t.name); for (const w of t.liefert) neu.add(w) }
  return namen
}

export const TEIL_MAX_MS = 60000
const mitFrist = (p, ms, steuer) => { let uhr; return Promise.race([p, new Promise((_, nein) => { uhr = setTimeout(() => { const e = new Error(`Zeit überschritten (${Math.round(ms / 100) / 10} s)`); steuer.abort(e); nein(e) }, ms) })]).finally(() => clearTimeout(uhr)) }

/**
 * Un passage. `K` est le contexte (voir kontext.js) ; les résultats y restent sous leur nom (K.werte.BAU, et K.BAU en lecture).
 * `nur` : un Set de noms (betroffen) ; les autres gardent leur dernière valeur, avec l'heure de leur lecture (K.zeiten).
 * `gleichzeitig` : combien de Teile indépendants attendent le réseau en même temps ; `abbruch` : un AbortSignal qui arrête le passage.
 * Un Teil reçoit (K, { signal }) : le signal tombe quand son délai est passé ou le passage arrêté.
 * Rend le compte rendu : par Teil { name, zustand, ms, stau, grund }, zustand = 'fertig' | 'fehler' | 'gesperrt' (pas le droit) |
 * 'ausgelassen' (il lui manque un résultat) | 'behalten' | 'abgebrochen'.
 */
export async function laufen(K, teile, { nur = null, melde = null, atmen = durchatmen, maxMs = TEIL_MAX_MS, gleichzeitig = 1, abbruch = null } = {}) {
  const { folge, fehler, von } = ordnen(teile), bericht = [], t0 = Date.now(), offen = [...folge], laeuft = new Map(), fertig = new Set()
  const setz = (t, e) => { const z = { name: t.name, ...e }; bericht.push(z); if (melde) try { melde(z, t) } catch { /* l'écran ne casse pas la lecture */ } }
  // l'ancienne valeur ne passe pas pour une lecture fraîche : elle est retirée, gardée à part avec SON heure
  const weg = (t) => { for (const w of t.liefert) if (K.werte.has(w)) { K.letzte.set(w, { wert: K.werte.get(w), gelesen: K.zeiten.get(w) ?? null }); K.werte.delete(w); K.zeiten.delete(w) } }
  const zu = () => !!(abbruch && abbruch.aborted)
  // l'écran est-il figé ? un battement toutes les 25 ms ; le plus long silence est compté aux Teile qui tournaient
  let schlag = Date.now(); const stauen = () => { const n = Date.now(), s = n - schlag - 25; schlag = n; if (s > 0) for (const m of laeuft.values()) m.stau = Math.max(m.stau, s) }
  const puls = setInterval(stauen, 25)
  const einer = async (t, m) => {
    const t1 = Date.now(), steuer = new AbortController(), ende = () => steuer.abort(abbruch.reason); if (abbruch) abbruch.addEventListener('abort', ende, { once: true })
    try {
      const r = (await mitFrist(Promise.resolve().then(() => t.rechne(K, { signal: steuer.signal })), t.maxMs || maxMs, steuer)) || {}
      if (zu()) { setz(t, { zustand: 'abgebrochen', ms: Date.now() - t1 }); return }
      const leer = t.liefert.filter((w) => r[w] === undefined)
      if (leer.length) throw new Error('nicht geliefert: ' + leer.join(', '))
      for (const w of t.liefert) { K.werte.set(w, r[w]); K.zeiten.set(w, K.jetzt); K.letzte.delete(w) }
      stauen(); setz(t, { zustand: 'fertig', ms: Date.now() - t1, stau: m.stau })
    } catch (e) {
      stauen(); if (zu()) { setz(t, { zustand: 'abgebrochen', ms: Date.now() - t1 }); return }
      weg(t); setz(t, { zustand: e && e.gesperrt ? 'gesperrt' : 'fehler', ms: Date.now() - t1, stau: m.stau, grund: String((e && e.message) || e).slice(0, 200) })
    } finally { if (abbruch) abbruch.removeEventListener('abort', ende) }
  }
  const bereit = (t) => [...L(t.braucht), ...L(t.gern)].every((b) => { const v = von.get(b); return !v || v === t || fertig.has(v) })
  const nehmen = (t) => {
    offen.splice(offen.indexOf(t), 1)
    if (nur && !nur.has(t.name) && L(t.liefert).every((w) => K.werte.has(w))) { setz(t, { zustand: 'behalten', ms: 0 }); fertig.add(t); return false }
    const fehlt = L(t.braucht).filter((b) => !K.werte.has(b))
    if (fehlt.length) { weg(t); setz(t, { zustand: 'ausgelassen', ms: 0, grund: 'es fehlt ' + fehlt.join(', ') }); fertig.add(t); return false }
    const m = { stau: 0, allein: !!t.allein }; laeuft.set(t, m); m.p = einer(t, m).then(() => { laeuft.delete(t); fertig.add(t) }); return true
  }
  try {
    while (offen.length || laeuft.size) {
      if (zu()) { for (const t of offen.splice(0)) setz(t, { zustand: 'abgebrochen', ms: 0 }); break }
      while (laeuft.size < Math.max(1, gleichzeitig) && ![...laeuft.values()].some((m) => m.allein)) {
        // un cercle ne bloque pas la chaîne : sans rien de prêt ni en route, le premier est pris, et il lui manquera son besoin
        const t = offen.find((x) => bereit(x) && !(x.allein && laeuft.size)) || (!laeuft.size ? offen[0] : null)
        if (!t) break; nehmen(t)
      }
      if (laeuft.size) await Promise.race([...laeuft.values()].map((m) => m.p))
      if (atmen) await atmen()   // laisse le navigateur dessiner entre deux Teile
    }
  } finally { clearInterval(puls) }
  return { bericht, fehler, ms: Date.now() - t0, gelesen: K.jetzt, abgebrochen: zu() }
}

/** Tous les Teile et Bauer du dossier, sans registre partagé. */
export async function alleTeile() {
  const dateien = { ...import.meta.glob('./teile/*.js'), ...import.meta.glob('./bauer/*.js') }, aus = [], fehler = []
  for (const [pfad, lade] of Object.entries(dateien)) {
    const m = await lade(), t = m.teil, f = teilFehler(t)
    if (f.length) fehler.push(pfad + ': ' + f.join(', ')); else aus.push(t)
  }
  return { teile: aus.sort((a, b) => (a.name < b.name ? -1 : 1)), fehler }
}
