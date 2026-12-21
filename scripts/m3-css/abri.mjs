// =============================================================================
//  M3.chef-css · 12.11.2026 — L'ABRI commun de TOUT instrument navigateur m3-css (sonde, foto, explore, pilotes).
//  Règle M3 …1k45 (alerte A 06:04Z : HeadlessChrome sur le realtime de PROD). La machine porte les VRAIES clés
//  Supabase dans son environnement, et src/supabase.js lit VITE_SUPABASE_URL_PRODUKTION, puis VITE_SUPABASE_URL,
//  puis une adresse de prod cuite. Importer ce module AVANT createServer :
//    import { BIDON, pruefe, abriter } from "./abri.mjs";
//    const server = await createServer(…); await server.listen(); pruefe(server);
//    const ctx = await browser.newContext(…); await abriter(ctx, fremd);   // AVANT newPage
//  Jamais de dist/ servi (vite preview interdit), jamais un domaine de prod ou de staging.
// =============================================================================
export const BIDON = "http://127.0.0.1:9";
for (const k of ["VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_URL"]) process.env[k] = BIDON;
for (const k of ["VITE_SUPABASE_KEY_PRODUKTION", "VITE_SUPABASE_KEY_STAGING", "VITE_SUPABASE_KEY", "VITE_SUPABASE_ANON_KEY"]) process.env[k] = "bidon";
delete process.env.SUPABASE_ACCESS_TOKEN;
// 12.11 06:50Z (constat M3.audit-gf, vérifié src/main.jsx:37 et src/lib/maSchlank.js:41) : NE PAS forcer
// VITE_UMGEBUNG=staging. En « staging », main.jsx peint un bandeau fixe « STAGING · TEST » (faux sticky-transparent
// alpha .88 + faux contraste 3,64:1 en clair) sur CHAQUE écran, et MA_SCHLANK_AN passe à true : l'audit mesurerait une
// autre interface que la prod. On reste dans le monde « produktion » (celui d'un vite dev local, base de tous les
// relevés), clés bidon forcées ci-dessus ; le garde-fou est weltPruefen, qui lit l'adresse RÉELLEMENT retenue par la
// page (le repli cuit de supabase.js:43 y apparaîtrait) et vérifie l'absence du bandeau.
delete process.env.VITE_UMGEBUNG;

/** Arrête le processus (code 3) si vite a lu une vraie adresse Supabase. */
export function pruefe(server) {
  const e = (server && server.config && server.config.env) || {};
  const faux = Object.entries(e).filter(([k, v]) => /SUPABASE_URL/.test(k) && v !== BIDON);
  if (faux.length) { throw new Error("ARRÊT : vite a lu une vraie adresse Supabase (" + faux.map(([k]) => k).join(", ") + ")"); }
  globalThis.__M3_CLES = "clés bidon vérifiées (" + Object.keys(e).filter((k) => /SUPABASE/.test(k)).length + " variables Supabase à 127.0.0.1:9 / bidon)";
  console.log(globalThis.__M3_CLES);
}

const lokal = (u) => { try { const x = new URL(u); return x.protocol === "data:" || x.protocol === "blob:" || x.hostname === "127.0.0.1" || x.hostname === "localhost"; } catch { return false; } };

/** Après chaque chargement : le monde doit être « produktion » (vite dev local, comme la prod) et parler à
 *  127.0.0.1:9 (marqueur window.__JOSAN_WELT__ posé par src/supabase.js, sans clé), et AUCUN bandeau de monde de
 *  test ne doit être peint. Sinon arrêt code 3, avant toute mesure. Trace « monde vérifié : … » une fois. */
let tracé = false;
export async function weltPruefen(page) {
  const w = await page.evaluate(() => window.__JOSAN_WELT__ || null).catch(() => null);
  if (!w || w.umgebung !== "produktion" || !String(w.projekt || "").startsWith(BIDON)) {
    throw new Error("ARRÊT : la page ne parle pas au monde bidon (" + JSON.stringify(w && { umgebung: w.umgebung, local: String(w.projekt || "").startsWith(BIDON) }) + ")");
  }
  const bandeau = await page.evaluate(() => [...document.querySelectorAll("body > div")].some((e) => getComputedStyle(e).position === "fixed" && /·\s*TEST\s*$/.test((e.textContent || "").trim()))).catch(() => true);
  if (bandeau) throw new Error("ARRÊT : bandeau de monde de test peint — l'audit mesurerait un écran qui n'est pas celui de la prod");
  if (!tracé) { tracé = true; globalThis.__M3_WELT = "monde vérifié : " + w.umgebung + ", projet " + BIDON.replace("http://", "") + ", sans bandeau"; console.log(globalThis.__M3_WELT); }
  return w;
}

/** Coupe, sur tout le contexte, HTTP et WebSocket hors 127.0.0.1/localhost ; chaque tentative est poussée dans `fremd`. */
export async function abriter(ctx, fremd = []) {
  await ctx.routeWebSocket(/.*/, (ws) => { if (lokal(ws.url())) ws.connectToServer(); else { fremd.push("ws:" + ws.url()); ws.close(); } });
  await ctx.route("**/*", (r) => { const u = r.request().url(); if (lokal(u)) return r.continue(); fremd.push(u); return r.abort(); });
  return fremd;
}

/** L'identifiant du harnais MA (?mid=…) : c'est le slug d'une personne de la démo, il ne s'écrit donc PAS dans le
 *  dépôt — il vient de l'environnement (M3_MID). Lève s'il manque, au lieu de mesurer un MA vide. */
export function maMid() {
  const m = String(process.env.M3_MID || "").trim();
  if (!/^[a-z0-9-]{3,60}$/.test(m)) throw new Error("M3_MID manquant ou invalide : l'identifiant du harnais MA se passe par l'environnement");
  return m;
}
