// Décale l'horloge du banc (Date seulement) vers DECALE_VERS, sans figer le temps.
const cible = process.env.DECALE_VERS;
if (cible) {
  const R = globalThis.Date;
  const off = new R(cible).getTime() - R.now();
  const now = () => R.now() + off;
  globalThis.Date = new Proxy(R, {
    construct(t, a, nt) { return a.length === 0 ? Reflect.construct(t, [now()], nt === globalThis.Date ? t : nt) : Reflect.construct(t, a, nt === globalThis.Date ? t : nt); },
    apply(t) { return new R(now()).toString(); },
    get(t, k, r) { return k === "now" ? now : Reflect.get(t, k); },
  });
}
