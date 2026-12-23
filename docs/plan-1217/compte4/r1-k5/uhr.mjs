// horloge du monde inventé : tout le processus (et PGlite) vit à la date UHR
if (process.env.UHR) { const D = Date, off = D.parse(process.env.UHR) - D.now(); const N = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + off); } static now() { return D.now() + off; } }; globalThis.Date = N; }
