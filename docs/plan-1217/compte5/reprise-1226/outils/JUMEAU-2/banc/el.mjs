import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
import { weltFaelle } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", E = process.env;
const BES = "/home/user/josan-app/docs/plan-1217/compte3/besoins/";
const wieProd = async (db) => { for (const f of ["concept_v2_praeferenzen_1220.sql", "concept-v2-sicht-audit-1220.sql", "concept-v2-dossier-statistik-1220.sql", "concept-v2-dossier-phasen-1220.sql", "concept-v2-dossier-mehrere-auftraege-1220.sql", "fix-v2-ja-veraltet-1220.sql", "concept-v2-pilot-passage-1220.sql"]) { try { await db.exec(fs.readFileSync(BES + f, "utf8")); } catch (e) {} } };
const b = await bankStarten({ weltFertig: wieProd, karte: S + "/karte-prod.tsv", dist: E.DIST, bauen: false, welt: weltFaelle({}) });
for (const d of (E.WER || "einsatzleiter").split(",")) {
  const s = await b.sitzung({ drole: d, breite: 1440, planspiel: false, skala: 1 }); await s.geh("/plan"); await s.geh("/mein_zwilling"); await s.page.waitForTimeout(3500); await s.ruhig();
  for (let i = 0; i < 3; i++) { const k = await s.page.evaluate(() => { const b = [...document.querySelectorAll('[data-anker="mein-zwilling-neu"] button, [data-anker="mein-zwilling-neu"] summary')].filter((x) => x.getBoundingClientRect().width > 0).find((x) => /weitere[r]? Punkte?|neue anzeigen|Alle zeigen/.test(x.innerText)); if (!b) return null; b.click(); return b.innerText.trim().slice(0, 40); }); if (!k) break; console.log('  ouvert :', k); await s.page.waitForTimeout(1500); }
  const r = await s.page.evaluate((re) => { const t = document.querySelector('[data-anker="mein-zwilling-neu"]'); const all = (t ? t.innerText : document.body.innerText); window.__all = all; const z = all.split("\n").map((x) => x.trim()).filter(Boolean); const tref = z.map((x, i) => [x, i]).filter(([x]) => new RegExp(re, "i").test(x)).map(([x, i]) => z.slice(Math.max(0, i - 1), i + 3).join(" / ")); return { kopf: z.slice(0, 6).join(" / "), n: z.length, tref }; }, E.RE || "Ablauf|Schritt|Frist ");
  console.log(d, JSON.stringify(r, null, 1).slice(0, 2500)); console.log((await s.page.evaluate(() => window.__all)).split("\n").map((x) => x.trim()).filter(Boolean).join(" / ").slice(0, 3800)); await s.page.screenshot({ path: `${S}/ende/mz-${d}.png`, fullPage: true }); await s.zu();
}
await b.zu(); process.exit(0);
