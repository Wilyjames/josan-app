// K11 · 23.12.2026 — deux endroits du même écran demandent le même calcul dans le même dessin : il se fait une fois.
// La valeur ne sert que `ms` millisecondes et seulement à la fonction rendue ici (créée à chaque dessin) : le dessin suivant recalcule.
export function einmalKurz(rechnen, ms = 2000, jetzt = () => Date.now()) {
  let am = -Infinity, wert;
  return () => { const t = jetzt(); if (t - am >= ms || t < am) { wert = rechnen(); am = jetzt(); } return wert; };
}
