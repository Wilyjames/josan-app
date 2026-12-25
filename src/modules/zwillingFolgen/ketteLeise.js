// 25.12.2026 (MA-TELEFON, Lot 29) · « Genehmigen und Ersatz übernehmen » ist EIN Druck : während die Kette läuft, reden ihre Zwischenschritte nicht (« Einsatzleitung muss freigeben » stand neben « Arvid eingesetzt »).
// Was verschwiegen wurde, ist gemerkt : kommt der Ersatz nicht zustande, wird es doch gesagt. Fehler und Fehlendes werden nie verschwiegen. PUR, nur im Speicher.
const LEISE = new Map(), BIS_MS = 120000;
export function leiseAn(id, jetzt = Date.now()) { if (id != null) LEISE.set(String(id), { seit: jetzt, l: [] }); }
/** → true : der Satz ist gemerkt, der Schirm schweigt. */
export function leiseMerken(id, text, art, jetzt = Date.now()) { const x = LEISE.get(String(id)); if (!x || jetzt - x.seit > BIS_MS) return false; x.l.push([text, art]); return true; }
/** Die Kette ist zu Ende. → die verschwiegenen Sätze [[text, art]] */
export function leiseAus(id) { const x = LEISE.get(String(id)); LEISE.delete(String(id)); return x ? x.l : []; }
