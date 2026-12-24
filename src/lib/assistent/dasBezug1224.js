// ============================================================
//  JOSAN · WAS « DAS » IST (Z0, 24.12.2026, COORD) — « Verschieb das auf Freitag » ohne KI, wenn « das » bekannt ist.
//  Bekannt ist « das » nur, wenn das Gespräch gerade GENAU EINE Aufgabe genannt hat : die Karte einer Aufgabe, oder eine Antwort
//  mit einer einzigen Aufgabe. Eine andere Antwort danach, oder 15 Minuten, und « das » ist wieder unbekannt : dann wird nichts geraten.
//  PUR bis auf dieses eine Gedächtnis im Gerät ; nichts wird gelesen oder geschrieben.
// ============================================================
const txt = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim(), FRISCH_MS = 15 * 60000;
let DAS = null;
/** `titel` leer : « das » ist wieder unbekannt. */
export function dasMerken(titel, jetzt = Date.now()) { DAS = txt(titel) ? { titel: txt(titel), ms: +jetzt } : null; }
/** Der Titel der einen Aufgabe, sonst `null`. */
export function dasBekannt(jetzt = Date.now()) { return DAS && +jetzt - DAS.ms >= 0 && +jetzt - DAS.ms < FRISCH_MS ? DAS.titel : null; }
/** Nach einer fertigen Antwort : genau eine Aufgabe genannt → gemerkt ; sonst vergessen. */
export function dasAusAntwort(antwort, jetzt = Date.now()) {
  const l = (antwort && Array.isArray(antwort.zeilen) ? antwort.zeilen : []).map((z) => txt(z && z.aufgabe)).filter(Boolean);
  dasMerken(l.length === 1 ? l[0] : "", jetzt);
}
