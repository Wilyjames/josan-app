// ============================================================
//  QUELLEN · repli pour les vieux Safari (iOS < 16.4) — un motif « lookbehind négatif X, puis R » qui NE SE COMPILE PAS (SyntaxError) devient
//  un objet { test, ersetzen } qui fait la même chose en JS : R est cherché, et une trouvaille à l'index i ne compte que si
//  le texte avant i ne se termine par aucun des X. Sur un navigateur récent, `new RegExp` réussit et ce fichier n'est
//  jamais appelé (comportement identique à l'octet). Seul le lookbehind NÉGATIF à texte fixe en tête du motif est repris
//  (le cas de docs/planspiel-1215/audit/verboten-1215.json) ; tout autre motif illisible → null (comme avant : écarté).
//  PUR : aucun import.
// ============================================================
const KOPF = /^\(\?<!((?:[^()\\[\]?*+|{}^$.]|\\.)*)\)/;
const literal = (x) => x.replace(/\\(.)/g, "$1");

/** Le motif (chaîne) → { test(s), ersetzen(s, durch = "") } ou null s'il n'a pas la forme reprise. */
export function lookbehindErsatz(muster, flags = "") {
  let rest = String(muster == null ? "" : muster);
  const nicht = [];
  for (let m = rest.match(KOPF); m; m = rest.match(KOPF)) { nicht.push(literal(m[1])); rest = rest.slice(m[0].length); }
  if (!nicht.length || /\(\?<[!=]/.test(rest)) return null;
  let R;
  try { R = new RegExp(rest, flags.includes("g") ? flags : `${flags}g`); } catch { return null; }
  const frei = (s, i) => nicht.every((x) => s.slice(Math.max(0, i - x.length), i) !== x);
  /** Les trouvailles retenues, comme le moteur : la plus à gauche, sans recouvrement, une recherche reprend à i + 1 si le
   *  texte qui précède l'interdit. */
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
    source: String(muster), ersatz: true,
    test: (s) => treffer(String(s), false).length > 0,
    ersetzen: (s, durch = "") => {
      const t = String(s);
      let aus = "", ab = 0;
      for (const m of treffer(t, true)) { aus += t.slice(ab, m.index) + durch; ab = m.index + m[0].length; }
      return aus + t.slice(ab);
    },
  };
}
