#!/usr/bin/env node
// ============================================================
//  START-RPC 1218 — les appels zwilling_* / autopilot_* / netz_* / vernetzung_* que le DÉMARRAGE envoie, par profil.
//  Entrée : les mesures de messen.mjs (une par profil, `start.rpc` : nom, statut, code, corps), clés de PROD-STAND.
//    node scripts/vitesse-1218/start-rpc.mjs <dossier des mesures> <PROD-STAND.md> [--fixture <fixture.json>] [--an k1,k2] [--aus k3] [--pruefen]
//  Sortie (--fixture) : la liste figée lue par le banc src/__tests__/start-rpc-1218/start-rpc-pglite.test.js
//    { schluessel: {clé: an|aus}, aufrufe: [{ profil, name, body }] } — un appel par (profil, nom, corps).
//  --pruefen : code 1 si un appel du démarrage a reçu 401/403 (42501) ou 55000 (clé AUS) — le même jugement que le banc,
//  sur le démarrage réel (à relancer après une pose : messen.mjs --rolle <p> --json <dossier>/<p>.json).
// ============================================================
import fs from "node:fs";
import path from "node:path";

const [dir, prodStand] = process.argv.slice(2);
const arg = (n) => { const i = process.argv.indexOf("--" + n); return i < 0 ? null : process.argv[i + 1]; };
const FAMILIE = /^rpc\/(zwilling|autopilot|netz|vernetzung)_/;
const PROFIL = { mitarbeiter: "ma" };   // banc m2-s-droits : le Mitarbeiter s'appelle « ma »

const schluessel = {};
for (const m of fs.readFileSync(prodStand, "utf8").matchAll(/^\| `([^`]+)` \| `([^`]+)` \|$/gm)) schluessel[m[1]] = m[2];
for (const k of String(arg("an") || "").split(",").filter(Boolean)) schluessel[k] = "an";   // clés passées AN en prod après PROD-STAND (message COORD)
for (const k of String(arg("aus") || "").split(",").filter(Boolean)) schluessel[k] = "aus";

const aufrufe = []; const gesehen = new Set(); const fehler = [];
for (const f of fs.readdirSync(dir).filter((x) => /^[a-z]+\.json$/.test(x)).sort()) {
  const rolle = f.replace(/\.json$/, "");
  const d = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  for (const x of (d.start && d.start.rpc) || []) {
    if (!FAMILIE.test(x.name)) continue;
    if (x.status === 401 || x.status === 403 || x.code === "42501" || x.code === "55000") fehler.push(`${rolle} ${x.name} ${x.status} ${x.code}`);
    const profil = PROFIL[rolle] || rolle; const name = x.name.replace(/^rpc\//, ""); const body = x.body || "{}";
    const k = `${profil}|${name}|${body}`;
    if (gesehen.has(k)) continue; gesehen.add(k);
    aufrufe.push({ profil, name, body });
  }
}
if (arg("fixture")) fs.writeFileSync(arg("fixture"), JSON.stringify({ quelle: "scripts/vitesse-1218/start-rpc.mjs (messen.mjs --netz aus, clés PROD-STAND-1218)", schluessel, aufrufe }, null, 1) + "\n");
const proName = {}; for (const a of aufrufe) (proName[a.name] = proName[a.name] || new Set()).add(a.profil);
for (const [n, p] of Object.entries(proName).sort()) console.log(`${n} : ${[...p].sort().join(", ")}`);
console.log(`${aufrufe.length} appels (profil × nom × corps), ${Object.keys(proName).length} RPC ; refusés au démarrage : ${fehler.length}`);
for (const e of fehler) console.log("  REFUS " + e);
if (process.argv.includes("--pruefen") && fehler.length) process.exit(1);
