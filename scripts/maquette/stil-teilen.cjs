// Découpe un attribut style="…" en déclarations, sur les « ; » HORS parenthèses et HORS guillemets
// (08.11.2026, B1 — correction demandée par B pour B2 : url(data:image/png;base64,…) restait coupé en deux,
// et le JSX brut sortait invalide). Utilisé dans le navigateur par html-zu-jsx.cjs (source passée à evaluate).
function stilTeilen(s) {
  const out = []; let cur = "", tiefe = 0, quote = null;
  for (const ch of String(s || "")) {
    if (quote) { if (ch === quote) quote = null; cur += ch; continue; }
    if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
    if (ch === "(") tiefe++;
    else if (ch === ")" && tiefe > 0) tiefe--;
    if (ch === ";" && tiefe === 0) { out.push(cur); cur = ""; continue; }
    cur += ch;
  }
  out.push(cur);
  return out.map((d) => d.trim()).filter(Boolean);
}
module.exports = { stilTeilen };
