// En-tête optionnel (mitKopf) de Tank et Material : les vraies valeurs, plus celles de la maquette (« Mo., 09.11.2026 », « 5 », « 13 »).
/** « Mo., 09.11.2026 » : le jour de Berlin. */
export function kopfDatum(jetzt = new Date()) {
  const d = jetzt instanceof Date && !isNaN(jetzt.getTime()) ? jetzt : new Date();
  const o = { timeZone: "Europe/Berlin" };
  return d.toLocaleDateString("de-DE", { ...o, weekday: "short" }).replace(/\.?$/, ".") + ", " + d.toLocaleDateString("de-DE", { ...o, day: "2-digit", month: "2-digit", year: "numeric" });
}
/** Les initiales du nom (deux lettres au plus) ; sans nom : rien. */
export function kopfKuerzel(name) {
  const teile = String(name ?? "").trim().split(/[\s-]+/).filter(Boolean);
  if (!teile.length) return "";
  const erst = [...teile[0]][0] || "", letzt = teile.length > 1 ? [...teile[teile.length - 1]][0] || "" : "";
  return (erst + letzt).toUpperCase();
}
/** Le compteur de la cloche : un entier > 0, plafonné « 99+ » ; sinon rien (pas de pastille). */
export function kopfGlocke(zahl) {
  const n = Math.floor(Number(zahl));
  return Number.isFinite(n) && n > 0 ? (n > 99 ? "99+" : String(n)) : "";
}
