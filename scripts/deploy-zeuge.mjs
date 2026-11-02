// ============================================================
//  LE TÉMOIN DE LA BASCULE STAGING — 24.09.2026.
//
//  Il s'écrit APRÈS que wrangler a rendu la main sans erreur, jamais avant :
//  un wrangler qui tombe ne doit pas laisser derrière lui une preuve qui ment.
//  C'est la seule chose qui permette à la porte de production de distinguer
//  « le staging n'a rien reçu » de « le staging a reçu ce build, mais le bord
//  de Cloudflare n'a pas fini de converger ».
//
//  Il ne vit PAS dans dist/, qui est reconstruit à chaque build et qui
//  emporterait le témoin avec lui. Il vit à la racine, ignoré par git.
//
//  USAGE (dans la chaîne, après le wrangler du staging) :
//      node scripts/deploy-zeuge.mjs
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { ZEUGE_DATEI, paketAusDist } from "./lib/divergenz-datei.mjs";

const racine = process.cwd();
const paket = paketAusDist(racine);
if (!paket) {
  console.error("\nTÉMOIN NON ÉCRIT : aucun index-*.js lisible dans dist/index.html.");
  console.error("La porte de production refusera, et elle aura raison : rien ne prouve");
  console.error("que le staging a reçu ce build.\n");
  process.exitCode = 1;
} else {
  const commit = (() => {
    try { return execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: racine, encoding: "utf8" }).trim(); }
    catch { return ""; }
  })();
  const zeuge = { paket, zeit: Date.now(), iso: new Date().toISOString(), commit, welt: "staging" };
  fs.writeFileSync(path.join(racine, ZEUGE_DATEI), JSON.stringify(zeuge, null, 2) + "\n", "utf8");
  console.log(`✓ Témoin écrit : le staging a reçu ${paket}${commit ? ` (${commit})` : ""} à ${zeuge.iso}.`);
  console.log("  La porte de production l'acceptera pendant trente minutes.");
}
