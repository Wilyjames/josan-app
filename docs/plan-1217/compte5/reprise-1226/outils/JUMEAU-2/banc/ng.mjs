// WER=a,b VIEWS=x,y BREITE= : compte et liste les phrases « nicht gelesen / nicht gemessen » visibles
import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
import { weltFaelle } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", E = process.env, OUT = S + "/ng"; fs.mkdirSync(OUT, { recursive: true });
const BES = "/home/user/josan-app/docs/plan-1217/compte3/besoins/";
const wieProd = async (db) => { for (const f of ["concept_v2_praeferenzen_1220.sql", "concept-v2-sicht-audit-1220.sql", "concept-v2-dossier-statistik-1220.sql", "concept-v2-dossier-phasen-1220.sql", "concept-v2-dossier-mehrere-auftraege-1220.sql", "fix-v2-ja-veraltet-1220.sql", "concept-v2-pilot-passage-1220.sql"]) { try { await db.exec(fs.readFileSync(BES + f, "utf8")); } catch (e) { console.error("[besoin] " + f + " : " + e.message); } } };
const b = await bankStarten({ weltFertig: wieProd, karte: S + "/karte-prod.tsv", dist: E.DIST, bauen: false, welt: weltFaelle({}) });
const alle = new Map(); let summe = 0;
for (const d of E.WER.split(",")) { let s; try { s = await b.sitzung({ drole: d, breite: +(E.BREITE || 1440), planspiel: false, skala: 1 }); } catch (e) { console.log(d, "pas de compte"); continue; }
  const p = s.page; await s.geh("/plan");
  for (const v of E.VIEWS.split(",")) { await s.geh("/" + v); await p.waitForTimeout(+(E.WARTE || 6000)); await s.ruhig();
    const r = await p.evaluate(() => { const w = document.querySelector("main") || document.body; const z = w.innerText.split(/\n+/).map((x) => x.replace(/\s+/g, " ").trim()).filter((x) => /nicht gelesen|nicht gemessen|nicht lesbar|konnte gerade nicht/i.test(x)); return { ort: location.pathname, z }; });
    summe += r.z.length; console.log(`${d} ${v} (${r.ort}) : ${r.z.length}`); for (const z of r.z) { const k = v + " | " + z.slice(0, 160); alle.set(k, [...(alle.get(k) || []), d]); }
    fs.writeFileSync(`${OUT}/${v || "start"}-${d}.txt`, await p.evaluate(() => (document.querySelector("main") || document.body).innerText));
    await p.screenshot({ path: `${OUT}/${v || "start"}-${d}.png`, fullPage: true }).catch(() => {}); }
  console.log("   4xx:", [...new Set(s.http4.map((x) => x.slice(0, 150)))].filter((x) => !/admin-accounts|zurueck_grund/.test(x)).join(" || ").slice(0, 1500)); await s.zu(); }
console.log("== TOTAL", summe); for (const [k, w] of [...alle].sort((a, b) => b[1].length - a[1].length)) console.log(`${w.length}× [${w.join(",")}] ${k}`);
await b.zu(); process.exit(0);
