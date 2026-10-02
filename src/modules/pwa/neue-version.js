// Registry of forms that currently contain an unfinished entry.
//
// Since the decision of 06.09.2026, this registry no longer delays a real
// Service Worker update: public/sw.js activates and reloads automatically.
// It remains useful for chunk-error fallbacks that happen before a new worker
// has taken control.

const laufende = new Set();
const hoerer = new Set();

function melde() {
  const laeuft = laufende.size > 0;
  for (const h of Array.from(hoerer)) {
    try { h(laeuft); } catch { /* one listener must not block the others */ }
  }
}

/** Register a screen with an unfinished entry. Returns its release function. */
export function eingabeBeginnt(id) {
  if (!id) return () => {};
  const vorher = laufende.size;
  laufende.add(id);
  if (laufende.size !== vorher) melde();
  return () => eingabeEndet(id);
}

/** Mark a registered entry as completed or abandoned. */
export function eingabeEndet(id) {
  if (laufende.delete(id)) melde();
}

export function eingabeLaeuft() {
  return laufende.size > 0;
}

export function beobachteEingaben(fn) {
  if (typeof fn !== "function") return () => {};
  hoerer.add(fn);
  return () => { hoerer.delete(fn); };
}

/** Test-only reset of the in-memory registry. */
export function eingabenVergessen() {
  const hatte = laufende.size > 0;
  laufende.clear();
  if (hatte) melde();
}

/** A focused text field with a value counts as an unfinished entry. A SELECT
 *  does not: its choice is complete the moment it is made, and the week
 *  selector of the Wochenplan, always focused with a value after a change,
 *  held every chunk reload back (02.10.2026). */
export function eingabeImDom(dokument) {
  const d = dokument || (typeof document === "undefined" ? null : document);
  const el = d && d.activeElement;
  if (!el) return false;
  const tag = String(el.tagName || "").toUpperCase();
  if (el.isContentEditable) return String(el.textContent || "").trim() !== "";
  if (tag !== "INPUT" && tag !== "TEXTAREA") return false;
  const typ = String(el.type || "").toLowerCase();
  if (typ === "checkbox" || typ === "radio" || typ === "file" || typ === "submit" || typ === "button") return false;
  return String(el.value || "").trim() !== "";
}

export function saisieLaeuftIrgendwo(dokument) {
  return eingabeLaeuft() || eingabeImDom(dokument);
}
