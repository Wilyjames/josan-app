#!/usr/bin/env node
// ============================================================
//  PROFILS-1111 · verw-l · LE BANC DES FAUTES MESURÉES AU NAVIGATEUR (11.11.2026).
//  Chaque règle = une faute PR-verw-l-NN, jugée sur des COMPTES (fichiers, octets, requêtes, lignes rendues),
//  jamais sur un temps. ROUGE aujourd'hui, VERT quand la faute est corrigée.
//    node scripts/profils-1111/verw-l-banc.mjs --dist <build> [--nur 03,04]
//  Le banc joue lui-même UN passage court de la sonde (monde PGlite neuf, 1440, ligne coupée) par règle,
//  puis juge le JSON. Sortie : une ligne par règle « PR-verw-l-NN ROUGE|VERT … » ; code 1 s'il reste du rouge.
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = arg("dist");
const NUR = String(arg("nur", "")).split(",").filter(Boolean);
if (!DIST) { console.error("--dist <build> manque"); process.exit(2); }
const SONDE = new URL("./verw-l-sonde.mjs", import.meta.url).pathname;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "verw-l-banc-"));
const med = (x) => (x && typeof x === "object" && "med" in x ? x.med : x);
const max = (x) => (x && typeof x === "object" && "max" in x ? x.max : x);

/** Un passage de la sonde ; rend messungen[0]. */
function sonde(rolle, ansichten, extra = []) {
  const json = path.join(tmp, `${rolle}-${ansichten.replace(/,/g, "-")}-${extra.join("").replace(/\W/g, "")}.json`);
  if (!fs.existsSync(json)) {
    const r = spawnSync(process.execPath, [SONDE, "--rollen", rolle, "--geraete", "1440", "--laeufe", "1", "--leitung", "aus", "--ansichten", ansichten, "--dist", DIST, "--json", json, ...extra], { stdio: ["ignore", "ignore", "pipe"], encoding: "utf8" });
    if (r.status !== 0) { console.error("BANC CASSÉ : la sonde a rendu " + r.status + "\n" + String(r.stderr).slice(-600)); process.exit(2); }
  }
  return JSON.parse(fs.readFileSync(json, "utf8")).messungen[0];
}

export const REGELN = {
  "03": { titel: "le démarrage ne charge pas geteilt-spaet (plan des chunks : « der Boot nie »)", urteil() {
    const m = sonde("material", "lage", ["--ohne-onglets", "--saat", "0"]);
    const treffer = (m.start.chunks_vor_bedienbar || []).filter((c) => /^geteilt-spaet-/.test(c));
    return { rot: treffer.length > 0, zahl: `avant « utilisable » : ${med(m.start.vor_bedienbar_n)} fichiers, ${med(m.start.vor_bedienbar_kb_roh)} Ko bruts / ${med(m.start.vor_bedienbar_kb_gz)} Ko gz ; geteilt-spaet : ${treffer.join(", ") || "absent"}` };
  } },
  "04": { titel: "Fuhrpark : le démarrage ne relit pas tout state:dokumente (planFolger, naissance)", urteil() {
    const m = sonde("fuhrpark", "lage", ["--ohne-onglets", "--saat", "20"]);
    const gross = (m.start.req_top || []).filter((k) => /state:dokumente/.test(k) && Number((/ (\d+)KB$/.exec(k) || [])[1] || 0) >= 1024);
    return { rot: gross.length > 0, zahl: `requêtes du démarrage : ${med(m.start.req_n)}, ${max(m.start.req_kb_roh)} Ko bruts ; lecture(s) complète(s) : ${gross.join(" | ") || "aucune"}` };
  } },
};

if (process.argv[1] && process.argv[1].endsWith("verw-l-banc.mjs")) {
  let rot = 0;
  for (const [nr, r] of Object.entries(REGELN)) {
    if (NUR.length && !NUR.includes(nr)) continue;
    const u = r.urteil();
    if (u.rot) rot++;
    console.log(`PR-verw-l-${nr} ${u.rot ? "ROUGE" : "VERT"} — ${r.titel} — ${u.zahl}`);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  process.exit(rot ? 1 : 0);
}
