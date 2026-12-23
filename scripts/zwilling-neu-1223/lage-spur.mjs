// Z5-SERVER · 23.12.2026 — ce qu'UNE ouverture de la Lage demande au serveur, appel par appel, avec ses arguments (app montée, base inventée). Même appel, mêmes arguments = « doppelt ».
//   BANK_TMP=<dossier> node scripts/zwilling-neu-1223/lage-spur.mjs --karte <CLES….tsv> [--profile chefin,einsatzleiter] [--an cle1,cle2] [--aus <json>]
import fs from "node:fs"; import crypto from "node:crypto"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, v = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? v : process.argv[i + 1]; };
const an = arg("an", "zwilling:nach_planspiel_1223,josan:zwilling_eins_1223").split(",").filter(Boolean), bank = await bankStarten({ karte: arg("karte"), dist: arg("dist") || undefined, an }), alles = {};
for (const drole of arg("profile", "chefin").split(",")) {
  const s = await bank.sitzung({ drole, breite: 360, planspiel: false }), l = []; let t0 = Date.now();
  await s.ruhig(30000, 1500); await s.geh("/chat").catch(() => {}); await s.ruhig(15000, 1500);
  // un rechargement sur la Lage : l'ouverture froide, comme au matin
  s.page.on("request", (r) => { const u = new URL(r.url()); if (!u.pathname.startsWith("/rest/v1/")) return; const p = r.postData() || "", a = u.pathname.slice(9) + (u.search || ""); l.push({ am: Date.now() - t0, weg: r.method() + " " + u.pathname.slice(9), args: (r.method() === "GET" ? u.search : p).slice(0, 220), k: crypto.createHash("md5").update(r.method() + a + p).digest("hex").slice(0, 10) }); });
  s.page.on("response", async (r) => { const u = new URL(r.url()); if (!u.pathname.startsWith("/rest/v1/")) return; const b = await r.body().catch(() => null), z = l.findLast((x) => x.weg.endsWith(u.pathname.slice(9)) && x.kb == null); if (z) { z.kb = b ? Math.round(b.length / 102.4) / 10 : null; z.st = r.status(); } });
  l.length = 0; t0 = Date.now(); await s.page.goto(new URL("/lage", s.page.url()).href); await s.ruhig(45000, 3000);
  alles[drole] = l; const n = {}; for (const x of l) { (n[x.weg] ||= { rufe: 0, k: new Set(), kb: 0, erst: x.am, letzt: 0 }); const y = n[x.weg]; y.rufe++; y.k.add(x.k); y.kb += x.kb || 0; y.letzt = x.am; }
  console.log(`\n## ${drole} : ${l.length} Lesungen, ${new Set(l.map((x) => x.k)).size} verschiedene mit Argumenten, ${Object.keys(n).length} Namen, ${Math.round(l.reduce((a, x) => a + (x.kb || 0), 0))} kB`);
  for (const [k, y] of Object.entries(n).sort((a, b) => b[1].rufe - a[1].rufe)) console.log(`${String(y.rufe).padStart(3)} (${y.k.size}) ${k.padEnd(52)} ${Math.round(y.kb)} kB  ${y.erst}–${y.letzt} ms`);
  await s.zu();
}
if (arg("aus")) fs.writeFileSync(arg("aus"), JSON.stringify(alles, null, 1)); await bank.zu(); process.exit(0);
