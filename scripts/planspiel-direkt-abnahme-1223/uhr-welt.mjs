// C2-PLAN-ABNAHME · 23.12.2026 — l'horloge d'un monde du banc, à importer EN PREMIER (PGlite prend Date au chargement). UHR=2026-12-31T09:00 :
// processus, base et navigateurs vivent ce jour-là. Sans UHR : rien ne change. Idée de C2-LUECKEN-A (scripts/c2-montag-1222/uhr.mjs).
if (process.env.UHR) { const Echt = globalThis.Date, jetzt = Echt.now.bind(Echt), v = Echt.parse(process.env.UHR + ":00+01:00") - jetzt(); globalThis.Date = class Date extends Echt { constructor(...a) { if (a.length) super(...a); else super(jetzt() + v); } static now() { return jetzt() + v; } }; }
export const verschoben = !!process.env.UHR;
