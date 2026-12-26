import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
import { weltFaelle } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", E = process.env;
const BES = "/home/user/josan-app/docs/plan-1217/compte3/besoins/";
const wieProd = async (db) => { for (const f of ["concept_v2_praeferenzen_1220.sql", "concept-v2-sicht-audit-1220.sql", "concept-v2-dossier-statistik-1220.sql", "concept-v2-dossier-phasen-1220.sql", "concept-v2-dossier-mehrere-auftraege-1220.sql", "fix-v2-ja-veraltet-1220.sql", "concept-v2-pilot-passage-1220.sql"]) { try { await db.exec(fs.readFileSync(BES + f, "utf8")); } catch (e) { console.error("[besoin] " + f + " : " + e.message); } } };
const b = await bankStarten({ weltFertig: wieProd, karte: S + "/karte-prod.tsv", dist: E.DIST, bauen: false, welt: weltFaelle({}) });
const s = await b.sitzung({ drole: E.WER, breite: 1440, planspiel: false, skala: 1 }); const p = s.page; const ant = [];
p.on("response", async (r) => { const u = r.url(); if (new RegExp(E.MUSTER).test(u)) { let t = ""; try { t = (await r.text()).slice(0, +(E.LANG || 700)); } catch { t = "?"; } ant.push(r.status() + " " + u.replace(/^.*\/rest\/v1\//, "") + " ← " + (r.request().postData() || "").slice(0, 120) + " → " + t); } });
if (E.KONS) { p.on("console", (m) => { const t = m.text(); if (new RegExp(E.KONS).test(t)) console.log("KONS", m.type(), t.slice(0, 500)); }); p.on("pageerror", (e) => console.log("PAGEERR", String(e).slice(0, 400))); }
await s.geh("/plan"); if (E.VORHER) await p.waitForTimeout(+E.VORHER); await s.geh("/" + E.VIEW); await p.waitForTimeout(+(E.WARTE || 9000));
if (E.NUR_NAMEN) { const m = new Map(); for (const a of ant) { const k = a.split(" ← ")[0]; m.set(k, (m.get(k) || 0) + 1); } console.log([...m].map(([k, n]) => `${n}× ${k}`).join("\n")); } else for (const a of ant.slice(0, 12)) console.log(a); console.log("réponses:", ant.length);
if (E.SUCH) { const t = await p.evaluate(() => document.body.innerText); for (const w of E.SUCH.split("|")) { const i = t.indexOf(w); console.log("SUCH", w, i < 0 ? "ABSENT" : t.slice(i, i + 260).replace(/\s+/g, " ")); } }
if (E.RUFE) { for (const r of s.rufe.filter((x) => new RegExp(E.RUFE).test(JSON.stringify(x)))) console.log("RUF", JSON.stringify(r).slice(0, +(E.LANG || 700))); for (const r of s.http4.filter((x) => new RegExp(E.RUFE).test(JSON.stringify(x)))) console.log("HTTP4", JSON.stringify(r).slice(0, 700)); }
await s.zu(); await b.zu(); process.exit(0);
