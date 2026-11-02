#!/usr/bin/env node
// ============================================================
//  EXT-08b · STUNDENLÖHNE SCHNELL — die Schwelle über der Lohn-Bank.
//
//  Spielt scripts/r34/lohn-bank/bank.mjs (gebaute App, PGlite-Double, Welt
//  VT2609 mit 120 MA, Netz 6 × RTT 250 ms) für die Ansicht « Stundenlöhne »
//  und prüft je Rolle :
//    · bereit_ms < 1000 (Ziel des Loses ; Messung Lohn-Perf/Deploy : 2,3 s) ;
//    · keine Schreibung ohne Geste (schreib leer).
//  Der Text-Vergleich (gleicher Text vorher/nachher) bleibt bei
//  scripts/r34/lohn-bank/texte-vergleich.mjs.
//
//    node scripts/ext08-tarif/stundenloehne-bank.mjs --dist <dir> [--cpu 4] [--rollen master] [--json <datei>]
//  Ausgang 0 = alle Rollen unter der Schwelle und ohne Schreibung.
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const SCHWELLE = Number(arg("schwelle", 1000));
const json = arg("json", path.join(os.tmpdir(), `ext08b-${process.pid}.json`));
const r = spawnSync(process.execPath, ["scripts/r34/lohn-bank/bank.mjs", "--ansichten", "^Stundenlöhne$",
  "--rollen", arg("rollen", "master"), "--cpu", arg("cpu", "4"), "--json", json, ...(arg("dist") ? ["--dist", arg("dist")] : [])],
{ stdio: ["ignore", "inherit", "inherit"], env: process.env });
if (r.status !== 0) { console.log("ROT — die Lohn-Bank lief nicht durch (" + r.status + ")"); process.exit(1); }
const { alle, cpu } = JSON.parse(fs.readFileSync(json, "utf8"));
const befunde = [];
for (const [rolle, zs] of Object.entries(alle)) {
  const z = zs.find((x) => x.ansicht === "Stundenlöhne");
  if (!z || z.fehlt) { befunde.push(`${rolle}: Ansicht Stundenlöhne nicht erreicht`); continue; }
  if (!(z.bereit_ms < SCHWELLE)) befunde.push(`${rolle}: bereit ${z.bereit_ms} ms ≥ ${SCHWELLE} ms (CPU×${cpu}, erst ${z.erst_ms} ms, ${z.req} req)`);
  if (z.schreib.length) befunde.push(`${rolle}: Schreibung ohne Geste — ${z.schreib.join(", ")}`);
}
console.log(befunde.length ? "ROT\n" + befunde.join("\n") : `GRÜN — bereit < ${SCHWELLE} ms bei CPU×${cpu}, keine Schreibung`);
process.exit(befunde.length ? 1 : 0);
