// ============================================================
//  LAUF 4 · K9 · L'HORLOGE DE LA MAISON, POUR PLAYWRIGHT (Wortlaut 540).
//
//  Concept §4.2, limite 1, et §12 décision 8 : l'horloge intégrée de
//  Playwright (`page.clock`) est INTERDITE ici. Elle fausse `Date` partout
//  dans la page, y compris dans la bibliothèque d'authentification : le 10.09,
//  c'est ce qui faisait rafraîchir le jeton en boucle (33 fois en 8 s)
//  jusqu'au refus 429, puis fermait la session.
//
//  On reprend donc l'horloge de `scripts/v10/schirm/schirm.mjs` (uhrQuelle),
//  instruction pour instruction : elle rend l'heure RÉELLE aux appels venus
//  du morceau `/assets/supabase-*`, de `/assets/vendor-start-*` (où vit la
//  bibliothèque depuis le découpage du 30.10) ou du morceau d'entrée (où vit la
//  bibliothèque depuis le découpage du 13.09), et l'heure du geste à tout le
//  reste. Elle part dans la page par `context.addInitScript`, l'équivalent
//  Playwright de `evaluateOnNewDocument`, donc dans chaque page et chaque
//  onglet du contexte, avant le premier script de l'app.
//
//  S'y ajoute le geste d'activité du correctif du LAUF 3 (origin/l3-diag-401,
//  commits 887d2527e et 6c1015aff ; intégré sur lauf4-phase-a) : poser
//  l'heure émet un `pointerdown` sur window. Sans lui, le garde de session
//  (SitzungsWache, src/lib/sitzungsablauf.js, 25 minutes sans geste) voit un
//  saut de 06:00 à 13:00 comme sept heures d'inactivité et déconnecte. Le
//  banc src/__tests__/lauf4/ecran-uhr.test.js vérifie que ce texte reste
//  celui de schirm.mjs, au geste d'activité près.
// ============================================================
import { berlin } from "../../schirm/proben/_berlin-zeit.mjs";

/**
 * Le texte de l'horloge injecté dans la page. Même corps que `uhrQuelle` de
 * schirm.mjs (les commentaires de ce dernier sont ici, hors du texte).
 * @param {number} offsetMs  l'écart, en millisecondes, entre l'heure du geste et l'heure réelle
 */
export const uhrQuelle = (offsetMs) => `(() => {
  const RealDate = Date; let offset = ${Math.round(offsetMs)};
  try { const z = sessionStorage.getItem("__josanUhrZiel"); if (z) offset = new RealDate(z).getTime() - RealDate.now(); } catch (e) {}
  const NL = String.fromCharCode(10);
  let __josanEintritt = null;
  const __josanEintrittUrl = () => {
    if (__josanEintritt) return __josanEintritt;
    try {
      const b = document.querySelector('script[type="module"][src]');
      const u = b && b.src ? String(b.src) : "";
      const i = u.indexOf("/assets/");
      if (i >= 0) __josanEintritt = u.slice(i);
    } catch (e) { /* la page n a pas encore de tete */ }
    return __josanEintritt;
  };
  const __josanUhrFremd = () => {
    const lim = Error.stackTraceLimit; Error.stackTraceLimit = 8;
    const s = String(new Error().stack || ""); Error.stackTraceLimit = lim;
    const lignes = s.split(NL).slice(1).filter((l) => l.indexOf("__josanUhr") < 0);
    if (!lignes.length) return false;
    const premiere = lignes[0];
    if (premiere.indexOf("/assets/supabase-") >= 0) return true;
    if (premiere.indexOf("/assets/vendor-start-") >= 0) return true;
    const e = __josanEintrittUrl();
    return !!e && premiere.indexOf(e) >= 0;
  };
  const __josanUhrNow = () => RealDate.now() + (__josanUhrFremd() ? 0 : offset);
  function __josanUhrDate(...a) {
    if (!new.target) return new RealDate(__josanUhrNow()).toString();
    return a.length === 0 ? new RealDate(__josanUhrNow()) : new RealDate(...a);
  }
  __josanUhrDate.prototype = RealDate.prototype;
  __josanUhrDate.now = __josanUhrNow;
  __josanUhrDate.parse = RealDate.parse; __josanUhrDate.UTC = RealDate.UTC;
  Object.defineProperty(__josanUhrDate, "name", { value: "Date" });
  window.Date = __josanUhrDate;
  window.__josanUhr = {
    setzen: (iso) => { const ziel = new RealDate(iso).getTime(); let t = RealDate.now() + offset; while (ziel - t > 1200000) { t += 1200000; offset = t - RealDate.now(); try { window.dispatchEvent(new Event("pointerdown")); } catch (e) {} } offset = ziel - RealDate.now(); try { sessionStorage.setItem("__josanUhrZiel", iso); } catch (e) {} try { window.dispatchEvent(new Event("pointerdown")); } catch (e) {} return offset; },
    offset: () => offset, echt: () => RealDate.now(), ziel: () => new RealDate(RealDate.now() + offset).toISOString(),
  };
})();`;

/**
 * « 2026-11-26T05:40 » (heure de Berlin, la forme de `uhr` dans le geste)
 * → « 2026-11-26T05:40:00+01:00 ». Le décalage vient du module pur de la
 * maison (scripts/v10/schirm/proben/_berlin-zeit.mjs, audit du LAUF 3, lot 2) :
 * été ou hiver selon la date, jamais écrit en dur (« +02:00 » pour toutes les
 * dates faisait tomber l'horloge une heure trop tôt).
 */
export function berlinIso(uhr) {
  const m = String(uhr || "").match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/);
  if (!m) throw new Error(`uhr illisible : « ${uhr} » (attendu AAAA-MM-JJTHH:MM, heure de Berlin)`);
  return berlin(m[1], m[2]);
}

/** L'écart à donner à `uhrQuelle` pour qu'une page ouverte maintenant croie être à `uhr`. */
export function versatzFuer(uhr, jetztMs = Date.now()) {
  return new Date(berlinIso(uhr)).getTime() - jetztMs;
}

/**
 * Pose l'heure d'un geste dans une page déjà ouverte (le `pointerdown` part
 * avec). Rend l'heure que la page croit, relue, pour que le BEWEIS la porte.
 */
export async function uhrSetzen(page, uhr) {
  const iso = berlinIso(uhr);
  return page.evaluate((x) => {
    if (!window.__josanUhr) return { ok: false, grund: "horloge absente de la page (addInitScript non posé)" };
    window.__josanUhr.setzen(x);
    return { ok: true, ziel: window.__josanUhr.ziel() };
  }, iso);
}

/**
 * La présence entre deux gestes. L'heure de la page avance avec l'heure
 * réelle : un contexte laissé 25 minutes RÉELLES sans geste, pendant que les
 * autres profils jouent, serait déconnecté par le garde. Ce n'est pas une
 * inactivité de la personne, c'est l'attente de l'outil : le joueur émet le
 * même `pointerdown` sur window que l'horloge, à intervalle (par défaut
 * 4 minutes), dans chaque page ouverte.
 */
export const PRAESENZ_QUELLE = `(() => { try { window.dispatchEvent(new Event("pointerdown")); return true; } catch (e) { return false; } })()`;
export const PRAESENZ_TAKT_MS = 4 * 60 * 1000;
