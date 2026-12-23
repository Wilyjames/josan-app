// Script d'origine : ausfuhr/f/b1.js. Le fil d'un objet : « was hängt woran » (AB) et « toucher un objet allume le reste » (GR), les modèles de l'app.
// Le script montrait en plus deux exemples choisis à la main (un véhicule, une Schicht) ; ici FADEN les trouve par règle, pour chaque sorte d'objet.
const L = (x) => (Array.isArray(x) ? x : [])

/** Par sorte d'objet : { zahl, bsp } ; bsp = l'objet auquel tiennent le plus d'autres (à égalité : le premier par id). Rien = pas d'exemple, jamais inventé. */
export function fadenArten(graph) {
  const aus = {}
  for (const d of graph.dinge.values()) {
    const n = (graph.nachbarn.get(d.id) || new Map()).size, a = (aus[d.art] ||= { zahl: 0, bsp: null, n: -1 })
    a.zahl += 1
    if (n > a.n || (n === a.n && d.id < a.bsp)) { a.bsp = d.id; a.n = n }
  }
  return Object.fromEntries(Object.entries(aus).map(([k, a]) => [k, { zahl: a.zahl, bsp: a.n > 0 ? a.bsp : null }]))
}

export const teil = {
  name: 'faden', braucht: ['GRAPH'], liefert: ['AB', 'GR', 'FADEN'], tabellen: [],
  async rechne(K) {
    const [AB, GR] = await Promise.all([import('../../../planspiel1215/host/plan1222/dinge/abhaengigkeiten.js'), import('../../../planspiel1215/host/plan1222/dinge/graph.js')])
    const arten = fadenArten(K.GRAPH)
    const je = Object.fromEntries(Object.entries(arten).map(([art, a]) => [art, a.bsp && { ding: a.bsp, abhaengig: AB.abhaengigkeitenVon(K.GRAPH, a.bsp), licht: GR.anleuchten(K.GRAPH, a.bsp) }]))
    return { AB, GR, FADEN: { arten, je, konflikte: L(K.GRAPH.geteilt).filter((g) => g.konflikt).length } }
  },
}
