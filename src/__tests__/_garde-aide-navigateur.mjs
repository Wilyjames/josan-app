// ============================================================
//  M1.ba-14 · 12.11.2026 — GARDE COMMUNE DES AIDES NAVIGATEUR (pas un banc).
//  Ligne de M1, 09:36Z : corriger à la source les aides de la prod qui
//  lançaient le Chrome COMPLET (chemin explicite vers /opt/pw-browsers/chromium
//  ou CHROME_PATH). Le Chrome complet appelle Google dès son démarrage ; le
//  headless-shell par défaut de Playwright ne le fait pas.
//  Mêmes gestes que p099 / p015 :
//   ① le headless-shell par défaut (aucun chemin de lancement) ;
//   ② les WebSocket coupés (ou servis par le faux serveur du harnais) ;
//   ③ le paquet ne reçoit AUCUNE valeur VITE_SUPABASE_* du conteneur
//     (define à undefined, ou env filtré pour un `vite build` séparé) ;
//   ④ le paquet est vérifié : une valeur du conteneur dedans → le banc
//     ÉCHOUE (une exception, jamais un silence).
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";

const SUPA = /^VITE_SUPABASE_/;
const NAMEN = ["VITE_SUPABASE_URL", "VITE_SUPABASE_KEY", "VITE_SUPABASE_ANON_KEY", "VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_KEY_STAGING",
  "VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_KEY_PRODUKTION"];

/** ③ Les clés `import.meta.env.VITE_SUPABASE_*` toutes à `undefined`, pour un `define`. */
export function supaLeer(env = process.env) {
  const k = [...new Set([...NAMEN, ...Object.keys(env).filter((x) => SUPA.test(x))])];
  return Object.fromEntries(k.map((x) => ["import.meta.env." + x, "undefined"]));
}

/** ③ L'environnement d'un `vite build` séparé : sans VITEST/TEST/NODE_ENV (comme avant) ET sans aucune VITE_SUPABASE_*. */
export function envOhneSupa(env = process.env) {
  return Object.fromEntries(Object.entries(env).filter(([k]) => !/^VITEST|^TEST$|^NODE_ENV$/.test(k) && !SUPA.test(k)));
}

/** Le nom de la marque qu'un dist bâti sans les VITE_SUPABASE_* du conteneur porte (un dist sans elle est rebâti). */
export const MARKE = ".bank-ohne-container-env";
export const markeSetzen = (dist) => fs.writeFileSync(path.join(dist, MARKE), "bâti sans les VITE_SUPABASE_* du conteneur\n");
export const markeDa = (dist) => fs.existsSync(path.join(dist, MARKE));

/** Les valeurs VITE_SUPABASE_* du conteneur (assez longues pour ne pas être un hasard). */
export function containerWerte(env = process.env) {
  return Object.entries(env).filter(([k, v]) => SUPA.test(k) && v && v.length > 3).map(([, v]) => v);
}

/** ④ Un texte (paquet en mémoire) : lève si une valeur du conteneur y est. */
export function textPruefen(text, wo = "paquet", env = process.env) {
  const t = containerWerte(env).filter((v) => String(text).includes(v));
  if (t.length) throw new Error(`[garde navigateur] ${wo} : ${t.length} valeur(s) VITE_SUPABASE_* du conteneur dans le paquet — banc arrêté`);
  return true;
}

/** ④ Un dossier de build : lève si une valeur du conteneur est dans un .js/.html/.json/.webmanifest. Rend le nombre de fichiers lus. */
export function paketPruefen(dir, env = process.env) {
  const dateien = [];
  const lauf = (d) => { for (const n of fs.readdirSync(d)) { const f = path.join(d, n); if (fs.statSync(f).isDirectory()) lauf(f); else if (/\.(m?js|html|json|webmanifest)$/.test(n)) dateien.push(f); } };
  lauf(dir);
  if (!dateien.length) throw new Error(`[garde navigateur] ${dir} : paquet vide`);
  for (const f of dateien) textPruefen(fs.readFileSync(f, "utf8"), path.relative(dir, f), env);
  return dateien.length;
}

/** ④ Un serveur vite de dev : lève si sa table d'env porte une VITE_SUPABASE_* non vide. */
export function devEnvPruefen(server) {
  const env = (server && server.config && server.config.env) || {};
  const t = Object.keys(env).filter((k) => SUPA.test(k) && env[k]);
  if (t.length) throw new Error(`[garde navigateur] serveur vite : ${t.join(", ")} non vide(s) — banc arrêté`);
  return true;
}

/** ① Le headless-shell de Playwright est-il installé ? (le témoin des bancs qui se taisent sans navigateur) */
export function kopflosDa(env = process.env) {
  const basis = [env.PLAYWRIGHT_BROWSERS_PATH, path.join(os.homedir(), ".cache", "ms-playwright")].filter(Boolean);
  return basis.some((b) => { try { return fs.readdirSync(b).some((n) => /_headless_shell-\d+$/.test(n)); } catch { return false; } });
}

/** ① Les options de lancement : JAMAIS de chemin d'exécutable (le headless-shell par défaut). */
export const startOptionen = (args = []) => ({ args: ["--no-sandbox", ...args] });

/** ② Coupe tout WebSocket d'un contexte (les aides sans faux serveur temps réel). */
export const wsZu = (ctx) => ctx.routeWebSocket(/.*/, (ws) => ws.close());
