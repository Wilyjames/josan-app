// 25.12.2026 — FONCTIONS-2 : die Rechnung zu components/DiktatPruefen.jsx (die unsicheren Wörter eines Diktats). PUR, bis auf das Markieren im Feld.
/** Das Wort im Feld markieren : das letzte Vorkommen des diktierten Stücks zählt, dort steht das eben Gesprochene. */
export function imFeldMarkieren(feldId, text, ab, wort) {
  const el = feldId && typeof feldId === "object" ? feldId : feldId && typeof document !== "undefined" ? document.getElementById(feldId) : null; if (!el || typeof el.value !== "string") return false;
  const von = el.value.lastIndexOf(text), s = von >= 0 ? von + ab : el.value.lastIndexOf(wort); if (s < 0 || el.value.slice(s, s + wort.length) !== wort) return false;
  el.focus(); el.setSelectionRange(s, s + wort.length); return true;
}
/** [{ t, ab, frag }] : der Text in Stücken ; `frag` : bitte nachsehen. */
export function stueckeVon(text, unsicher) {
  const U = new Set(unsicher.flatMap((x) => String(x).toLowerCase().split(/\s+/)));
  return [...String(text).matchAll(/[\p{L}\p{N}-]+|[^\p{L}\p{N}-]+/gu)].map((m) => ({ t: m[0], ab: m.index, frag: U.has(m[0].toLowerCase()) }));
}
