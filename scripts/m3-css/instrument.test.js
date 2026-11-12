// =============================================================================
//  M3.chef-css · 12.11.2026 — LE SEUL LANCEUR des instruments navigateur m3-css (sonde, foto, explore, pilotes de
//  fenêtre). Décision A …1mqz (via M3 …d9qz) : un navigateur n'est permis que si
//   (a) l'arbre contient la garde @6dfaaf9adb (vérifié ici : git merge-base --is-ancestor) ;
//   (b) il est lancé PAR VITEST (setupFiles : setup-netzsperre + setup-banc-ohne-prod) — les instruments refusent `node` ;
//   (c) les 4 VITE_SUPABASE_* réelles sont retirées (env -u : lanceur-sur.sh), en plus des clés bidon de abri.mjs ;
//   + lanceur-piège de M2 (proxy qui refuse et compte), « tentatives sortantes : 0 » exigé.
//  Commande (depuis la racine du worktree d'audit, après rm -rf "${R:?}/dist") :
//    scripts/m3-css/lanceur-sur.sh env M3_INSTRUMENT=scripts/m3-css/sonde.mjs \
//      M3_ARGS='["--profils","gf","--themes","hell,dunkel","--onglets","--out","/chemin/gf.jsonl"]' \
//      npx vitest run --project baenke scripts/m3-css/instrument.test.js
//  M3_PREUVE=<fichier> (facultatif, défaut <M3_INSTRUMENT>.preuve.txt dans le dossier courant) : les lignes de preuve
//  (GARDE-OK, clés bidon, monde vérifié, requêtes/WebSocket) y sont écrites — vitest avale la console des tests verts.
//  Sans M3_INSTRUMENT, le fichier ne lance rien (il passe dans la suite ordinaire sans ouvrir de navigateur).
//  Un instrument est un module .mjs du worktree qui lit ses arguments dans globalThis.__M3_ARGS, refuse de tourner
//  sans process.env.VITEST, et pose globalThis.__M3_ERGEBNIS = { fremd } (requêtes coupées hors 127.0.0.1).
// =============================================================================
import { it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const GARDE = "6dfaaf9adb";
const ECHT = ["VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_URL"];

it("instrument navigateur m3-css, lancé par vitest sous la garde", async () => {
  const mod = process.env.M3_INSTRUMENT;
  if (!mod) return;
  // (a) la garde est dans l'arbre
  let garde = true;
  try { execFileSync("git", ["merge-base", "--is-ancestor", GARDE, "HEAD"], { stdio: "ignore" }); } catch { garde = false; }
  expect(garde, "GARDE absente de l'arbre : rien ne se lance").toBe(true);
  const preuve = [`GARDE-OK (${GARDE} ancêtre de ${execFileSync("git", ["rev-parse", "--short=10", "HEAD"], { encoding: "utf8" }).trim()})`];
  // (c) aucune adresse réelle dans l'environnement (env -u, puis seul le plugin de la garde peut y avoir posé 127.0.0.1:9)
  const reel = ECHT.filter((k) => process.env[k] && !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(process.env[k]));
  expect(reel, "variable Supabase réelle présente : lancer par scripts/m3-css/lanceur-sur.sh").toEqual([]);
  const ziel = path.resolve(mod);
  expect(ziel.startsWith(process.cwd() + path.sep), "instrument hors du worktree").toBe(true);
  globalThis.__M3_ARGS = ["node", ziel, ...JSON.parse(process.env.M3_ARGS || "[]")];
  globalThis.__M3_ERGEBNIS = null;
  await import(pathToFileURL(ziel).href);
  const r = globalThis.__M3_ERGEBNIS;
  expect(r, "l'instrument n'a pas rendu __M3_ERGEBNIS").toBeTruthy();
  preuve.push(`env : aucune adresse Supabase réelle (${ECHT.join(", ")})`, globalThis.__M3_CLES || "clés : NON VÉRIFIÉES",
    globalThis.__M3_WELT || "monde : NON VÉRIFIÉ", `requêtes hors 127.0.0.1 : ${r.fremd.length} (dont WebSocket : ${r.fremd.filter((u) => String(u).startsWith("ws:")).length})`,
    `instrument ${mod} ${process.env.M3_ARGS || "[]"} · fini ${new Date().toISOString()}`);
  fs.writeFileSync(process.env.M3_PREUVE || path.basename(mod) + ".preuve.txt", preuve.join("\n") + "\n");
  expect(globalThis.__M3_CLES, "pruefe(server) non appelé").toBeTruthy();
  expect(globalThis.__M3_WELT, "weltPruefen(page) non appelé").toBeTruthy();
  expect(r.fremd).toEqual([]);
}, 6 * 3600 * 1000);
