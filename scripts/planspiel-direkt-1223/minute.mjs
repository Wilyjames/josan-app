// C2-PLAN-BILD · 23.12.2026 — WAS RECHNET EINE MINUTE SPÄTER? Offene Stadt, nichts geändert: welche Teile laufen in jedem Durchgang danach, wie lange, mit wie vielen Anfragen.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/minute.mjs --dist <dist> --karte <CLES.tsv> [--eintraege 20000] [--minuten 3] [--drole chefin]
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs"; import { vieleEintraege } from "./viele-eintraege.mjs"; import { ohneAufgehobene, zeitachse } from "./zeitachse.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, warte = (ms) => new Promise((r) => setTimeout(r, ms));
const bank = await bankStarten({ karte: arg("karte"), an: ["planspiel:fassung_1223", "planspiel:innen_modell_1222", "fix:v2_fahrzeug_kette_1223"], dist: arg("dist") }); await vieleEintraege(bank.db, +arg("eintraege", 0));
const s = await bank.sitzung({ drole: arg("drole", "chefin"), breite: 1440, planspiel: false }), p = s.page; await ohneAufgehobene(s.ctx); await s.geh("/mein_zwilling"); await p.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 60000 }); await s.ruhig(15000);
console.log((await zeitachse(p, { zeilen: 12 }))); const R = []; p.on("request", (r) => { if (/\/(rest|functions)\/v1\//.test(r.url()) && r.method() !== "OPTIONS") R.push([Date.now(), new URL(r.url()).pathname.replace(/^.*\/v1\//, "")]); });
for (let m = 1; m <= +arg("minuten", 3); m++) {
  const ab = await p.evaluate(() => performance.now()), t = Date.now(); await warte(60000);
  const T = await p.evaluate((x) => performance.getEntriesByType("measure").filter((e) => /^psf\d?:/.test(e.name) && e.startTime >= x).map((e) => [e.name.replace(/^psf\d?:/, ""), Math.round(e.startTime - x), Math.round(e.duration)]), ab), Q = R.filter((x) => x[0] >= t);
  const n = new Map(); for (const [, w] of Q) n.set(w, (n.get(w) || 0) + 1);
  console.log(`— Minute ${m}: ${T.length} Messungen, ${Q.length} Anfragen\n  ${T.sort((a, b) => b[2] - a[2]).map(([a, b, c]) => `${a} ${b}+${c}`).join(" | ")}\n  ${[...n].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, z]) => `${k} ${z}`).join(", ")}`);
}
await s.zu(); await bank.zu(); process.exit(0);
