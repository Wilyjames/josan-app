// ============================================================
//  DÉPLOIEMENT SANS COUPURE (M6.DIAG, 17.11.2026) — LA PORTE DES /assets/.
//
//  CONSTAT (prod, après le déploiement de 09:24Z) : un ancien chunk
//  (/assets/index-cv2uzlL9.js) répondait 200 en text/html. C'est le repli SPA
//  de wrangler.jsonc (`not_found_handling: "single-page-application"`) : toute
//  adresse inconnue reçoit index.html, y compris une adresse de FICHIER haché.
//  Le navigateur refuse alors le module (type MIME), et rien ne dit pourquoi.
//
//  TOUJOURS (les deux positions de la clé) : un vrai fichier sous /assets/
//  sort avec les en-têtes que public/_headers lui donnait (Cache-Control
//  immuable, nosniff). Cloudflare n'applique pas forcément _headers à une
//  réponse rendue par un Worker : on ne dépend pas de lui pour ces lignes-là.
//  LA RÈGLE (clé ASSETS_OHNE_LUECKE, vars de wrangler, « aus » par défaut) :
//   · sous /assets/, une réponse HTML (le repli SPA) devient un 404 propre,
//     en text/plain, jamais gardé en cache.
//  Clé sur « aus » : le repli HTML passe tel quel, comme avant.
//  Ce Worker ne tourne QUE pour /assets/* (run_worker_first) : les pages, le
//  repli SPA des routes de l'app et tout le reste ne passent pas par lui.
// ============================================================

export const SCHALTER = "ASSETS_OHNE_LUECKE";
const IMMUABLE = "public, max-age=31536000, immutable";

/** Pur : une adresse de fichier sous /assets/ (et pas une page .html). */
export function istAssetPfad(pfad) {
  const p = String(pfad || "");
  return p.startsWith("/assets/") && !/\.html?$/i.test(p);
}

/** Pur : la réponse à rendre pour `pfad`, d'après la réponse du serveur d'assets. */
export function assetsTor(pfad, res, an) {
  if (!res || !istAssetPfad(pfad)) return res;
  const typ = (res.headers && res.headers.get("content-type")) || "";
  if (/text\/html/i.test(typ)) {
    if (!an) return res;
    return new Response("Datei nicht gefunden (alte Version?): " + pfad + "\n", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" },
    });
  }
  if (res.ok && (!(res.headers.get("cache-control") || "").includes("immutable") || !res.headers.get("x-content-type-options"))) {
    const h = new Headers(res.headers);
    h.set("cache-control", IMMUABLE);
    h.set("x-content-type-options", "nosniff");
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
  }
  return res;
}

export default {
  async fetch(request, env) {
    const res = await env.ASSETS.fetch(request);
    let pfad;
    try { pfad = new URL(request.url).pathname; } catch { return res; }
    return assetsTor(pfad, res, !!env && env[SCHALTER] === "an");
  },
};
