// ============================================================
//  lib/vorErsatz.js — C2 (19.12.2026, BESOIN lookbehind-gen 01), posé par la fenêtre P dans un fichier à lui
//  (lookbehindErsatz.js reste inchangé). PUR.
// ============================================================
// ── C2 (19.12.2026, BESOIN lookbehind-gen 01) — motif SANS lookbehind « (?<vor>P)R » écrit par
//    scripts/planspiel-1215/ohne-lookbehind.cjs : P (groupe nommé, compilable partout) décrit « ce qui précède n'est
//    pas interdit » en CONSOMMANT des caractères. Pour .test c'est égal au lookbehind d'origine ; pour un remplacement,
//    non (le caractère d'avant partirait). Ici : R est cherché, une trouvaille à l'index i ne compte que si le texte
//    avant i se TERMINE par P (vérifié, jamais consommé) — même résultat que le motif d'origine « lookbehind négatif X, puis R ».
//    Un motif d'une autre forme → null.
const VOR = "(?<vor>";
/** L'index de la parenthèse qui ferme le groupe ouvert en 0 (échappements et classes [...] sautés), ou -1. */
function gruppenEnde(m) {
  let tiefe = 0, klasse = false;
  for (let i = 0; i < m.length; i++) {
    const c = m[i];
    if (c === "\\") { i++; continue; }
    if (klasse) { if (c === "]") klasse = false; continue; }
    if (c === "[") { klasse = true; continue; }
    if (c === "(") tiefe++;
    else if (c === ")" && --tiefe === 0) return i;
  }
  return -1;
}
/** Le motif « (?<vor>P)R » → { test(s), ersetzen(s, durch = "") } ou null. */
export function vorErsatz(muster, flags = "") {
  const q = String(muster == null ? "" : muster);
  if (!q.startsWith(VOR)) return null;
  const e = gruppenEnde(q);
  if (e < 0) return null;
  let R, P;
  try { R = new RegExp(q.slice(e + 1), flags.includes("g") ? flags : `${flags}g`); P = new RegExp(`(?:${q.slice(VOR.length, e)})$`); } catch { return null; }
  const frei = (s, i) => P.test(s.slice(0, i));
  function treffer(s, alle) {
    const out = [];
    let pos = 0;
    while (pos <= s.length) {
      R.lastIndex = pos;
      const m = R.exec(s);
      if (!m) break;
      if (!frei(s, m.index)) { pos = m.index + 1; continue; }
      out.push(m);
      if (!alle) break;
      pos = m[0].length ? m.index + m[0].length : m.index + 1;
    }
    return out;
  }
  return {
    source: q, ersatz: true,
    test: (s) => treffer(String(s), false).length > 0,
    ersetzen: (s, durch = "") => {
      const t = String(s);
      let aus = "", ab = 0;
      for (const m of treffer(t, true)) { aus += t.slice(ab, m.index) + durch; ab = m.index + m[0].length; }
      return aus + t.slice(ab);
    },
  };
}
