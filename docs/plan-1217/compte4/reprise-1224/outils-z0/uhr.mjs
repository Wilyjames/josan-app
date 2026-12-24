// Z0 · 25.12.2026 — l'horloge du banc : UHR=<ISO> node --import ./scripts/z0-smart-v5/uhr.mjs … Tout le banc (base PGlite, serveur, page) commence à cette heure et avance normalement.
//  Les phrases de l'examen sont écrites pour le 24.12.2026 : jouées après minuit, « heute » voulait dire un autre jour.
export const VERSATZ = process.env.UHR ? Date.parse(process.env.UHR) - Date.now() : 0;
export const ECHT = Date;   // l'heure vraie, pour ce qui parle à l'extérieur
export const schieben = (versatz) => { const D = globalThis.Date; if (!versatz) return; class U extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + versatz); } static now() { return D.now() + versatz; } } globalThis.Date = new Proxy(U, { apply: () => new U().toString() }); };
schieben(VERSATZ);
