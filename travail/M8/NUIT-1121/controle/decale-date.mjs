// Décale l'horloge RÉELLE du processus à DATE_REELLE (preuve « deux dates différentes »).
const cible = process.env.DATE_REELLE; if (cible) { const R = Date, d = new R(cible).getTime() - R.now();
  class D extends R { constructor(...a) { if (a.length === 0) super(R.now() + d); else super(...a); } static now() { return R.now() + d; } }
  globalThis.Date = D; }
