// node --import uhr.mjs … : Donnerstag, 24.12.2026, 14:00 (Berlin), et l'heure avance. Pour les bancs qui veulent un jour du lundi au jeudi.
const R=globalThis.Date,ab=R.parse(process.env.UHR||"2026-12-24T14:00:00+01:00")-R.now();
class D extends R{constructor(...a){if(a.length)super(...a);else super(R.now()+ab)}static now(){return R.now()+ab}}
globalThis.Date=D;
