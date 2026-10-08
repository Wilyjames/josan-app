// ============================================================
//  VT2609 · LE JUGEMENT — les neuf sondes d'oracle contre le monde joué.
//
//  Rejoue les sondes `vt2609-*` sur le staging sous le compte Master et
//  rend, en clair, l'écart entre ce que l'écran montre et ce que les
//  moteurs ont dérivé. C'est le seul verdict qui compte : un geste vert
//  qui ne fait pas le compte ne prouve rien.
//
//    node scripts/v10/kampagne/orakel.mjs [--rapport VT2609-ORAKEL-FIN.json]
// ============================================================
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { REPO_WURZEL } from "../repo-wurzel.mjs";

// 24.09.2026 : la racine se TROUVE (scripts/v10/repo-wurzel.mjs) — elle ne
// s'écrit plus en dur, sinon l'outil ne tourne que sur un seul poste.
const REPO = REPO_WURZEL;
const arg = (n, d) => { const i = process.argv.indexOf(n); return i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : d; };
const RAPPORT = arg("--rapport", "VT2609-ORAKEL-FIN.json");
const URL = process.env.JOSAN_V10_URL || "https://josan-app-staging.josan-cockpit.workers.dev";

const r = spawnSync(process.execPath, [REPO + "/scripts/v10/schirm/schirm.mjs", "--url", URL,
  "--profil", join(homedir(), "JosanV10", "profil-vt2609-master"), "--filtre", "vt2609-"],
  { env: { ...process.env, JOSAN_V10_KAMPAGNE: "1", JOSAN_V10_SCHIRM_RAPPORT: RAPPORT },
    encoding: "utf8", cwd: REPO, maxBuffer: 128 * 1024 * 1024 });

let j = null;
try { j = JSON.parse(readFileSync(REPO + "/docs/AUTOPILOT/V10/" + RAPPORT, "utf8")); }
catch (e) { console.error("rapport illisible :", String(e).slice(0, 200)); process.exit(2); }

let total = 0, verts = 0;
const ecarts = [];
// 11.09.2026 — LA SONDE DE L HORLOGE N EST PAS UN JUGE. `vt2609-uhr` prouve
// que l horloge de test tient ; elle n a rien a dire sur l argent du monde, et
// elle rend rouge des que le jugement tourne au temps reel, ce qui est le cas
// normal. Elle sort du lot de jugement, elle se joue a part.
// 08.10.2026 · LAUF 3 : `vt2609-uhr-neuladen` est la même famille (concept
// §3, §8) — elle pose l'horloge au 30.11 23:59:30 et prouve le rechargement
// et le changement de mois dans la page, elle ne lit ni l'argent ni l'oracle.
// Le filtre ne retenait que « vt2609-uhr » : un préfixe ne suffit pas, le nom
// entier doit être exclu, sinon la sonde de l'horloge entrerait au jugement
// et y rendrait rouge au temps réel comme son aînée l'a fait avant la 11.09.
const HORS_JUGEMENT = new Set(["vt2609-uhr", "vt2609-uhr-neuladen"]);
const JUGES = (j.sondes || []).filter((s) => !HORS_JUGEMENT.has(s.nom));
for (const s of JUGES) {
  const a = s.assertions || [];
  total += a.length; verts += a.filter((x) => x.ok).length;
  console.log(`${(s.verdict === "VERT" ? "vert " : "ROUGE")} ${String(s.nom).padEnd(34)} ${a.filter((x) => x.ok).length}/${a.length}`);
  for (const x of a) if (!x.ok) ecarts.push(`${s.nom} · ${String(x.phrase).slice(0, 150)}`);
}
console.log(`\n${verts}/${total} assertions au vert (${(verts / Math.max(1, total) * 100).toFixed(1)} %)`);
if (ecarts.length) {
  console.log(`\nLes ${ecarts.length} écarts :`);
  for (const e of ecarts.slice(0, 80)) console.log("  " + e);
  if (ecarts.length > 80) console.log(`  … ${ecarts.length - 80} de plus`);
}
process.exit(ecarts.length ? 1 : 0);
