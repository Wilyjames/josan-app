import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
import { weltFaelle } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", E = process.env;
const BES = "/home/user/josan-app/docs/plan-1217/compte3/besoins/";
const wieProd = async (db) => { for (const f of ["concept_v2_praeferenzen_1220.sql", "concept-v2-sicht-audit-1220.sql", "concept-v2-dossier-statistik-1220.sql", "concept-v2-dossier-phasen-1220.sql", "concept-v2-dossier-mehrere-auftraege-1220.sql", "fix-v2-ja-veraltet-1220.sql", "concept-v2-pilot-passage-1220.sql"]) { try { await db.exec(fs.readFileSync(BES + f, "utf8")); } catch (e) {} } };
const b = await bankStarten({ weltFertig: wieProd, karte: S + "/karte-prod.tsv", dist: E.DIST, bauen: false, welt: weltFaelle({}) });
for (const d of (E.WER || "chefin").split(",")) {
  const s = await b.sitzung({ drole: d, breite: 1440, planspiel: false, skala: 1 }); const p = s.page;
  await s.geh("/plan"); await s.geh("/entscheidungen"); await p.waitForTimeout(3500); await s.ruhig();
  const ort = await p.evaluate(() => location.pathname); if (ort !== "/entscheidungen") { console.log(d, "pas d'écran Entscheidungen :", ort); await s.zu(); continue; }
  for (const tab of ["Alle", "Kritisch", "Meine", "Qualität", "nicht gemessen"]) {
    const r = await p.evaluate((tab) => { const vis = (x) => x.getBoundingClientRect().width > 0; const k = [...document.querySelectorAll("button,[role=tab]")].filter(vis).find((x) => x.innerText.replace(/\s+/g, " ").trim().startsWith(tab + " ") && /\d+$/.test(x.innerText.trim())); if (!k) return null; const zahl = k.innerText.trim().match(/(\d+)$/)[1]; k.click(); return zahl; }, tab);
    await p.waitForTimeout(1500);
    const n = await p.evaluate(() => { const k = [...document.querySelectorAll('[data-anker="entscheidungen.dossier"]')].filter((x) => x.getBoundingClientRect().width > 0).length; const t = (document.querySelector('[data-anker="zne.bisher"]') || document.body).innerText.replace(/\s+/g, " "); const i = t.indexOf("nicht gemessen"); return { karten: k, text: t.slice(i + 14, i + 260) }; });
    console.log(`${d} · onglet « ${tab} » : compteur ${r} · cartes à l'écran ${n.karten} · ${n.text.slice(0, 200)}`);
  }
  await s.zu();
}
await b.zu(); process.exit(0);
