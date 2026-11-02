#!/usr/bin/env node
// ============================================================
//  R3.5.5 · K3-BOOT · MA-WARM-VERGLEICH (29.10.2026) — Befund Staging 3.5.5
//  96462dfc0 (#35 6485009356) : warm ist ma_schlank AN LANGSAMER als AUS
//  (12,6 / 7,6 / 8,1 s gegen 6,2 / 6,3 / 6,4 s, je 44 Requests).
//  Bank : warm AN ≤ warm AUS, gemessen bis die VOLLE App bedienbar ist
//  (warm-zeit.mjs --bis app : die Schale .ma-schlank ist abgelöst) — dort
//  endet auch die Staging-Messung (44 Requests = die App hat gelesen).
//  Methode warm-zeit.mjs (K3-WARM) : echter HTTP-Cache, kein route(),
//  immutable Assets, Brotli, SW erlaubt (wie Staging). Ein Build je Schalter
//  (VITE_MA_SCHLANK an / aus). Keine Schwelle der anderen Bänke berührt.
//    node scripts/r355/ma-warm-vergleich.mjs [--laeufe 5] [--modi sw] [--neu-bauen] [--bw 1.5e6]
//  Ausgang 0 = AN ≤ AUS in jedem Modus ; 1 = rot ; 2 = Bank kaputt. DONNÉES INVENTÉES, nur localhost.
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const LAEUFE = String(arg("laeufe", 5));
const MODI = String(arg("modi", "sw"));
const BW = String(arg("bw", "1.5e6"));
const NEU = process.argv.includes("--neu-bauen") ? ["--neu-bauen"] : [];
const basis = process.env.BANK_TMP || os.tmpdir();
const tmp = fs.mkdtempSync(path.join(basis, "ma-warm-vgl-"));

const ergebnis = {};
for (const s of ["aus", "an"]) {
  const json = path.join(tmp, s + ".json");
  const r = spawnSync(process.execPath, ["scripts/r355/warm-zeit.mjs", "--rollen", "mitarbeiter", "--geraete", "390", "--cpu", "4", "--rtt", "150", "--bw", BW,
    "--laeufe", LAEUFE, "--modi", MODI, "--bis", "app", "--schwelle", "60000", "--json", json, "--dist", path.join(basis, "josan-warmzeit-dist-ma-" + s), ...NEU],
  { stdio: ["ignore", "inherit", "inherit"], env: { ...process.env, VITE_MA_SCHLANK: s } });
  if (r.status === 2 || !fs.existsSync(json)) { console.error(`BANK KAPUTT (${s}): warm-zeit Ausgang ${r.status}`); process.exit(2); }
  ergebnis[s] = JSON.parse(fs.readFileSync(json, "utf8")).zeilen;
}
const rot = [];
for (const modus of MODI.split(",")) {
  const aus = ergebnis.aus.find((z) => z.modus === modus); const an = ergebnis.an.find((z) => z.modus === modus);
  if (!aus || !an || aus.bedienbar == null || an.bedienbar == null) { console.error(`BANK KAPUTT (${modus}): keine Zeile`); process.exit(2); }
  console.log(`[warm ${modus}] App bedienbar : AN ${an.bedienbar} ms (Schale ${an.schale} ms, SB ${an.supabase_n}) · AUS ${aus.bedienbar} ms (SB ${aus.supabase_n})`);
  if (an.bedienbar > aus.bedienbar) rot.push(`${modus}: AN ${an.bedienbar} > AUS ${aus.bedienbar} ms`);
}
if (rot.length) { console.error("ROT: warm mit ma_schlank AN langsamer als AUS : " + rot.join(" ; ")); process.exit(1); }
console.log("GRÜN: warm AN ≤ warm AUS.");
