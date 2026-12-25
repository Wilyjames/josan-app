// TEAM IN DER STADT · DER ECHTE TEAM-SCHIRM, SO SCHMAL WIE EIN TELEFON (JUMEAU-2, 25.12.2026). Seine Regeln fragen nach der Breite des FENSTERS ; hier steht er in einer Spalte daneben.
// Solange die Spalte offen ist, bekommen genau die @media-Blöcke, die nur Team meinen, das Urteil für die Spalte statt für das Fenster ; beim Schließen das alte zurück. Kein zweites Stilblatt, keine Kopie.
// Die Spalte trägt das Nachtkleid der Stadt (data-theme=dark an ihr) ; die Regeln « nur am hellen Tag » (html:not([data-theme=dark])) schauen aber auf die ganze App und ruhen darum so lange für Team.
const TEAM = /\.teamapp|#komm-maquette|\.km-|\[data-komm/, MASS = /\((min|max)-(width|height):\s*([\d.]+)(px|rem|em)\)/g, BEREICH = /\((width|height)\s*([<>])=\s*([\d.]+)(px|rem|em)\)/g;   // der Bau schreibt (width<=720px) statt (max-width: 720px)
/** Rein : gilt diese Bedingung in einem Fenster von b × h ? null : sie fragt (auch) nach anderem, dann bleibt sie, wie sie ist. */
export function gilt(text, b, h, rem = 16) {
  const klar = String(text).replace(BEREICH, (_, w, z, n, e) => `(${z === "<" ? "max" : "min"}-${w}: ${n}${e})`); let fremd = false; const teile = klar.split(",").map((t) => { const rest = t.replace(MASS, "").replace(/\band\b|\bscreen\b|\ball\b|\bonly\b/g, "").trim(); if (rest) fremd = true; return [...t.matchAll(MASS)].every(([, m, w, n, e]) => { const g = Number(n) * (e === "px" ? 1 : rem), ist = w === "width" ? b : h; return m === "min" ? ist >= g : ist <= g; }); });
  return fremd || !/-(width|height)/.test(klar) ? null : teile.some(Boolean);
}
const nurTeam = (r) => { const l = Array.from(r.cssRules); return l.length > 0 && l.every((x) => (x.selectorText ? x.selectorText.split(/,(?![^(]*\))/).every((s) => TEAM.test(s)) : x.cssRules ? nurTeam(x) : false)); };
const TAG = /html:not\(\[data-theme="?dark"?\]\)/g;
/** Rein : dieselbe Regel, die für Team niemanden mehr trifft ; null, wenn sie nicht (nur) Team am Tag meint. */
export const tagRuht = (wahl) => (TAG.test(wahl) && ((TAG.lastIndex = 0), true) && String(wahl).split(/,(?![^(]*\))/).every((s) => TEAM.test(s)) ? wahl.replace(TAG, "html[data-ts-tag]") : null);
/** @returns der Weg zurück */
export function schmalStellen(b, h, doc = document) {
  const alt = [], gehe = (l) => { for (const r of l) { if (r.media && r.cssRules && r.media.mediaText !== undefined && !r.href) { const g = nurTeam(r) ? gilt(r.media.mediaText, b, h) : null; if (g !== null) { alt.push([r, r.media.mediaText]); r.media.mediaText = g ? "all" : "not all"; continue; } } if (r.selectorText) { const w = tagRuht(r.selectorText); if (w) { alt.push([r, null, r.selectorText]); r.selectorText = w; } } if (r.cssRules) gehe(r.cssRules); } };
  for (const s of doc.styleSheets) try { gehe(s.cssRules); } catch { /* ein fremdes Blatt : es meint Team nicht */ }
  return () => { for (const [r, t, w] of alt) try { if (w) r.selectorText = w; else r.media.mediaText = t; } catch { /* das Blatt ist schon weg */ } };
}
