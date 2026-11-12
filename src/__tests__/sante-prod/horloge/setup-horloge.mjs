// ============================================================
//  L'HORLOGE DÉPLACÉE DES BANCS (A.q-waechter, 11.11.2026) — outil de PREUVE, pas un banc.
//
//  But : qu'un train puisse être jugé à n'importe quelle heure. Un banc « daté » est un banc dont le
//  résultat dépend de l'instant où on le joue (minuit à Berlin ≠ minuit UTC, dimanche, 31.12, 29.02).
//  On ne le trouve pas en lisant : on le REJOUE avec l'horloge du processus déplacée.
//
//  Usage (rien n'est branché dans vite.config.js : la suite normale n'est pas touchée) :
//    BANC_HORLOGE=2026-11-20T23:30:00Z TZ=Europe/Berlin \
//      npx vitest run --config src/__tests__/sante-prod/horloge/vitest.horloge.config.mjs <fichiers>
//
//  Ce que fait le setup, AVANT chaque fichier de banc : `Date` est remplacé par un `Date` DÉCALÉ
//  (même prototype : `instanceof Date` tient ; `new Date(x)`, `Date.UTC`, `Date.parse` inchangés ;
//  `new Date()` et `Date.now()` rendent l'instant demandé, et l'horloge AVANCE comme la vraie —
//  elle n'est pas gelée, les attentes et les `created_at` gardent leur ordre). PGlite lit `Date.now()`
//  (emscripten) : `now()` et `current_date` de la base du banc suivent. Un banc qui pose ses propres
//  faux minuteurs (vi.useFakeTimers / vi.setSystemTime) garde les siens : il les pose APRÈS le setup.
//  Sans BANC_HORLOGE : rien n'est changé.
// ============================================================
const cible = process.env.BANC_HORLOGE;
if (cible) {
  const Vraie = globalThis.Date;
  const t = Vraie.parse(cible);
  if (!Number.isFinite(t)) throw new Error(`BANC_HORLOGE illisible : ${cible}`);
  const ecart = t - Vraie.now();
  const maintenant = () => Vraie.now() + ecart;
  function Deplacee(...a) {
    if (!new.target) return new Vraie(maintenant()).toString();
    return Reflect.construct(Vraie, a.length ? a : [maintenant()], new.target);
  }
  Object.setPrototypeOf(Deplacee, Vraie);          //  Date.UTC, Date.parse hérités
  Deplacee.prototype = Vraie.prototype;            //  instanceof Date tient dans les deux sens
  Deplacee.now = maintenant;
  Object.defineProperty(Deplacee, "name", { value: "Date" });
  globalThis.Date = Deplacee;
}

// ============================================================
//  L-REFUS-8 · 1 (12.11.2026, verdict de A, 7ox0) — L'HORLOGE DU NAVIGATEUR SUIT AUSSI.
//  Un banc navigateur (Playwright) lit l'heure de CHROMIUM, pas celle de Node : rejoué au 29.02.2028, la
//  page vivait encore au jour réel (p029-fz-adac-abgelaufen restait faux). Avec BANC_HORLOGE, chaque
//  contexte que le banc ouvre (`browser.newContext`, `browser.newPage`, `launchPersistentContext`) reçoit
//  `clock.install({ time })` à l'instant DÉPLACÉ de Node au moment où il s'ouvre : la page part de là et son
//  horloge avance comme la vraie (minuteurs compris), comme celle de Node ci-dessus. Lu À L'APPEL : sans
//  BANC_HORLOGE, rien n'est posé. Limite nommée : un navigateur lancé par un AUTRE processus (script enfant)
//  n'est pas touché.
// ============================================================
if (cible) {
  try {
    const pw = await import("playwright");
    const MARQUE = Symbol.for("banc-horloge-navigateur");
    const uhr = async (ctx) => {
      if (!process.env.BANC_HORLOGE || !ctx || !ctx.clock || ctx[MARQUE]) return ctx;
      ctx[MARQUE] = true;
      await ctx.clock.install({ time: new globalThis.Date(globalThis.Date.now()) });
      return ctx;
    };
    const browserUmhuellen = (b) => {
      if (!b || b[MARQUE]) return b;
      b[MARQUE] = true;
      const nc = b.newContext.bind(b), np = b.newPage.bind(b);
      b.newContext = async (...a) => uhr(await nc(...a));
      b.newPage = async (...a) => { const p = await np(...a); await uhr(p.context()); return p; };
      return b;
    };
    for (const typ of [pw.chromium, pw.firefox, pw.webkit]) {
      if (!typ || typ[MARQUE]) continue;
      typ[MARQUE] = true;
      const l = typ.launch.bind(typ), lp = typ.launchPersistentContext.bind(typ);
      typ.launch = async (...a) => browserUmhuellen(await l(...a));
      typ.launchPersistentContext = async (...a) => uhr(await lp(...a));
    }
  } catch { /* pas de Playwright dans ce monde : l'horloge de Node seule, comme avant */ }
}
