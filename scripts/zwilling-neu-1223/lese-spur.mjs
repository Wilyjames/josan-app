// Z5-SERVER · 23.12.2026 — ce que chaque écran du Zwilling demande au serveur AUJOURD'HUI (app montée, base inventée, compte réel du banc).
//   BANK_TMP=<dossier> node scripts/zwilling-neu-1223/lese-spur.mjs --karte <CLES….tsv> [--profile chefin,lohn] [--orte /mein_zwilling,/zwilling_regler] [--aus <json>]
// Compte seulement ce qui part APRÈS l'ouverture de l'écran (l'app est déjà connectée et au repos).
import fs from "node:fs"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, v = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? v : process.argv[i + 1]; };
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist") || undefined }), alles = {};
await Promise.all(arg("profile", "chefin").split(",").map(async (drole) => {
  const s = await bank.sitzung({ drole, breite: +arg("breite", 390), planspiel: false }).catch((e) => ({ fehler: String(e) })); if (s.fehler) { alles[drole] = s.fehler; return; }
  await s.ruhig(20000);
  for (const ort of arg("orte", "/mein_zwilling,/zwilling_regler").split(",")) {
    s.rufe.length = 0; s.http4.length = 0; const t = Date.now(); await s.geh(ort); await s.ruhig(30000, 1500);
    const n = {}; for (const [m, p, ms] of s.rufe) { const k = m + " " + p.replace(/^\/rest\/v1\//, ""); (n[k] ||= [0, 0]); n[k][0]++; n[k][1] += ms; }
    alles[drole + " " + ort] = { rufe: s.rufe.length, ms: Date.now() - t, http4: [...new Set(s.http4)].slice(0, 12), text: (await s.page.evaluate(() => document.querySelector("main,#root").innerText)).replace(/\s+/g, " ").slice(0, 600), n: Object.fromEntries(Object.entries(n).sort((a, b) => b[1][1] - a[1][1])) };
    await s.geh("/lage"); await s.ruhig(8000);
  }
  await s.zu();
}));
if (arg("aus")) fs.writeFileSync(arg("aus"), JSON.stringify(alles, null, 1)); else console.log(JSON.stringify(alles, null, 1));
await bank.zu(); process.exit(0);
