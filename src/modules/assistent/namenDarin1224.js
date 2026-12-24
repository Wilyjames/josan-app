// Quelles personnes des Stammdaten un texte nomme (nom entier, mot entier) ; avec `ids`, aussi par leur numéro. PUR.
const glatt = (x) => String(x ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const ganz = (text, wort) => { for (let i = text.indexOf(wort); i >= 0; i = text.indexOf(wort, i + 1)) if (!/[\p{L}\p{N}]/u.test(text[i - 1] || " ") && !/[\p{L}\p{N}]/u.test(text[i + wort.length] || " ")) return true; return false; };
export function darin(text, leute, { ids = false } = {}) {
  const t = glatt(text), da = new Set();
  for (const m of leute || []) { const n = glatt(m && m.name); if (n.length > 2 && (ganz(t, n) || (ids && m.id && ganz(t, glatt(m.id))))) da.add(n); }
  return da;
}
