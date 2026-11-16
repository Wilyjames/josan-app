// ============================================================
//  HOTFIX 15.11 · wochenplan-schnell ① — LE DOUBLE DÉMARRAGE APRÈS UN DÉPLOIEMENT.
//
//  MESURÉ (M6.PERF, banc 95ba3e3d1e, service worker actif, scripts perf sw-boot) :
//  au premier passage après un déploiement, l'app démarre DEUX fois (0,8 s puis
//  4,2 s), soit 2 démarrages complets ; même build : 1. En prod, 07:04:06 puis
//  07:04:11Z (journal edge), premier passage après le front de 06:48:44Z.
//  POURQUOI : les pages passent par le RÉSEAU D'ABORD (public/sw.js, fetch) — la
//  page rouverte tourne DÉJÀ sur le nouveau build. Le nouveau worker s'installe
//  ensuite, annonce « neue-version » à toutes les fenêtres (sw.js activate), et
//  main.jsx recharge sans regarder : la page refait tout son démarrage pour rien.
//  CE QUI CHANGE (clé AUS read_from["pwa:neuladen_nur_fremder_build"] = "an") :
//  l'annonce dont l'empreinte est CELLE de la page ne recharge pas. Une page d'un
//  autre build (servie par le cache, hors ligne ou réseau lent) recharge comme
//  avant ; une empreinte inconnue d'un côté ou de l'autre recharge comme avant.
//  L'empreinte est la même des deux côtés : scripts/sw-version.mjs l.35-37
//  (assets/index-<empreinte>.js de index.html).
// ============================================================
export const SCHALTER_NUR_FREMDER_BUILD = "pwa:neuladen_nur_fremder_build";

/** L'empreinte du build qui tourne dans CETTE page, ou null. */
export function eigeneMarke(doc = typeof document === "undefined" ? null : document) {
  try {
    if (!doc || typeof doc.querySelectorAll !== "function") return null;
    for (const s of doc.querySelectorAll("script[src]")) {
      const m = /assets\/index-([A-Za-z0-9_-]+)\.js/.exec(s.getAttribute("src") || "");
      if (m) return m[1];
    }
  } catch { /* sans document lisible : inconnue */ }
  return null;
}

/** Faut-il recharger pour cette annonce ? Clé éteinte, ou empreinte inconnue : oui, comme avant. */
export function neuladenNoetig({ angekuendigt, eigene, an }) {
  if (!an) return true;
  if (!angekuendigt || !eigene) return true;
  return String(angekuendigt) !== String(eigene);
}
