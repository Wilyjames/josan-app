// JOSAN · lire ce qu'une question demande, une fois, puis la reposer (S1-FRAGEN). Deux questions en même temps partagent la même lecture.
/** Une lecture vaut une minute (la même durée que fragen/index.js, FRISCH_MS : le banc la tient). */
export const FRISCH_MS = 60000;

/** Le garde-manger d'un écran : `welt` se pose dans welt.fragen ; `holen(laedt, ctx, f)` lit ce qui manque et rend quand tout est arrivé. */
export function fragenVorrat({ quellen, jetzt = () => new Date() } = {}) {
  const welt = {}, unterwegs = new Map();
  const eine = ({ name, schluessel }, ctx, f) => {
    if (unterwegs.has(schluessel)) return unterwegs.get(schluessel);
    const alt = welt[schluessel]; if (alt && jetzt().getTime() - Date.parse(alt.stand) < FRISCH_MS) return Promise.resolve();
    const lauf = (async () => {
      let wert = null;
      try { const Q = quellen || (await import("./fragen-quellen/index.js")).FRAGEN_QUELLEN; if (Q[name]) wert = await Q[name](ctx, f); } catch (e) { console.warn("[josan] Quelle nicht gelesen:", name, e && e.message); }
      welt[schluessel] = { wert: wert === undefined ? null : wert, stand: jetzt().toISOString() };
    })().finally(() => unterwegs.delete(schluessel));
    unterwegs.set(schluessel, lauf); return lauf;
  };
  return { welt, holen: (laedt, ctx, f) => Promise.all((laedt || []).map((l) => eine(l, ctx, f))) };
}
