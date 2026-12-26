import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
import { weltFaelle } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", E = process.env;
const BES = "/home/user/josan-app/docs/plan-1217/compte3/besoins/";
const wieProd = async (db) => { for (const f of ["concept_v2_praeferenzen_1220.sql", "concept-v2-sicht-audit-1220.sql", "concept-v2-dossier-statistik-1220.sql", "concept-v2-dossier-phasen-1220.sql", "concept-v2-dossier-mehrere-auftraege-1220.sql", "fix-v2-ja-veraltet-1220.sql", "concept-v2-pilot-passage-1220.sql"]) { try { await db.exec(fs.readFileSync(BES + f, "utf8")); } catch (e) {} }
  const r = (await db.query("select value from public.app_state where key = 'state:koordination'")).rows[0]; const k = JSON.parse(r.value);
  for (const t of k.todos) if (t.id === "kette:funktion_folge:ln_anforderung:testdorf_ln_vorwoche:folge_2") t.deadline = "2027-01-04";
  await db.query("update public.app_state set value = $1 where key = 'state:koordination'", [JSON.stringify(k)]); };
const b = await bankStarten({ weltFertig: wieProd, karte: S + "/karte-prod.tsv", dist: E.DIST, bauen: false, welt: weltFaelle({}) });
const s = await b.sitzung({ drole: "lnb", breite: 1440, planspiel: false, skala: 1 }); const p = s.page;
await s.geh("/plan"); await s.geh("/mein_zwilling"); await p.waitForTimeout(4000); await s.ruhig();
const T = "LN anmahnen und Unterschrift";
const txt = () => p.evaluate(() => (document.querySelector('[data-anker="mein-zwilling-neu"]') || document.body).innerText.replace(/\s+/g, " "));
console.log("base :", JSON.stringify((await b.db.query("select id, offen, inhaber, frist::text from public.zwilling_fakten where id like 'netz:funktion_folge:ln_anforderung:%'")).rows));
let t = await txt(); console.log("liste principale, le pas y est :", t.includes(T), "·", t.slice(0, 120));
const ok = await p.evaluate(() => { const e = document.querySelector('[data-anker="zn.danach"]'); if (!e) return false; (e.querySelector("button") || e).click(); return true; }); await p.waitForTimeout(2500);
t = await txt(); console.log("« Was als Nächstes kommt » cliqué :", ok, "· le pas y est :", t.includes(T)); console.log(t.slice(0, 900)); await p.screenshot({ path: S + "/ende/fern.png", fullPage: true });
await s.zu(); await b.zu(); process.exit(0);
