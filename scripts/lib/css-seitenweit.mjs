// ============================================================
//  Z4 · 23.12.2026 — les règles CSS qui font recalculer le style de TOUTE la page quand un seul élément entre dans l'écran.
//  Pourquoi : dès qu'un élément entre sous un bloc regardé par un `:has()`, le navigateur refait le style de tout ce que visent les règles
//  placées SOUS un `:has()` — toutes ensemble, quel que soit l'écran. Il range chaque règle sous la classe, l'id, l'attribut ou la balise de son
//  DERNIER maillon ; un dernier maillon qui n'en a pas (`>*`, `>:last-child`, `>:nth-child(3)`) vise donc toute la page.
//  Compté sur la Lage (360 × 780, 2 640 éléments) : une seule de ces règles suffit, 2 640 éléments refaits à chaque ajout.
//  Même chose pour une position (`:first-child`, `:nth-…`) dans un maillon AVANT le dernier, quand l'élément entre à côté d'éléments comptés.
//  Que faire : nommer ce que la règle vise, sans changer sa priorité — `>:where(.a,.b)` au lieu de `>*`, `>:where(td,th):first-child` ;
//  ou retirer le `:has()` : `.z:has(>button)>:last-child` = `.z>button:last-child, .z>button~:last-child`.
//  Banc : src/__tests__/css-seitenweit-1223/. Compte sur un écran : scripts/app-start-1223/stil-zahl.mjs (une photo d'écran, puis les règles qui coûtent).
// ============================================================
const ENDE = /[\s>+~]/;
/** Coupe au premier niveau (hors parenthèses, crochets, guillemets) : `trenner(c)` dit où. */
function schneiden(s, trenner) {
  const aus = []; let t = 0, q = "", c = "";
  for (const x of s) {
    if (q) { if (x === q) q = ""; c += x; continue; }
    if (x === '"' || x === "'") { q = x; c += x; continue; }
    if (x === "(" || x === "[") t++; else if (x === ")" || x === "]") t--;
    if (t === 0 && trenner(x)) { if (c.trim()) aus.push(c.trim()); c = ""; continue; }
    c += x;
  }
  if (c.trim()) aus.push(c.trim()); return aus;
}
export const glieder = (sel) => schneiden(sel, (x) => ENDE.test(x));
/** Ce maillon porte-t-il une classe, un id, un attribut ou une balise (ou un `:is()` / `:where()` dont CHAQUE choix en porte) ? */
export function benannt(glied) {
  let rest = "", i = 0; const listen = [];
  while (i < glied.length) {
    const m = /^:(?:is|where|not|has|nth-[a-z-]+|[a-z-]+)\(/.exec(glied.slice(i));
    if (m) { let t = 1, j = i + m[0].length; const a = j; for (; j < glied.length && t; j++) t += glied[j] === "(" ? 1 : glied[j] === ")" ? -1 : 0; if (/^:(is|where)\(/.test(m[0])) listen.push(glied.slice(a, j - 1)); i = j; continue; }
    rest += glied[i++];
  }
  if (/[.#[]/.test(rest) || /^[a-zA-Z&]/.test(rest)) return true;
  return listen.some((l) => schneiden(l, (x) => x === ",").every((s) => benannt(glieder(s).at(-1) || "")));
}
const STELLE = /:(?:nth-|first-|last-|only-)/;
/** null, "has" (chaque ajout sur la page) ou "stelle" (un ajout à côté d'éléments comptés). */
export function seitenweit(sel) {
  const g = glieder(sel); if (g.length < 2 || benannt(g.at(-1))) return null;
  const vor = g.slice(0, -1); return vor.some((x) => x.includes(":has(")) ? "has" : vor.some((x) => STELLE.test(x)) ? "stelle" : null;
}
/** Tous les sélecteurs d'une source (CSS, ou JS qui porte du CSS) → [{ sel, art }]. Un trou `${…}` compte pour une classe. */
export function seitenweiteRegeln(text) {
  let s = text.replace(/\/\*[\s\S]*?\*\//g, ""); s = s.replace(/\$\{\s*[\w.]+\(\s*(["'])((?:(?!\1).)*)\1\s*\)\s*\}/g, (_, q, sel) => schneiden(sel, (x) => x === ",").map((x) => `.LUECKE ${x}`).join(",")); /* un sélecteur passé à une fonction du gabarit */ for (let v = null; v !== s;) { v = s; s = s.replace(/\$\{[^{}]*\}/g, ".LUECKE"); }
  const aus = [];
  for (const m of s.matchAll(/(?<=^|[{};`])([^{};`]*)\{/g)) { const k = m[1].trim(); if (!k || k[0] === "@" || /=>|\/\/|\bfunction\b|\breturn\b/.test(k)) continue;
    for (const sel of schneiden(k, (x) => x === ",")) { const art = seitenweit(sel); if (art) aus.push({ sel: sel.replace(/\s+/g, " "), art }); } }
  return aus;
}
