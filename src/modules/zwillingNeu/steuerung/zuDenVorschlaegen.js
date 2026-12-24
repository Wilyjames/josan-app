// ============================================================
//  JUMEAU-3 (24.12.2026) — « 13 warten auf dein Ja · Öffnen » va jusqu'au bout : la porte ouvre « Mein Überblick », puis la ligne
//  « Vorschläge des Zwillings » (elle y est fermée, tout en bas) s'ouvre et vient sous les yeux. Avant : on arrivait en haut de la page,
//  devant « Was jetzt bei dir liegt », et les ordres qui attendent un Ja restaient à chercher.
//  Rien n'est lu ni écrit ; la ligne est celle de mein/MeinZwillingNeu.jsx (data-anker « zn.vorschlaege »), touchée de dehors, sans la changer.
//  Dès que la personne touche l'écran (molette, doigt, touche), on ne bouge plus rien.
// ============================================================
export const ZIEL = '[data-anker="zn.vorschlaege"]';
export const WARTEN_MS = 20000, NACH_MS = Object.freeze([400, 1200, 2500]);

/** Ouvre la ligne et la met en haut de l'écran. → true si elle est là. */
export function zeigen(doc) {
  const e = doc && doc.querySelector ? doc.querySelector(ZIEL) : null;
  if (!e) return false;
  if ("open" in e && !e.open) e.open = true;
  if (typeof e.scrollIntoView === "function") e.scrollIntoView({ block: "start", behavior: "auto" });
  return true;
}

/**
 * @param {() => unknown} go  la porte de l'app vers « Mein digitaler Zwilling » (refus = false : on ne fait rien de plus)
 * @returns {() => void} l'arrêt (essais)
 */
export function zuDenVorschlaegen(go, { doc = typeof document === "undefined" ? null : document, uhr = { set: (f, ms) => setTimeout(f, ms), clear: (t) => clearTimeout(t) }, jetzt = () => Date.now() } = {}) {
  if (typeof go !== "function" || go() === false || !doc) return () => {};
  const zeiten = new Set(), ende = jetzt() + WARTEN_MS; let aus = false;
  const stopp = () => { if (aus) return; aus = true; zeiten.forEach((t) => uhr.clear(t)); zeiten.clear(); for (const n of ["wheel", "touchstart", "keydown", "pointerdown"]) doc.removeEventListener(n, stopp, true); };
  const spaeter = (f, ms) => { const t = uhr.set(() => { zeiten.delete(t); if (!aus) f(); }, ms); zeiten.add(t); };
  for (const n of ["wheel", "touchstart", "keydown", "pointerdown"]) doc.addEventListener(n, stopp, { capture: true, passive: true });
  const suchen = () => {
    if (!zeigen(doc)) { if (jetzt() < ende) spaeter(suchen, 150); else stopp(); return; }
    // la liste du haut arrive encore et pousse la ligne : on la repose, puis on lâche
    NACH_MS.forEach((ms, i) => spaeter(() => { zeigen(doc); if (i === NACH_MS.length - 1) stopp(); }, ms));
  };
  spaeter(suchen, 0);
  return stopp;
}
