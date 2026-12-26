import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
import { weltFaelle } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", E = process.env;
const BES = "/home/user/josan-app/docs/plan-1217/compte3/besoins/";
const wieProd = async (db) => { for (const f of ["concept_v2_praeferenzen_1220.sql", "concept-v2-sicht-audit-1220.sql", "concept-v2-dossier-statistik-1220.sql", "concept-v2-dossier-phasen-1220.sql", "concept-v2-dossier-mehrere-auftraege-1220.sql", "fix-v2-ja-veraltet-1220.sql", "concept-v2-pilot-passage-1220.sql"]) { try { await db.exec(fs.readFileSync(BES + f, "utf8")); } catch (e) {} } };
const b = await bankStarten({ weltFertig: wieProd, karte: S + "/karte-prod.tsv", dist: E.DIST, bauen: false, welt: weltFaelle({}) });
for (const br of (E.BREITE || "1440").split(",")) {
  const s = await b.sitzung({ drole: E.WER || "einsatzleiter", breite: +br, planspiel: false, skala: 2 }); await s.geh("/plan"); await s.geh("/mein_zwilling"); await s.page.waitForTimeout(3500); await s.ruhig();
  const ok = await s.page.evaluate((t) => { document.querySelectorAll(".toast").forEach((x) => { x.style.visibility = "hidden"; }); const z = [...document.querySelectorAll('[data-anker="mein-zwilling-neu"] li, [data-anker="mein-zwilling-neu"] button')].filter((x) => x.getBoundingClientRect().width > 0 && (x.innerText || "").includes(t)).sort((a, b) => a.innerText.length - b.innerText.length)[0]; if (!z) return false; z.scrollIntoView({ block: "center" }); return true; }, E.TEXT);
  await s.page.waitForTimeout(800); await s.page.screenshot({ path: `${S}/ende/${E.NAME}-${br}.png` }); console.log(br, "ligne trouvée :", ok); await s.zu();
}
await b.zu(); process.exit(0);
