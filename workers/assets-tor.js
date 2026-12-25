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
//  Depuis le 25.12.2026 ce Worker ne tourne QUE pour un fichier absent (plus de
//  run_worker_first : 100 000 appels par jour, puis 429). Les fichiers, les
//  différences de /delta/ (START-DIFFERENZ) et les pages ne passent pas par lui.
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

// ------------------------------------------------------------
//  C2-VITESSE P10 (22.12.2026) — perf:brotli_1221 : LE BROTLI DE QUALITÉ 11, PRÉPARÉ AU BUILD.
//  Mesure (COORD2, prod 22.12) : Cloudflare sert nos /assets/ en brotli qu'il compresse lui-même, au niveau 4
//  (vendor-Dbd1nKM8.js : 358 252 octets ; en qualité 11 : 310 072). Banc à froid (téléphone ×4, 9 Mbit/s) : Lage
//  4,74 → 4,26 s à 390, 4,34 → 3,45 s à 1280 (br-4 → br-11) ; 6,50 → 5,29 Mo sur le fil.
//  CLÉ `ASSETS_BROTLI_1221` (vars de wrangler, « aus » par défaut) ; les .br sont écrits au build par
//  scripts/pose/brotli-vorab-1221.mjs (clé de build VITE_PERF_BROTLI_1221).
//  AN, et SEULEMENT pour un GET/HEAD d'un fichier texte sous /assets/, sans Range, dont le navigateur accepte br :
//  on demande `<fichier>.br` au serveur d'assets ; s'il existe (200, pas le repli HTML), il part tel quel avec le
//  Content-Type du fichier d'origine, `Content-Encoding: br` (corps NON recompressé : encodeBody "manual"),
//  `Vary: Accept-Encoding`, l'en-tête immuable et nosniff. Sinon (pas de .br — fichier repris d'un ancien build,
//  petit fichier —, 404, erreur) : le chemin d'aujourd'hui, à l'identique. AUS : le chemin d'aujourd'hui, toujours.
// ------------------------------------------------------------
export const BROTLI_SCHALTER = "ASSETS_BROTLI_1221";
export const BROTLI_TYPEN = Object.freeze({ ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".wasm": "application/wasm" });

/** Pur : le Content-Type d'un fichier texte compressible sous /assets/ ; null sinon. */
export function brotliTyp(pfad) {
  if (!istAssetPfad(pfad)) return null;
  const m = /(\.[a-z0-9]+)$/i.exec(String(pfad));
  return (m && BROTLI_TYPEN[m[1].toLowerCase()]) || null;
}

/** Pur : le navigateur accepte-t-il br ? (jeton exact, « br;q=0 » refusé) */
export function nimmtBr(acceptEncoding) {
  return String(acceptEncoding || "").split(",").some((t) => { const [n, ...p] = t.trim().toLowerCase().split(";").map((x) => x.trim());
    return n === "br" && !p.some((x) => /^q=0(\.0*)?$/.test(x)); });
}

/** Pur : l'adresse du .br à demander, ou null (chemin d'aujourd'hui). */
export function brotliWahl(request, an) {
  if (!an || !request) return null;
  const m = String(request.method || "GET").toUpperCase();
  if (m !== "GET" && m !== "HEAD") return null;
  if (request.headers.get("range")) return null;
  if (!nimmtBr(request.headers.get("accept-encoding"))) return null;
  let u; try { u = new URL(request.url); } catch { return null; }
  if (!brotliTyp(u.pathname)) return null;
  u.pathname = u.pathname + ".br"; u.search = "";
  return u.href;
}

/** La réponse brotli, ou null si le .br manque (le chemin d'aujourd'hui reprend la main). */
export async function brotliAntwort(request, env, brUrl) {
  const pfad = new URL(request.url).pathname;
  const h = new Headers(); const inm = request.headers.get("if-none-match"); if (inm) h.set("if-none-match", inm);
  let br; try { br = await env.ASSETS.fetch(new Request(brUrl, { method: request.method, headers: h })); } catch { return null; }
  if (!br || (br.status !== 200 && br.status !== 304)) return null;
  if (/text\/html/i.test(br.headers.get("content-type") || "")) return null;   // le repli SPA : pas de .br
  const k = new Headers(br.headers);
  k.set("content-type", brotliTyp(pfad));
  k.set("content-encoding", "br");
  k.set("vary", "Accept-Encoding");
  k.set("cache-control", IMMUABLE);
  k.set("x-content-type-options", "nosniff");
  return new Response(br.status === 304 || request.method === "HEAD" ? null : br.body, { status: br.status, headers: k, encodeBody: "manual" });
}

export default {
  async fetch(request, env) {
    const brUrl = brotliWahl(request, !!env && env[BROTLI_SCHALTER] === "an");
    if (brUrl) { const r = await brotliAntwort(request, env, brUrl); if (r) return r; }
    const res = await env.ASSETS.fetch(request);
    let pfad;
    try { pfad = new URL(request.url).pathname; } catch { return res; }
    return assetsTor(pfad, res, !!env && env[SCHALTER] === "an");
  },
};
