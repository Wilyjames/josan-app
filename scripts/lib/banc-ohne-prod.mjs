// ============================================================
//  12.11.2026 · GARDE NAVIGATEUR (A.chef-lib, ordre A 06:28Z + 06:42Z).
//
//  CONSTAT : un HeadlessChrome de banc a ouvert le realtime de la PROD. Les
//  conteneurs portent VITE_SUPABASE_URL_PRODUKTION / _KEY_PRODUKTION ;
//  src/supabase.js les prend d'abord, puis retombe EN DUR sur la prod ; un
//  serveur vite de banc sur 127.0.0.1 se croit « produktion »
//  (lib/umgebung.js) ; page.route coupe le HTTP mais pas les WebSocket.
//
//  CE QUE CE MODULE FERME :
//  ① `bancOhneProd()` — plugin vite. Tout serveur `serve` (vite dev, vitest,
//     createServer des bancs) remplace, AVANT que vite ne lise l'environnement,
//     toute adresse Supabase RÉELLE par une adresse morte (FAUX_URL) et sa clé
//     par une clé de banc. Une adresse déjà fausse (127.0.0.1, localhost,
//     bank.supabase.co des bancs à monde PGlite, *.invalid, *.test) est gardée.
//     L'adresse de production manquante est posée morte aussi : le repli codé
//     en dur de src/supabase.js ne sert plus jamais à un serveur de banc.
//     `vite preview` REFUSE de servir un dist/ qui porte une adresse réelle.
//     `vite build` (train 34) : voir ③.
//  ② `gardeNavigateur(pw)` — appelé par src/__tests__/setup-netzsperre.mjs :
//     chaque contexte Playwright coupe HTTP ET WebSocket vers un hôte
//     *.supabase.co réel, et NOTE la tentative. Les routes que le banc pose
//     ensuite passent devant (Playwright : la dernière route posée l'emporte).
//  ③ `buildPruefen(env)` — `vite build` (train 34, ordre A 06:45Z). src/supabase.js
//     n'a PLUS de repli codé en dur. Un build de DÉPLOIEMENT sans les quatre
//     variables VITE_SUPABASE_{URL,KEY}_{PRODUKTION,STAGING} (production :
//     les anciennes VITE_SUPABASE_URL / _KEY valent encore) ÉCHOUE, en les
//     nommant. Un build de BANC se reconnaît à son adresse staging FAUSSE
//     (bank.supabase.co, 127.0.0.1…) : sa production est posée morte, même
//     si le conteneur porte la vraie.
//  Sentinelles : src/__tests__/banc-ohne-prod/garde-navigateur.test.js,
//                src/__tests__/banc-ohne-prod/build-ohne-variablen.test.js.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { loadEnv } from "vite";

export const FAUX_URL = "http://127.0.0.1:9";
export const FAUX_KEY = "sb_publishable_banc_ohne_prod";

const FAUX_HOTES = new Set(["127.0.0.1", "localhost", "::1", "[::1]", "0.0.0.0", "bank.supabase.co"]);
/** Une adresse qui ne peut atteindre AUCUN projet Supabase réel. */
export function istFalscheAdresse(url) {
  let h;
  try { h = new URL(String(url)).hostname.toLowerCase(); } catch { return false; }
  return FAUX_HOTES.has(h) || h.endsWith(".invalid") || h.endsWith(".test") || h.endsWith(".localhost");
}
/** Un hôte Supabase RÉEL (tout *.supabase.co sauf le faux hôte des bancs). */
export function istEchterSupabaseHost(hostname) {
  const h = String(hostname || "").toLowerCase();
  return (h === "supabase.co" || h.endsWith(".supabase.co")) && !FAUX_HOTES.has(h);
}

const PAARE = [
  ["VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_KEY_PRODUKTION", true],
  ["VITE_SUPABASE_URL", "VITE_SUPABASE_KEY", true],
  ["VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_KEY_STAGING", false],
];

/** ① sur un objet d'environnement (process.env par défaut) : rend la liste des
 *  variables remplacées. `immer` : posée morte même absente (production). */
export function umgebungEntschaerfen(env = process.env) {
  const ersetzt = [];
  for (const [u, k, immer] of PAARE) {
    const da = env[u] != null && env[u] !== "";
    if (da && istFalscheAdresse(env[u])) continue;
    if (!da && !immer) continue;
    if (da) ersetzt.push(u);
    env[u] = FAUX_URL; env[k] = FAUX_KEY;
  }
  if (!env.VITE_UMGEBUNG) env.VITE_UMGEBUNG = "test";
  return ersetzt;
}

const ECHT_IM_TEXT = /https?:\/\/([a-z0-9-]+\.)*supabase\.co\b/gi;
/** `vite preview` : un dist/ qui porte une adresse Supabase réelle ne se sert pas. */
export function distPruefen(outDir) {
  const funde = [];
  const geh = (d) => {
    let liste = [];
    try { liste = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of liste) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) geh(p);
      else if (/\.(m?js|html)$/.test(e.name)) {
        const t = fs.readFileSync(p, "utf8");
        for (const m of t.matchAll(ECHT_IM_TEXT)) if (istEchterSupabaseHost(new URL(m[0]).hostname)) { funde.push(path.relative(outDir, p)); break; }
      }
    }
  };
  geh(outDir);
  return funde;
}

const BUILD_PFLICHT = [
  ["VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_URL"],
  ["VITE_SUPABASE_KEY_PRODUKTION", "VITE_SUPABASE_KEY"],
  ["VITE_SUPABASE_URL_STAGING"],
  ["VITE_SUPABASE_KEY_STAGING"],
];
/** ③ `vite build`. `env` : ce que le build lira (process.env + .env). `schreiben` :
 *  l'objet où poser l'adresse morte d'un build de banc (process.env par défaut).
 *  Rend { art: "banc" | "deploiement" } ; lève une erreur si une variable manque. */
export function buildPruefen(env, schreiben = process.env) {
  const wert = (n) => (env[n] != null ? String(env[n]).trim() : "");
  const staging = wert("VITE_SUPABASE_URL_STAGING");
  if (staging && istFalscheAdresse(staging)) {
    for (const [u, k] of PAARE.slice(0, 2)) if (!istFalscheAdresse(wert(u))) { schreiben[u] = FAUX_URL; schreiben[k] = FAUX_KEY; }
    return { art: "banc" };
  }
  const fehlt = BUILD_PFLICHT.filter((namen) => !namen.some((n) => wert(n))).map((namen) => namen[0]);
  if (fehlt.length) throw new Error(`[banc-ohne-prod] vite build REFUSÉ : il manque ${fehlt.join(", ")}. `
    + "src/supabase.js n'a plus de repli codé en dur : un build sans ses adresses ne part pas. "
    + "Déploiement : les quatre variables VITE_SUPABASE_{URL,KEY}_{PRODUKTION,STAGING}. "
    + "Banc : VITE_SUPABASE_URL_STAGING=https://bank.supabase.co (adresse fausse), la production est alors posée morte.");
  return { art: "deploiement" };
}

export function bancOhneProd() {
  return {
    name: "banc-ohne-prod",
    enforce: "pre",
    config(cfg, { command, isPreview, mode }) {
      if (command === "build") {
        const root = path.resolve(cfg.root || process.cwd());
        buildPruefen(loadEnv(mode || "production", path.resolve(root, cfg.envDir || "."), "VITE_"));
        return;
      }
      if (command !== "serve") return;
      if (isPreview) {
        const root = path.resolve(cfg.root || process.cwd());
        const outDir = path.resolve(root, (cfg.build && cfg.build.outDir) || "dist");
        const funde = distPruefen(outDir);
        if (funde.length) throw new Error(`[banc-ohne-prod] vite preview REFUSÉ : ${outDir} porte une adresse Supabase réelle (${funde.slice(0, 3).join(", ")}). `
          + "Un dist/ bâti avec les variables de prod ou de staging ne se sert jamais en local : rebâtis-le avec une adresse fausse.");
        return;
      }
      const ersetzt = umgebungEntschaerfen(process.env);
      if (ersetzt.length && !process.env.VITEST) console.warn(`[banc-ohne-prod] adresse(s) Supabase réelle(s) remplacée(s) par ${FAUX_URL} : ${ersetzt.join(", ")}`);
    },
  };
}

/** ② sur le module playwright : chaque contexte coupe HTTP et WebSocket vers un
 *  Supabase réel. Les tentatives vont dans `versuche` (lu par l'afterAll du setup). */
export function gardeNavigateur(pw, versuche = []) {
  if (!pw || pw.__bancOhneProd) return versuche;
  const httpMuster = (u) => { try { return istEchterSupabaseHost(new URL(u.href || u).hostname); } catch { return false; } };
  const wsMuster = (u) => { try { return istEchterSupabaseHost(new URL(u.href || u).hostname); } catch { return false; } };
  const sichern = async (ctx) => {
    if (!ctx || ctx.__bancOhneProd) return ctx;
    ctx.__bancOhneProd = true;
    await ctx.route(httpMuster, (route) => { versuche.push(`http ${route.request().url()}`); return route.abort("blockedbyclient"); });
    if (typeof ctx.routeWebSocket === "function")
      await ctx.routeWebSocket(wsMuster, (ws) => { versuche.push(`ws ${ws.url()}`); ws.close({ code: 1008, reason: "banc-ohne-prod" }); });
    return ctx;
  };
  const browserSichern = (b) => {
    if (!b || b.__bancOhneProd) return b;
    b.__bancOhneProd = true;
    const nc = b.newContext.bind(b);
    b.newContext = async (...a) => sichern(await nc(...a));
    b.newPage = async (...a) => { const ctx = await b.newContext(...a); const p = await ctx.newPage(); p.once("close", () => { ctx.close().catch(() => {}); }); return p; };   // comme Browser.newPage : le contexte part avec la page
    return b;
  };
  for (const name of ["chromium", "firefox", "webkit"]) {
    const typ = pw[name];
    if (!typ) continue;
    const launch = typ.launch.bind(typ);
    typ.launch = async (...a) => browserSichern(await launch(...a));
    if (typeof typ.launchPersistentContext === "function") {
      const lpc = typ.launchPersistentContext.bind(typ);
      typ.launchPersistentContext = async (...a) => sichern(await lpc(...a));
    }
    if (typeof typ.connectOverCDP === "function") {
      const cdp = typ.connectOverCDP.bind(typ);
      typ.connectOverCDP = async (...a) => browserSichern(await cdp(...a));
    }
  }
  pw.__bancOhneProd = true;
  return versuche;
}
