// Un calcul long rend la main à l'écran entre deux morceaux. Ne change aucun résultat : seulement le moment.
const MORCEAU_MS = 40
/** → `luft()` : attend un tour du navigateur si le morceau en cours a déjà duré ; au premier appel, toujours (ce qui précède ne nous appartient pas). */
export function atem({ jetzt = () => performance.now(), morceau = MORCEAU_MS } = {}) {
  let seit = -Infinity
  return async () => { if (jetzt() - seit < morceau) return; await new Promise((ok) => setTimeout(ok, 0)); seit = jetzt() }
}
