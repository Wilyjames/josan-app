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

/** Arrête le processus (code 3) si vite a lu une vraie adresse Supabase. */
export function pruefe(server) {
  const e = (server && server.config && server.config.env) || {};
  const faux = Object.entries(e).filter(([k, v]) => /SUPABASE_URL/.test(k) && v !== BIDON);
  if (faux.length) { console.error("ARRÊT : vite a lu une vraie adresse Supabase (" + faux.map(([k]) => k).join(", ") + ")"); process.exit(3); }
  console.log("clés bidon vérifiées (" + Object.keys(e).filter((k) => /SUPABASE/.test(k)).length + " variables Supabase à 127.0.0.1:9 / bidon)");
}

const lokal = (u) => { try { const x = new URL(u); return x.protocol === "data:" || x.protocol === "blob:" || x.hostname === "127.0.0.1" || x.hostname === "localhost"; } catch { return false; } };

/** Coupe, sur tout le contexte, HTTP et WebSocket hors 127.0.0.1/localhost ; chaque tentative est poussée dans `fremd`. */
export async function abriter(ctx, fremd = []) {
  await ctx.routeWebSocket(/.*/, (ws) => { if (lokal(ws.url())) ws.connectToServer(); else { fremd.push("ws:" + ws.url()); ws.close(); } });
  await ctx.route("**/*", (r) => { const u = r.request().url(); if (lokal(u)) return r.continue(); fremd.push(u); return r.abort(); });
  return fremd;
}
