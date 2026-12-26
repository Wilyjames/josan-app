// Banc : l'horloge recule de TAGE_ZURUECK jours (la monde des cas veut un jour du lundi au jeudi).
const V = Number(process.env.TAGE_ZURUECK || 1) * 864e5, D = globalThis.Date;
globalThis.Date = class Date extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() - V); } static now() { return D.now() - V; } };
