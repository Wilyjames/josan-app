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
//    node scripts/r355/ma-boot-bank.mjs [--laeufe 3] [--nur kalt|warm] [--budget-kb 600] [--ma-schlank an|aus] [--neu-bauen]
//  28.10., 2. Nachtrag (Entscheid #20 6481151131) : « warm » ist jetzt der ECHTE
//  Warmstart (boot-zeit --warm sw : SW zugelassen, kalter Vorlauf, dann Neuladen)
//  unter DERSELBEN Drosselung wie kalt (200 KB/s), nicht mehr die freie Leitung —
//  strenger, nicht schwächer. Schwelle 3000 ms und Budget unverändert. --neu-bauen
//  wird durchgereicht.
//  28.10. (Entscheid #20 6480818663) : --ma-schlank wird an boot-zeit.mjs
//  durchgereicht (Standard aus, wie boot-zeit) ; mit « an » misst die Bank
//  den schlanken MA-Einstieg (src/ma/MaSchlank.jsx). Schwellen unverändert.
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
const MODI = [
  { name: "kalt", bw: "2e5", schwelle: 5000 },
  { name: "warm", bw: "2e5", schwelle: 3000, extra: ["--warm", "sw"] },
].filter((m) => !NUR || m.name === NUR);

const tmp = fs.mkdtempSync(path.join(process.env.BANK_TMP || os.tmpdir(), "ma-boot-"));
const rot = [];
for (const m of MODI) {
  const json = path.join(tmp, m.name + ".json");
  const r = spawnSync(process.execPath, ["scripts/r355/boot-zeit.mjs", "--rollen", "mitarbeiter", "--geraete", "390", "--laeufe", LAEUFE,
    "--rtt", "150", "--bw", m.bw, "--cpu", "4", "--schwelle", String(m.schwelle), "--json", json, "--ma-schlank", MA_SCHLANK, ...(m.extra || []), ...(process.argv.includes("--neu-bauen") ? ["--neu-bauen"] : [])], { stdio: ["ignore", "inherit", "inherit"] });
  if (r.status === 2 || !fs.existsSync(json)) { console.error(`BANK KAPUTT (${m.name}): boot-zeit Ausgang ${r.status}`); process.exit(2); }
  const z = JSON.parse(fs.readFileSync(json, "utf8")).zeilen.find((x) => x.rolle === "mitarbeiter" && x.geraet === "390");
  if (!z) { console.error(`BANK KAPUTT (${m.name}): keine Zeile mitarbeiter/390`); process.exit(2); }
  console.log(`[${m.name}, ma_schlank ${MA_SCHLANK}] bedienbar ${z.bedienbar} ms (Schwelle ${m.schwelle}) · JS ${z.statisch_kb_gz} KB gz (Budget ${BUDGET_KB}) · SB ${z.supabase_n} Req · Wellen ${z.wellen}`);
  if (z.bedienbar == null || z.bedienbar > m.schwelle) rot.push(`${m.name}: bedienbar ${z.bedienbar} > ${m.schwelle} ms`);
  if (z.statisch_kb_gz > BUDGET_KB) rot.push(`${m.name}: JS ${z.statisch_kb_gz} KB gz > Budget ${BUDGET_KB} KB`);
}
if (rot.length) { console.error("ROT: " + rot.join(" ; ")); process.exit(1); }
console.log("GRÜN: MA-Boot innerhalb Schwelle und Byte-Budget.");
