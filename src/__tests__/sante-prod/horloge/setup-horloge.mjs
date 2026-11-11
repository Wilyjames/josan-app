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
