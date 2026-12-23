// Die Wörter der Stadt: jeder Text der App, bevor er in die Seite geht (Werkstatt: bauer/daten.mjs). Rein.
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '|': '/' }
/** Text für die Seite: ohne HTML-Zeichen, Tausenderpunkt vor Std. und €, Daten als TT.MM.JJJJ, „KW n“ statt 2026-Wnn. */
export const s = (v) => v == null ? '' : String(v).replace(/[&<>"|]/g, (c) => ESC[c]).replace(/\s+/g, ' ').replace(/\b(\d{1,3})(\d{3})(,\d+)? (Std|€)/g, '$1.$2$3 $4').replace(/\b(\d{4})-(\d\d)-(\d\d)\b(?!T)/g, '$3.$2.$1').replace(/\b20\d\d-W0?(\d+)\b/g, 'KW $1').replace(/\b(20\d\d)-(0[1-9]|1[0-2])\b(?!-)/g, '$2/$1').replace(/-&gt;/g, '→').replace(/problem_gemeldet/g, '„Problem gemeldet“').trim()
/** Nur ohne HTML-Zeichen: für Nummern (Auftrag, SAP), die wie ein Datum aussehen können und genau so bleiben müssen. */
export const genau = (v) => v == null ? '' : String(v).replace(/[&<>"|]/g, (c) => ESC[c]).replace(/\s+/g, ' ').trim()
const Z = { ok: 'ok', ja: 'ok', erledigt: 'ok', offen: 'w', wartet: 'w', blockiert: 'x', nein: 'x', ohne: 's', laeuft: 'b' }
/** Zustand der App → Farbe der Stadt: ok, w (wartet), x (blockiert), s (ohne), b (läuft). */
export const zc = (z) => Z[z] || (z ? 'w' : 's')
