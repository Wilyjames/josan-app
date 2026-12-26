// A6 · 26.12.2026 — die Zahlen der alten « sieben Dimensionen » neben denen von « So denkt Wily mit ». Zwei Zahlen dürfen verschieden sein, wenn jede sagt, was sie zählt. PUR.
import { OHNE_ZAHL } from "../../lib/smart/lage.js";
import { DIMENSION } from "../../lib/smart/dimensionen.js";

/** Was die alte Zahl zählt ; dieselben Worte wie in ihrem « Warum? » (lib/smart/herkunft.js). Der Assistent zählt oben und unten dasselbe. */
export const ZWEITE = Object.freeze({
  [DIMENSION.ZWILLING]: "Gespeicherte Varianten", [DIMENSION.KETTE]: "Laufende Ketten im ganzen Betrieb", [DIMENSION.ERFAHRUNG]: "Gelernte Lektionen",
  [DIMENSION.KOMPASS]: "Fälle", [DIMENSION.VORSCHAU]: "Fälle", [DIMENSION.RADAR]: "Fälle",
});
/** Eigene Quelle : sie steht immer da, auch gleich groß oder nicht gemessen. Die anderen zählen dieselbe Liste in Fällen statt Zeilen : nur, wenn es etwas anderes ist. */
const EIGEN = new Set([DIMENSION.ZWILLING, DIMENSION.KETTE]);
const leer = (n) => n === null || n === undefined;

export function zweiteZahl(d, alt) {
  const wort = ZWEITE[d.id];
  if (!alt || !wort) return null;
  if (leer(alt.zahl)) return EIGEN.has(d.id) ? { wort, zahl: null, grund: alt.grund || null } : null;
  if (!EIGEN.has(d.id) && leer(d.zahl)) return null;   // « nicht gelesen » oben : die alte 0 darunter wäre eine falsche Entwarnung
  return !EIGEN.has(d.id) && alt.zahl === d.zahl ? null : { wort, zahl: alt.zahl, grund: null };
}

const FILE = new Set([DIMENSION.KOMPASS, DIMENSION.VORSCHAU, DIMENSION.RADAR]);
/** Warum die Zahl oben fehlt. Eine Regel, die niemand gelesen hat, nennt sich selbst (`ungelesen`). */
export function grundVon(d, alt, gelesen) {
  if (!leer(d.zahl)) return null;
  if (FILE.has(d.id)) return !gelesen ? OHNE_ZAHL.FILE_NICHT_GELESEN : d.ungelesen.length ? null : OHNE_ZAHL.QUELLE_NICHT_GELESEN;
  return !EIGEN.has(d.id) && alt && alt.grund ? alt.grund : OHNE_ZAHL.QUELLE_NICHT_GELESEN;
}

/** « Warum? » erklärt die Zahl, neben der es steht : Zwilling und Kette ihre eigene Quelle, sonst die Zahl oben. */
export const herkunftLage = (d, lage, gelesen) => (EIGEN.has(d.id) ? lage : { gelesen, dimensionen: lage.dimensionen.map((x) => (x.id === d.id ? { ...x, zahl: d.zahl, grund: grundVon(d, x, gelesen) } : x)) });
