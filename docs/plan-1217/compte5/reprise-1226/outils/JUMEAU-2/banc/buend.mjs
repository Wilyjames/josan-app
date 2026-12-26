// WER= VIEW= : montre, dans les appels groupés, la demande de mesure et sa réponse
import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
import { weltFaelle } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", E = process.env, BES = "/home/user/josan-app/docs/plan-1217/compte3/besoins/";
const wieProd = async (db) => { for (const f of ["concept_v2_praeferenzen_1220.sql", "concept-v2-sicht-audit-1220.sql", "concept-v2-dossier-statistik-1220.sql", "concept-v2-dossier-phasen-1220.sql", "concept-v2-dossier-mehrere-auftraege-1220.sql", "fix-v2-ja-veraltet-1220.sql", "concept-v2-pilot-passage-1220.sql"]) { try { await db.exec(fs.readFileSync(BES + f, "utf8")); } catch (e) { console.error("[besoin] " + f + " : " + e.message); } } };
const b = await bankStarten({ weltFertig: wieProd, karte: S + "/karte-prod.tsv", dist: E.DIST, bauen: false, welt: weltFaelle({}) });
const s = await b.sitzung({ drole: E.WER, breite: 1440, planspiel: false, skala: 1 }); const p = s.page; const N = E.NAME || "zwilling_messung_lesen";
s.ctx.on("response", async (r) => { if (!/planspiel_buendel_lesen_1223/.test(r.url())) return; const q = r.request().postData() || ""; if (!q.includes(N)) return; let t = ""; try { t = await r.text(); } catch { t = "?"; }
  try { const a = JSON.parse(q), l = a.p_rufe || a.rufe || Object.values(a)[0], i = l.findIndex((x) => JSON.stringify(x).includes(N)), d = JSON.parse(t); console.log("DEMANDE", JSON.stringify(l[i]).slice(0, 300)); console.log("RÉPONSE", JSON.stringify(Array.isArray(d) ? d[i] : d).slice(0, +(E.LANG || 1200))); } catch (e) { console.log("BRUT", q.slice(0, 400), "→", t.slice(0, 600)); } });
await s.geh("/plan"); if (E.VORHER) await p.waitForTimeout(+E.VORHER); await s.geh("/" + E.VIEW); await p.waitForTimeout(+(E.WARTE || 15000));
await s.zu(); await b.zu(); process.exit(0);
