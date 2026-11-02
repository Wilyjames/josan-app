#!/usr/bin/env node
// ============================================================
//  K4 · 29.10.2026 — K4-LESEN-DOKU · MA-WARM-REMOUNT (ma_schlank AN).
//  Gemessen (c845f8548) : kommt beim Warmstart das Profil vor dem App-Chunk,
//  nimmt AuthGate die Schale (MaSchlank), die die volle App in sich lädt. Ein
//  späteres Neurendern von AuthGate (TOKEN_REFRESHED : stündlich, oder aus einem
//  zweiten Tab) wählte den Einstieg neu, sprang auf App und baute die App ab und
//  wieder auf : Menü 1,2 s weg, 15 Daten-Requests neu (AUS : 2).
//  Bank : warm-zeit.mjs (K3-WARM) mit den opt-in-Optionen --app-verzoegern 3000
//  (App-Chunk am Server zurückgehalten, no-store ; daher Modus http) und
//  --token-erneuern ; je ein Build AN / AUS. Grün : AN ohne Remount und nach
//  dem TOKEN_REFRESHED nicht mehr Supabase-Requests als AUS.
//    node scripts/r355/ma-warm-remount.mjs [--laeufe 2] [--neu-bauen]
//  Ausgang 0 = grün ; 1 = rot ; 2 = Bank kaputt (u. a. : AN zeigte keine Schale).
//  DONNÉES INVENTÉES, nur localhost.
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const LAEUFE = String(arg("laeufe", 2));
const NEU = process.argv.includes("--neu-bauen") ? ["--neu-bauen"] : [];
const basis = process.env.BANK_TMP || os.tmpdir();
const tmp = fs.mkdtempSync(path.join(basis, "ma-warm-remount-"));

const z = {};
for (const s of ["aus", "an"]) {
  const json = path.join(tmp, s + ".json");
  const r = spawnSync(process.execPath, ["scripts/r355/warm-zeit.mjs", "--rollen", "mitarbeiter", "--geraete", "390", "--cpu", "4", "--rtt", "150",
    "--laeufe", LAEUFE, "--modi", "http", "--bis", "app", "--schwelle", "60000", "--app-verzoegern", "3000", "--token-erneuern",
    "--json", json, "--dist", path.join(basis, "josan-warmzeit-dist-ma-" + s), ...NEU],
  { stdio: ["ignore", "inherit", "inherit"], env: { ...process.env, VITE_MA_SCHLANK: s } });
  if (r.status === 2 || !fs.existsSync(json)) { console.error(`BANK KAPUTT (${s}): warm-zeit Ausgang ${r.status}`); process.exit(2); }
  z[s] = JSON.parse(fs.readFileSync(json, "utf8")).zeilen[0];
}
const { an, aus } = z;
console.log(`[remount] AN : Schale ${an.schale} ms, App ${an.bedienbar} ms, Remount ${an.remount}, Requests nach TOKEN_REFRESHED ${an.nach_refresh_sb} · AUS : Remount ${aus.remount}, Requests ${aus.nach_refresh_sb}`);
if (an.schale == null || an.bedienbar == null || aus.bedienbar == null || an.remount == null || aus.remount == null) { console.error("BANK KAPUTT: AN ohne Schale oder ohne Messung"); process.exit(2); }
const rot = [];
if (an.remount > 0) rot.push(`AN : die App wird nach TOKEN_REFRESHED neu aufgebaut (${an.remount}×)`);
if (aus.remount > 0) rot.push(`AUS : Remount ${aus.remount}×`);
if (an.nach_refresh_sb > aus.nach_refresh_sb) rot.push(`AN : ${an.nach_refresh_sb} Requests nach TOKEN_REFRESHED > AUS ${aus.nach_refresh_sb}`);
if (rot.length) { console.error("ROT: " + rot.join(" ; ")); process.exit(1); }
console.log("GRÜN: kein Remount, AN nicht mehr Requests als AUS.");
