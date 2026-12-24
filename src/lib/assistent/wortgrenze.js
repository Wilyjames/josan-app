// 24.12.2026 — Ein Wort suchen, vor dem kein Buchstabe steht, ohne Rückblick-Schreibweise: ältere iPhones (vor iOS 16.4) lesen diese Schreibweise nicht, die ganze Datei lädt dann nicht. PUR.
/** Wie ein RegExp zu benutzen : `exec` (Treffer mit `index`), `test`, und `text.replace(ganz(…), neu)` ; mit « g » jeder Treffer, sonst der erste. */
export function ganz(kern, flags = "iu", klasse = "\\p{L}") {
  const alle = flags.includes("g"), re = new RegExp(`(^|[^${klasse}])(${kern})(?![${klasse}])`, flags.replace("g", ""));
  const finde = (t) => { const m = re.exec(String(t)); if (!m) return null; const aus = [m[2]]; aus.index = m.index + m[1].length; aus.input = String(t); return aus; };
  return Object.freeze({ exec: finde, test: (t) => re.test(String(t)),
    [Symbol.replace](text, neu) {
      let aus = "", rest = String(text), vorher = "";
      for (;;) {
        // `vorher` : das letzte Zeichen vor dem Rest, damit die Grenze auch nach einem Treffer stimmt
        const m = finde(vorher + rest); if (!m) return aus + rest;
        const i = m.index - vorher.length; aus += rest.slice(0, i) + (typeof neu === "function" ? neu(m[0]) : neu); vorher = m[0].slice(-1); rest = rest.slice(i + m[0].length);
        if (!alle) return aus + rest;
      }
    } });
}
/** `text.replace(muster, neu)`, aber nicht direkt nach einem der Zeichen `nach`. */
export const nichtNach = (nach, neu) => (m, ...a) => { const s = a.find((x, i) => i > 0 && typeof x === "string"), o = a.find((x) => typeof x === "number"); return o > 0 && nach.includes(s[o - 1]) ? m : neu; };
