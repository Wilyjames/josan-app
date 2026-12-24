// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — CE QUE `ctx` PORTE, lu toujours de la même façon. PUR.
//  `ctx` = le contrat de la plateforme (ctx.js#ctxBauen). Rien n'est lu ici en plus : ce sont
//  les mêmes portes que l'onglet « Heute » d'hier (AssistentFrage.jsx, `liste=` de HeuteReiter).
// ============================================================
const FMT = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const TAG = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", weekday: "short", day: "numeric", month: "short" });

/** Le profil de bureau de la personne, ou "" (le Mitarbeiter n'a pas de plateforme de bureau). */
export function profilVon(ctx) {
  const d = ctx && ctx.kontext ? ctx.kontext.drole : null;
  return d && d !== "mitarbeiter" ? String(d) : "";
}

/** Une porte de `ctx` qui est une fonction (welt, fileWelt) ou déjà une valeur : la valeur, ou null. */
function wert(x) {
  try { return (typeof x === "function" ? x() : x) || null; } catch { return null; }
}

/** Le monde de la file (celui de la coque), ou null = pas lu. */
export const fileWeltVon = (ctx) => wert(ctx && ctx.fileWelt);

/** La porte du plan, dans la forme que ProfilTag attend : () => { weeks, sd, antraege }. */
export function planVon(ctx) {
  return () => {
    const w = wert(ctx && ctx.welt) || {}, d = w.data || {};
    return { weeks: d.weeks, sd: d.stammdaten, antraege: w.antraege };
  };
}

/** L'heure de la plateforme : celle que l'hôte donne, sinon maintenant. Toujours une Date valable. */
export function zeitVon(ctx) {
  const j = ctx && ctx.jetzt ? new Date(ctx.jetzt) : new Date();
  return Number.isFinite(j.getTime()) ? j : new Date();
}

/** « 18:42 » (heure de Berlin) d'un instant en millisecondes ; pas un nombre : null. */
export function uhrVon(ms) {
  return Number.isFinite(ms) ? FMT.format(new Date(ms)) : null;
}

/** « Do, 24. Dez. » (jour de Berlin) : la date à côté de « Heute im Blick ». */
export function tagWort(ctx) {
  return TAG.format(zeitVon(ctx)).replace(/^(\p{L}+)\.,/u, "$1,");
}

/** Les ordres donnés à Wily qui attendent un « Ja » ; liste pas lue : null (jamais 0). */
export function wartenAufJa(auftraege) {
  return Array.isArray(auftraege) ? auftraege.filter((a) => a && String(a.stand || "").trim() === "offen").length : null;
}
