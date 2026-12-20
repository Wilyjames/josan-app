#!/usr/bin/env node
// VITESSE 3 · 18.12.2026 — les lectures Supabase du démarrage, ramenées à leur source.
//   node scripts/vitesse-1218/stapel-karte.mjs <mesure.json> <dist avec .map> [--alle]
// Lit `start.supabase_detail` (messen.mjs --stapel --sourcemap) ; chaque cadre « fn@fichier:ligne:col » (0-indexé, CDP)
// devient « src/…:ligne ». Sortie : par requête (chemin + clé + début du corps), le nombre et les 3 premiers cadres
// hors de supabase.js / storage.js / la couche réseau.
import fs from "node:fs";
import path from "node:path";
import { SourceMapConsumer } from "source-map-js";

const [mesure, dist] = process.argv.slice(2);
const alle = process.argv.includes("--alle");
const det = JSON.parse(fs.readFileSync(mesure, "utf8")).start.supabase_detail || [];
const karten = new Map();
function karte(datei) {
  if (!karten.has(datei)) {
    const p = path.join(dist, "assets", datei + ".map");
    karten.set(datei, fs.existsSync(p) ? new SourceMapConsumer(JSON.parse(fs.readFileSync(p, "utf8"))) : null);
  }
  return karten.get(datei);
}
const NETZ = /node_modules|(^|\/)src\/lib\/(demoWeltNetz|fehlerZaehler|ohneSitzungWache|frische|lesePuffer|leseAufrufe)\.js|(^|\/)src\/supabase\.js|(^|\/)src\/lib\/storage\.js|(^|\/)src\/lib\/rohLesung\.js|(^|\/)src\/data\/(backendFlag|queryClient)\.js|fetch/;
function quelle(cadre) {
  const m = /@([^:@]+):(\d+):(\d+)$/.exec(cadre); if (!m) return null;
  const k = karte(m[1]); if (!k) return m[1] + ":" + (+m[2] + 1);
  const o = k.originalPositionFor({ line: +m[2] + 1, column: +m[3] });
  return o && o.source ? o.source.replace(/^.*?\/src\//, "src/") + ":" + o.line + (o.name ? " " + o.name : "") : null;
}
const gruppen = new Map();
for (const x of det) {
  const k = /key=eq\.([^&]+)/.exec(x.p);
  const name = x.p.split("?")[0].replace("/rest/v1/", "") + (k ? "[" + k[1] + "]" : "") + (x.body && x.p.includes("/rpc/") ? " " + x.body.slice(0, 60) : "");
  const qs = (x.stk || []).map(quelle).filter(Boolean);
  const eigen = qs.filter((q) => !NETZ.test(q)).slice(0, 4).join(" ⟵ ") || qs.slice(0, 3).join(" ⟵ ");
  const g = gruppen.get(name) || { n: 0, wo: new Map(), ms: [] };
  g.n++; g.ms.push(x.ms); g.wo.set(eigen, (g.wo.get(eigen) || 0) + 1); gruppen.set(name, g);
}
for (const [name, g] of [...gruppen].sort((a, b) => b[1].n - a[1].n)) {
  if (g.n < 2 && !alle) continue;
  console.log(`${g.n}× ${name}   (ms ${g.ms.join(",")})`);
  for (const [wo, n] of g.wo) console.log(`      ${n}× ${wo}`);
}
