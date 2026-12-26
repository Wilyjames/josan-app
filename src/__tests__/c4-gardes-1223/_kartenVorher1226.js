// CSS-BUERO (26.12.2026) — lange Listen am Telefon : ab fünf Zeilen gleitet die Tabelle, statt eine Karte je Zeile zu stapeln (`gleitTabelle1226.js`).
// Die Bänke, die Datei oder Markup mit einem früheren Stand vergleichen, nehmen genau das hier wortgleich zurück ; jede andere Abweichung bleibt rot.
const IMPORTE = /import \{ karten \} from "[./]+gemeinsam\/gleitTabelle1226\.js"; |import "\.\.\/runde(?:Fp|Lohn|Uk)1226\.css"; /g;

/** Quelltext : `className={"tbl" + karten(n)}` → `className="tbl tbl-karten"`. */
export const vorKarten = (src) => src.replace(IMPORTE, "")
  .replace(/className=\{"(tbl|table-scroll)" \+ karten\([^()]*\)\}/g, 'className="$1 tbl-karten"')
  .replace(/className=\{"tbl" \+ karten\([^()]*\) \+ "([^"]*)"/g, (_, rest) => `className={"tbl tbl-karten${rest}"`)
  .replace(/className=\{"(tbl tbl-karten[^"]*)"\}/g, 'className="$1"');

/** Gerendertes Markup : gleitende Tabelle → Kartentabelle. */
export const vorGleit = (html) => html.replace(/ gleit-tbl( gleit-schmal)?(?=[ "])/g, " tbl-karten");
