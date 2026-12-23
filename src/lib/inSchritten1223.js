// 23.12.2026 (C2, vitesse) — UN CALCUL LONG, EN ÉTAPES, SANS LE RÉÉCRIRE.
//  Le calcul est un générateur : `yield` là où l'on peut s'arrêter. `durchziehen` le déroule d'un bloc (les fonctions d'avant, même
//  résultat) ; `inSchritten` le déroule par tranches de `ms`, la main rendue entre deux (un clic, une frappe passent).
export function durchziehen(gen) { let r = gen.next(); while (!r.done) r = gen.next(); return r.value; }

/** → Promise<valeur | undefined> ; `lebt()` faux : arrêt, undefined. Une erreur du calcul sort telle quelle. */
export async function inSchritten(gen, { ms = 40, lebt = () => true, pause = () => new Promise((ok) => setTimeout(ok, 0)), uhr = () => performance.now() } = {}) {
  for (;;) {
    await pause(); if (!lebt()) { gen.return(); return undefined; }
    const bis = uhr() + ms;
    do { const r = gen.next(); if (r.done) return r.value; } while (uhr() < bis);
  }
}
