// R3.5.5 · EXT-27 · H2 — einmal im Leerlauf aufrufen (requestIdleCallback mit
// Frist, sonst setTimeout). Rückgabe : abbrechen. Banc : src/__tests__/r355-app-vorladen-maske.test.js
export function imLeerlauf(fn, frist = 1500) {
  const w = typeof window !== "undefined" ? window : {};
  if (typeof w.requestIdleCallback === "function") {
    const id = w.requestIdleCallback(() => fn(), { timeout: frist });
    return () => { if (typeof w.cancelIdleCallback === "function") w.cancelIdleCallback(id); };
  }
  const t = setTimeout(fn, 300);
  return () => clearTimeout(t);
}
