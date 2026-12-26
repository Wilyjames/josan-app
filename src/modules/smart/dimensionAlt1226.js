// A6 · 26.12.2026 — die Zahlen der alten « sieben Dimensionen » neben denen von « So denkt Wily mit ». Zwei Zahlen dürfen verschieden sein, wenn jede sagt, was sie zählt. PUR.
import { OHNE_ZAHL } from "../../lib/smart/lage.js";
import { DIMENSION } from "../../lib/smart/dimensionen.js";

/** CSS-BUERO 26.12 : in der geschlossenen Zeile höchstens eine kurze Wortgruppe ; der ganze Satz der Dimension steht nach dem Aufklappen. */
export const KURZ = Object.freeze({
  [DIMENSION.ZWILLING]: "was wäre, wenn", [DIMENSION.VORSCHAU]: "bald fällig", [DIMENSION.ASSISTENT]: "auf dein Ja", [DIMENSION.ERFAHRUNG]: "zum Planen",
  [DIMENSION.KOMPASS]: "dein Teil", [DIMENSION.KETTE]: "nach einem Ja", [DIMENSION.RADAR]: "was Prüfer fänden",
});
/** Das Zeichen, gezeichnet wie im Menü (LinienIcon) statt als Emoji. */
export const ZEICHEN = Object.freeze({ zwilling: "box", vorschau: "auge", assistent: "chat", erfahrung: "verlauf", kompass: "ziel", kette: "link", radar: "schild" });
/** Was die alte Zahl zählt, kurz ; ihr « Warum? » (lib/smart/herkunft.js) nennt die Quelle mit vollem Namen. Der Assistent zählt oben und unten dasselbe. */
export const ZWEITE = Object.freeze({
  [DIMENSION.ZWILLING]: ["Variante", "Varianten"], [DIMENSION.KETTE]: ["im Betrieb", "im Betrieb"], [DIMENSION.ERFAHRUNG]: ["Lektion", "Lektionen"],
  [DIMENSION.KOMPASS]: ["Fall", "Fälle"], [DIMENSION.VORSCHAU]: ["Fall", "Fälle"], [DIMENSION.RADAR]: ["Fall", "Fälle"],
});
/** Eigene Quelle : sie steht immer da, auch gleich groß oder nicht gemessen. Die anderen zählen dieselbe Liste in Fällen statt Zeilen : nur, wenn es etwas anderes ist. */
const EIGEN = new Set([DIMENSION.ZWILLING, DIMENSION.KETTE]);
const leer = (n) => n === null || n === undefined;

export function zweiteZahl(d, alt) {
  if (!alt || !ZWEITE[d.id]) return null;
  const wort = ZWEITE[d.id][alt.zahl === 1 ? 0 : 1];
  if (leer(alt.zahl)) return EIGEN.has(d.id) ? { wort, zahl: null, grund: alt.grund || null } : null;
  if (!EIGEN.has(d.id) && leer(d.zahl)) return null;   // « nicht gelesen » oben : die alte 0 darunter wäre eine falsche Entwarnung
  return !EIGEN.has(d.id) && !leer(d.zahl) && alt.zahl <= d.zahl ? null :   // weniger Fälle als Sachen gibt es nicht : dann zählt die alte Lage etwas anderes (Radar mit smart:radar_1226)
    { wort, zahl: alt.zahl, grund: null };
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
