// Horloge du banc : UHR=2026-12-31T10:00:00+01:00 (tout le processus, PGlite compris)
const ziel = Date.parse(process.env.UHR); const D = Date, echt = D.now.bind(D), off = ziel - echt();
globalThis.uhrStellen = (iso) => { V.off = D.parse(iso) - echt(); };
const V = { off }; const jetzt = () => echt() + V.off;
globalThis.Date = new Proxy(D, { construct: (T, a, n) => (a.length ? Reflect.construct(T, a, n === globalThis.Date ? T : n) : Reflect.construct(T, [jetzt()], n === globalThis.Date ? T : n)), apply: () => new D(jetzt()).toString(), get: (T, k) => (k === "now" ? jetzt : Reflect.get(T, k)) });
