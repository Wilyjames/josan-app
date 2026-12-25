// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT : LA PREMIÈRE OUVERTURE EN DEUX TEMPS (C2-PLAN-BILD, 23.12.2026).
//  Sans lecture d'avant, la page attendait 71 Teile. La ville se dessine avec dix d'entre eux :
//   ① D1, D2 et Z_kern avec ce qu'il leur faut ; dans `bau`, seulement les maisons rapides (teile/bau.js#FRUEH) ; la page s'ouvre ;
//   ② le même passage continue (même contexte, même heure, même fenêtre de lecture) : tout le reste, puis la page reçoit l'ensemble.
//  Ce qui n'est pas encore là est nommé « wird gelesen », jamais 0. Rien de ① n'est rangé comme « dernière lecture ».
//  Seulement au premier passage. Une lecture d'avant est à l'écran (WIEDER) : ① ne calcule que les maisons, mais toutes ; l'hôte les pose sous le reste de
//  l'ancienne lecture, qui garde son heure (host/plaetze.js).
// ============================================================
import { SAGT, TEIL_WORT } from './nichtGelesen.js'

export const WIRD = 'wird gelesen'
/** Le signal du deuxième temps : seul `bau` l'écoute ; les autres Teile sont calculés parce qu'ils n'ont pas encore de valeur, ou parce qu'un besoin a changé. */
export const REST = 'oeffnen:rest'
/** Réouverture : la dernière lecture est à l'écran. */
export const WIEDER = 'wieder'
/** Ce que la page exige pour s'ouvrir (host/protokoll.js#startFehlt), et ce qui rend la ville juste sans la retarder. */
export const PFLICHT = Object.freeze(['D1', 'D2', 'Z_kern']), DAZU = Object.freeze(['AS', 'SAKRA', 'LEIT', 'BSALT'])
/** Les boutons de chaque fenêtre viennent avec la ville (COORD2, 25.12.2026 : 17 à 25 s de fenêtres sans bouton à chaque démarrage). Le Bauer ne lit rien. Pas à la réouverture : ses numéros sont ceux de la ville neuve, l'hôte garde alors les rangs de l'ancienne (host/plaetze.js) et ses boutons sont déjà là. */
export const DAZU_KNOPF = Object.freeze(['Z_loesen'])
/** La question d'un métier est sur son premier écran : sa réponse vient avec la ville, pas après les 70 Teile (Quality Manager : une lecture courte et 5 ms de calcul). */
export const DAZU_PROFIL = Object.freeze({ qm: Object.freeze(['QM']) })

/** Les Teile du premier temps, besoins compris ; [] si l'un des trois blocs n'a pas de livreur. */
export function ersteTeile(teile, wie = true, profil = null) {
  const von = new Map(teile.flatMap((t) => t.liefert.map((w) => [w, t]))), da = new Set()
  const geh = (w) => { const t = von.get(w); if (!t || da.has(t)) return; da.add(t); for (const b of t.braucht || []) geh(b) }
  const pflicht = wie === WIEDER ? ['D1'] : PFLICHT; if (!pflicht.every((w) => von.has(w))) return []
  for (const w of [...pflicht, ...DAZU, ...(wie !== WIEDER ? DAZU_KNOPF : []), ...((wie !== WIEDER && DAZU_PROFIL[profil]) || [])]) geh(w)
  return teile.filter((t) => da.has(t))
}
/** La ville n'attend pas une réponse de métier lente : ses besoins à elle seule partent à côté (lauf.js#danach) ; une seconde après tout le reste, ils passent au second temps. */
export function ohneWarten(erste, teile, wie = true) {
  const stadt = ersteTeile(teile, wie)
  return erste.map((t) => { if (stadt.includes(t) || t.danach) return t; let p = null; return { ...t, danach: (K, o) => (p = t.rechne(K, o || {})), rechne: (K, o) => p || t.rechne(K, o) } })
}
/** Ce que la page doit nommer après le premier temps : [{ was, grund }], chaque mot une fois. `erste` : ce qui a déjà tourné. */
export function nochOffen(teile, erste, wie = true) {
  const l = teile.filter((t) => !erste.includes(t)).flatMap((t) => { const w = t.liefert.map((x) => SAGT[x]).filter(Boolean).map((x) => x[0]); return w.length ? w : TEIL_WORT[t.name] ? [TEIL_WORT[t.name]] : [] })
  return [...new Set([...(wie !== WIEDER && erste.some((t) => t.name === 'bau') ? ['Finanzen und Projekte'] : []), ...l])].map((was) => ({ was, grund: WIRD }))
}
/** Ce qui passe après le reste (lauf.js#danach) : [{ was, grund, gelesen? }]. `werte`, `zeiten` : une valeur de tout à l'heure est encore là, avec son heure. */
export const GRUND_NEU = 'wird nachgerechnet'
export const nochSpaet = (teile, namen, K) => [...new Map(teile.filter((t) => namen.includes(t.name)).map((t) => { const am = t.liefert.map((w) => (K.werte.has(w) ? K.zeiten.get(w) : null)).find((x) => x != null) ?? null, was = TEIL_WORT[t.name] || 'weitere Angaben'; return [was, am == null ? { was, grund: WIRD } : { was, grund: GRUND_NEU, gelesen: am }] })).values()]
/** Les deux temps d'un passage n'ont qu'un compte rendu : « behalten » au second reprend l'état du premier. */
export function berichtEins(a, b) { const vor = new Map(a.map((e) => [e.name, e])); return b.map((e) => (e.zustand === 'behalten' && vor.has(e.name) ? vor.get(e.name) : e)) }
