// R3.5.5 · EXT-27 · H1 : Chromium bricht das Laden eines <video> NICHT ab, wenn
// React es aus dem DOM nimmt — rail-bg.mp4 lief nach dem Login weiter, neben
// Token, App-Chunk und Daten (boot-zeit, chefin/390 : ≈ 1 s). Beim Aushängen
// also anhalten, Quellen weg, load() : der Medien-Request endet.
export function videoLoesen(el) {
  if (!el) return;
  try {
    el.pause();
    el.removeAttribute("src");
    for (const q of el.querySelectorAll("source")) q.removeAttribute("src");
    el.load();
  } catch { /* navigateur ancien : l'élément part quand même */ }
}
/** Ref-Callback (React 19 : Rückgabe = Aufräumen beim Aushängen). */
export const zugRef = (el) => (el ? () => videoLoesen(el) : undefined);
