#!/usr/bin/env node
// ============================================================
//  R3.5.5 · EXT-52 · MA-BOOT-BANK (28.10.2026) — Rolle mitarbeiter am Handy.
//
//  Auftrag (Koordinator #20, 20:25Z) : MA bedienbar ≤ 3 s warm, ≤ 5 s kalt
//  unter 390x844, CPU ×4, Netz Slow 4G. Byte-Budget für das MA-Eingangsbündel.
//
//  Vorher (28.10., boot-zeit.mjs dd0bb74e1, Median aus 3) :
//    kalt  (RTT 150 ms, 200 KB/s) : bedienbar 14407 ms, JS 2104 KB gz
//    warm* (RTT 150 ms, 100 MB/s) : bedienbar  5153 ms
//  * boot-zeit.mjs misst nur kalt (neuer Kontext, kein Cache) ; « warm »
//    nähert den Cache durch eine freie Leitung an : die Chunks kosten kein
//    Netz mehr, Parse/Ausführung (CPU ×4) und die Supabase-RTT bleiben.
//
//  Budget : 600 KB gz statisch vor « bedienbar ». Begründung : bei 200 KB/s
//  sind das 3 s Leitung, es bleiben ≈ 2 s für RTT, Lesungen und CPU bis 5 s.
//
//  Die Bank ruft boot-zeit.mjs (Besitzer EXT-27) unverändert auf und liest
//  dessen --json ; sie ändert keine Schwelle der Boot-Bank.
//
//    node scripts/r355/ma-boot-bank.mjs [--laeufe 3] [--nur kalt|warm] [--budget-kb 600] [--ma-schlank an|aus] [--kodierung br] [--modi-warm http] [--neu-bauen]
//  28.10. (Entscheid #20 6480818663) : --ma-schlank wird an boot-zeit.mjs
//  durchgereicht (Standard aus, wie boot-zeit) ; mit « an » misst die Bank
//  den schlanken MA-Einstieg (src/ma/MaSchlank.jsx). Schwellen unverändert.
//  28.10. (K3-BOOT, Auftrag Koordinator #20, ersetzt EXT-27/EXT-52) — MESSOBJEKT
//  KORRIGIERT. « warm » war bisher boot-zeit im KALTEN Kontext mit freier Leitung
//  (1e8 B/s) : kein Cache, gzip, no-store — nicht der Warmstart. Jetzt misst warm
//  scripts/r355/warm-zeit.mjs (K3-WARM abae207f3, unverändert übernommen) : echter
//  HTTP-Cache (kein route()), /assets/* immutable, Brotli, Slow 4G (RTT 150 ms,
//  200 KB/s), CPU ×4, Modus http (SW blockiert : nur der HTTP-Cache).
//  Das Byte-Budget (600 KB, Leitungsbytes vor « bedienbar ») gilt NUR kalt mit
//  ma_schlank AN — es ist das Budget des schlanken MA-Einstiegs. Mit AUS lädt der
//  MA die volle App wie heute : dort gilt nur die Boot-Schwelle (wie in der
//  8-Zeilen-Boot-Bank). Keine Schwelle gelockert : kalt 5000, warm 3000, Budget 600.
//  Ausgang 0 = grün ; 1 = rot ; 2 = Bank kaputt.
//  DONNÉES INVENTÉES (Welt der boot-bank). Nur localhost.
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const LAEUFE = String(arg("laeufe", 3));
const BUDGET_KB = Number(arg("budget-kb", 600));
const NUR = arg("nur", "");
const MA_SCHLANK = arg("ma-schlank", "aus") === "an" ? "an" : "aus";
const KODIERUNG = arg("kodierung", "gz") === "br" ? "br" : "gz";   // 28.10. Folge 1 (#20 6481288946) : br = Brotli-Größen wie Staging/Prod ; Standard gz (strenger), Schwellen und Budget unverändert
const MODUS_WARM = arg("modi-warm", "http");
const NEU_BAUEN = process.argv.includes("--neu-bauen") ? ["--neu-bauen"] : [];
const MODI = [
  { name: "kalt", skript: "scripts/r355/boot-zeit.mjs", schwelle: 5000 },
  { name: "warm", skript: "scripts/r355/warm-zeit.mjs", schwelle: 3000 },
].filter((m) => !NUR || m.name === NUR);
const tmpBasis = process.env.BANK_TMP || os.tmpdir();
const argumente = (m, json) => m.name === "kalt"
  ? ["--rollen", "mitarbeiter", "--geraete", "390", "--laeufe", LAEUFE, "--rtt", "150", "--bw", "2e5", "--cpu", "4", "--schwelle", String(m.schwelle),
    "--json", json, "--ma-schlank", MA_SCHLANK, "--kodierung", KODIERUNG, ...NEU_BAUEN]
  : ["--rollen", "mitarbeiter", "--geraete", "390", "--laeufe", LAEUFE, "--rtt", "150", "--bw", "2e5", "--cpu", "4", "--schwelle", String(m.schwelle),
    "--modi", MODUS_WARM, "--json", json, "--dist", path.join(tmpBasis, "josan-warmzeit-dist-ma-" + MA_SCHLANK), ...NEU_BAUEN];

const tmp = fs.mkdtempSync(path.join(tmpBasis, "ma-boot-"));
const rot = [];
for (const m of MODI) {
  const json = path.join(tmp, m.name + ".json");
  // warm-zeit.mjs baut mit process.env : der Schalter geht als VITE_MA_SCHLANK in den Build (eigenes dist je Schalter)
  const r = spawnSync(process.execPath, [m.skript, ...argumente(m, json)], { stdio: ["ignore", "inherit", "inherit"], env: { ...process.env, VITE_MA_SCHLANK: MA_SCHLANK } });
  if (r.status === 2 || !fs.existsSync(json)) { console.error(`BANK KAPUTT (${m.name}): ${path.basename(m.skript)} Ausgang ${r.status}`); process.exit(2); }
  const z = JSON.parse(fs.readFileSync(json, "utf8")).zeilen.find((x) => x.rolle === "mitarbeiter" && x.geraet === "390");
  if (!z) { console.error(`BANK KAPUTT (${m.name}): keine Zeile mitarbeiter/390`); process.exit(2); }
  const budgetGilt = m.name === "kalt" && MA_SCHLANK === "an";
  const kb = m.name === "kalt" ? z.statisch_kb_gz : z.netz_kb;
  const bytes = m.name === "kalt" ? `JS ${kb} KB ${KODIERUNG}` : `Netz ${kb} KB br (HTTP-Cache: ${z.aus_http_cache} Antworten)`;
  console.log(`[${m.name}, ma_schlank ${MA_SCHLANK}] bedienbar ${z.bedienbar} ms (Schwelle ${m.schwelle}) · ${bytes} (Budget ${budgetGilt ? BUDGET_KB + " KB" : "—"}) · SB ${z.supabase_n} Req${z.wellen != null ? " · Wellen " + z.wellen : ""}`);
  if (z.bedienbar == null || z.bedienbar > m.schwelle) rot.push(`${m.name}: bedienbar ${z.bedienbar} > ${m.schwelle} ms`);
  if (budgetGilt && kb > BUDGET_KB) rot.push(`${m.name}: JS ${kb} KB ${KODIERUNG} > Budget ${BUDGET_KB} KB`);
}
if (rot.length) { console.error("ROT: " + rot.join(" ; ")); process.exit(1); }
console.log(`GRÜN: MA-Boot innerhalb der Schwellen${MA_SCHLANK === "an" && MODI.some((m) => m.name === "kalt") ? " und des Byte-Budgets" : ""}.`);
