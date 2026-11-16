// ============================================================
//  HOTFIX 15.11.2026 (lenteur) — LE BATTEMENT DE LA PRÉSENCE DU PLAN NE REPART
//  PLUS À CHAQUE RELANCE DE L'EFFET.
//
//  Mesuré en prod (journal, 11:21-11:23Z) : 98 écritures de la MÊME ligne
//  `plan:praesenz:<semaine>` en 2 min, une toutes les ≈ 394 ms, chacune précédée
//  d'une lecture ; et à chaque ouverture 15 à 25 lectures unitaires en série.
//  Cause : l'effet de PlanEdit (App.jsx, « WER PLANT GERADE ») dépend du NOM du
//  Kasten ouvert. À chaque relance — une lettre du nom, un remontage — son
//  nettoyage RETIRAIT la pastille (lecture + écriture), puis le corps la
//  REPOSAIT (lecture + écriture) ; sans Kasten ouvert : deux lectures par
//  relance. Toutes en file sur la clé, donc en série.
//
//  LA RÈGLE, tenue ici (pure, un banc la joue sans écran) :
//   1. même semaine, même Kasten, dernier battement de moins de 30 s : la
//      relance ne bat PAS ; elle reçoit la dernière liste et reprend le rythme ;
//   2. le Kasten change (ouvert, renommé, refermé) : UN battement tout de suite,
//      sans retirer la pastille avant (le battement la remplace, ou la rend si
//      le Kasten est refermé) ;
//   3. l'effet s'arrête : le départ attend PRAESENZ_ABGANG_MS ; une relance pour
//      la même semaine l'annule. Sans relance : départ, et seulement si une
//      pastille a été posée (sinon il n'y a rien à retirer, donc rien à lire) ;
//   4. la page s'en va (`pagehide`), ou la semaine change : départ tout de suite.
//  Le rythme (30 s) et le TTL du magasin (90 s) ne changent pas.
// ============================================================
export const PRAESENZ_TAKT_MS = 30000;
export const PRAESENZ_ABGANG_MS = 400;

/** Un coordinateur. `uhr` : { setTimeout, clearTimeout } ; `jetzt` : () => ms. */
export function praesenzTaktBauen({ uhr = globalThis, jetzt = () => Date.now() } = {}) {
  let akt = null;   // { tag, kasten, am, gepostet, liste, takt, abgang, hoerer, fn }
  const halt = (z, k) => { if (z[k] != null) { uhr.clearTimeout(z[k]); z[k] = null; } };
  const schlag = async (z) => {
    z.am = jetzt();
    const kasten = z.kasten, fn = z.fn;
    try {
      const liste = await fn.schlag();
      z.gepostet = !!kasten;
      z.liste = Array.isArray(liste) ? liste : [];
      if (akt === z) for (const h of z.hoerer) h(z.liste);
    } catch (e) { console.warn("[plan] Präsenz", e); }   // best-effort : la présence ne fait jamais échouer le plan
  };
  const planen = (z, ms) => {
    halt(z, "takt");
    const tick = () => { z.takt = null; if (akt !== z || !z.hoerer.size) return; schlag(z); z.takt = uhr.setTimeout(tick, PRAESENZ_TAKT_MS); };
    z.takt = uhr.setTimeout(tick, Math.max(0, ms));
  };
  const weg = (z) => {
    halt(z, "takt"); halt(z, "abgang");
    if (akt === z) akt = null;
    if (!z.gepostet) return;
    z.gepostet = false;
    try { Promise.resolve(z.fn.verlassen()).catch(() => {}); } catch { /* best-effort */ }
  };
  /** L'effet démarre. `fn` : { schlag: async () => liste, verlassen: () => promesse, hoerer: (liste) => void }. Rend l'arrêt. */
  function start(tag, kastenRoh, fn) {
    const kasten = String(kastenRoh || "");
    if (akt && akt.tag !== tag) weg(akt);   // une autre semaine : l'ancienne pastille part tout de suite
    if (!akt) akt = { tag, kasten: null, am: 0, gepostet: false, liste: null, takt: null, abgang: null, hoerer: new Set(), fn };
    const z = akt;
    halt(z, "abgang");
    const gleich = z.kasten === kasten;
    z.kasten = kasten; z.fn = fn; z.hoerer.add(fn.hoerer);
    const alter = jetzt() - z.am;
    if (gleich && alter < PRAESENZ_TAKT_MS) { if (z.liste) fn.hoerer(z.liste); if (z.takt == null) planen(z, PRAESENZ_TAKT_MS - alter); }
    else { schlag(z); planen(z, PRAESENZ_TAKT_MS); }
    return () => {
      z.hoerer.delete(fn.hoerer);
      if (akt !== z || z.hoerer.size) return;
      halt(z, "takt");
      z.abgang = uhr.setTimeout(() => { z.abgang = null; if (akt === z && !z.hoerer.size) weg(z); }, PRAESENZ_ABGANG_MS);
    };
  }
  /** La page s'en va : le départ, tout de suite. */
  function sofortWeg() { if (akt) weg(akt); }
  return { start, sofortWeg };
}

let einziger = null;
/** Le coordinateur de l'app (un seul : il survit aux remontages de l'écran du plan). */
export function praesenzTakt() { if (!einziger) einziger = praesenzTaktBauen(); return einziger; }
