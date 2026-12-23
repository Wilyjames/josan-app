// PLANSPIEL-FASSUNG, DIRECT : deux résultats disent-ils la même chose ? Vrai seulement si c'est sûr ; dans le doute, faux (et l'on recalcule).
// `egal` : les chemins exacts sans portée (l'heure de la lecture elle-même), par exemple ['Q.leitstand.stand'] ; jamais un nom de champ seul : « stand »
// veut aussi dire « erledigt ». Map, Set, Date et cercles compris ; deux fonctions ne sont égales que si c'est la même.
export function gleicherWert(a, b, egal = null, weg = '', da = new Map()) {
  if (Object.is(a, b)) return true
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false
  if (da.get(a) === b) return true
  da.set(a, b)
  const pa = Object.getPrototypeOf(a); if (pa !== Object.getPrototypeOf(b)) return false
  if (Array.isArray(a)) { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (!gleicherWert(a[i], b[i], null, '', da)) return false; return true }
  if (a instanceof Date) return a.getTime() === b.getTime()
  if (a instanceof Map) { if (a.size !== b.size) return false; const ib = b.entries(); for (const [k, v] of a) { const [l, w] = ib.next().value; if (!gleicherWert(k, l, null, '', da) || !gleicherWert(v, w, null, '', da)) return false } return true }
  if (a instanceof Set) { if (a.size !== b.size) return false; const ib = b.values(); for (const v of a) if (!gleicherWert(v, ib.next().value, null, '', da)) return false; return true }
  if (pa !== Object.prototype && pa !== null) return false
  const ka = Object.keys(a), hier = egal && egal.length ? egal : null; if (ka.length !== Object.keys(b).length) return false
  for (const k of ka) {
    if (!Object.prototype.hasOwnProperty.call(b, k)) return false
    const p = hier ? `${weg}.${k}` : ''; if (hier && hier.includes(p)) continue
    // les chemins ne se suivent que là où l'un d'eux peut encore passer
    if (!gleicherWert(a[k], b[k], hier && hier.some((x) => x.startsWith(p + '.')) ? hier : null, p, da)) return false
  }
  return true
}
