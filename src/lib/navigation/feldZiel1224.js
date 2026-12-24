// ============================================================
//  FONCTIONS-1, 24.12.2026 — « Der Klick endet im Feld » : einen Schirm öffnen lassen und dann warten, bis das genaue Feld da ist.
//  `feld` : der Selektor des Feldes ; `oeffner` : ein Knopf, der sein Formular erst aufmacht (« ＋ Versicherung ») ; er wird höchstens einmal gedrückt ; oder eine Funktion (doc) → true, sobald sie geöffnet hat.
//  Das Feld kommt in die Mitte und bekommt den Cursor. Tippt oder klickt der Mensch vorher selbst, hört die Suche auf : nie reißt ihm etwas den Cursor weg.
//  Rechte prüft der Schirm selbst : ein gesperrtes Feld wird gezeigt, nicht beschrieben. Hier wird nichts gespeichert.
// ============================================================
export const FRIST_MS = 10000, TAKT_MS = 120, MARKE_MS = 2600;
let laufend = null;

const css = (s) => (globalThis.CSS && globalThis.CSS.escape ? globalThis.CSS.escape(String(s)) : String(s).replace(/["\\]/g, "\\$&"));
/** Die Zeile eines Eintrags, wie die Listen der Bereiche sie zeichnen (Suche, Fuhrpark, Verwaltung). */
export const zeileSelektor = (id) => { const x = css(id); return `[data-such-key$=":${x}"],[data-fuhrpark-key="${x}"],[data-verwaltung-key="${x}"],[data-haus="${x}"]`; };

/** Zeigt das Element : zu ist, was es verdeckt (<details>), auf ; dann Mitte, Cursor, kurze Marke. */
export function feldZeigen(el) {
  for (let d = el.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) if (!d.open) d.open = true;
  if (!el.matches("input,select,textarea,button,a,[tabindex]")) el.setAttribute("tabindex", "-1");
  try { el.scrollIntoView({ block: "center", behavior: "instant" }); } catch { /* kein Bildlauf */ }
  try { el.focus({ preventScroll: true }); } catch { /* gesperrt */ }
  el.setAttribute("data-suchziel", "an"); setTimeout(() => el.removeAttribute("data-suchziel"), MARKE_MS);
  return el;
}

/** → Promise<Element | null>. Ein neues Ziel beendet das alte. */
export function feldZiel({ feld, oeffner = null }, { doc = globalThis.document, fristMs = FRIST_MS, taktMs = TAKT_MS } = {}) {
  if (laufend) laufend();
  if (!doc || !feld) return Promise.resolve(null);
  return new Promise((fertig) => {
    let uhr = null, gedrueckt = false, nach = null; const ab = Date.now(), arten = ["pointerdown", "keydown", "wheel"];
    const ende = (el) => { clearTimeout(uhr); arten.forEach((a) => doc.removeEventListener(a, halt, true)); if (laufend === halt) laufend = null; fertig(el || null); };
    const halt = () => ende(nach);
    const da = () => { try { return doc.querySelector(feld); } catch { return null; } };
    const schauen = () => {
      const el = da();
      if (el) {   // der Schirm wächst noch, während er lädt : zweimal nachsehen, dann steht das Feld
        if (el !== nach) { nach = feldZeigen(el); uhr = setTimeout(schauen, 500); return; }
        try { const r = el.getBoundingClientRect(), h = doc.defaultView.innerHeight; if (r.top < 60 || r.bottom > h - 60) el.scrollIntoView({ block: "center", behavior: "instant" }); } catch { /* kein Bildlauf */ }
        ende(el); return;
      }
      if (typeof oeffner === "function") { if (!gedrueckt) { try { gedrueckt = oeffner(doc) === true; } catch { gedrueckt = true; } } } else if (oeffner && !gedrueckt) { const k = doc.querySelector(oeffner); if (k && !k.disabled) { gedrueckt = true; k.click(); } }
      if (Date.now() - ab > fristMs) { ende(null); return; }
      uhr = setTimeout(schauen, taktMs);
    };
    laufend = halt;
    uhr = setTimeout(() => { arten.forEach((a) => doc.addEventListener(a, halt, true)); schauen(); }, 0);   // der Klick, der hierher führt, zählt nicht als Abbruch
  });
}
