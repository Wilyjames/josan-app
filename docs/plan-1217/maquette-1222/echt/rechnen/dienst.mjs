// Lokale App mit der Kopie der echten Zeilen. Nur 127.0.0.1. Befehle: POST /js (im Fenster), POST /db (lokale Welt), POST /bild
process.env.BANK_TMP = "/tmp/claude-0/s/431028195639/scratchpad/echt94";
import http from "node:http"; import fs from "node:fs";
const S = "/tmp/claude-0/s/431028195639/scratchpad";
const { bankStarten } = await import(S + "/wt-echt/scripts/planspiel-abnahme-1222/bank.mjs");
const AN = ["planspiel:plan_konzept_1222", "planspiel:innen_modell_1222", "planspiel:wenn_eins_1222", "planspiel:wenn_eins_optionen_1222", "fix:ersatz_echte_personen_1222", "planspiel:baustelle_weg_1222"];
const bank = await bankStarten({ karte: S + "/bus/docs/plan-1217/controle/CLES-CONTROLE-H94.tsv", an: AN, dist: S + "/echt94/dist", bauen: false });
let s = null; const lies = (q) => new Promise((r) => { let b = ""; q.on("data", (d) => (b += d)); q.on("end", () => r(b)); });
const auf = async (drole = "chefin", breite = 1440) => { if (s) await s.zu().catch(() => {}); const t = Date.now(); s = await bank.sitzung({ drole, breite }); return { drole, s: Math.round((Date.now() - t) / 1000), griff: s.griff || null, zeiten: s.zeiten, http4: [...new Set(s.http4)].slice(0, 12), konsole: s.konsole.slice(0, 8), fremd: [...new Set(s.fremd)].slice(0, 5) }; };
http.createServer(async (q, a) => { const b = await lies(q); let r; try {
  if (q.url === "/auf") { const o = b ? JSON.parse(b) : {}; r = await auf(o.drole, o.breite); }
  else if (q.url === "/js") r = await s.page.evaluate(b);
  else if (q.url === "/db") r = (await bank.db.query(b)).rows;
  else if (q.url === "/geh") { await s.geh(b); r = "ok"; }
  else if (q.url === "/bild") { await s.page.screenshot({ path: b }); r = "ok"; }
  else if (q.url === "/log") r = { http4: [...new Set(s.http4)], konsole: s.konsole, schreiben: s.schreiben.length };
  else if (q.url === "/ende") { a.end("ok"); await bank.zu(); process.exit(0); }
  a.setHeader("content-type", "application/json"); a.end(JSON.stringify(r === undefined ? null : r)); } catch (e) { a.statusCode = 500; a.end(String((e && e.stack) || e).slice(0, 1500)); } }).listen(8899, "127.0.0.1", () => console.log("bereit"));
console.log(JSON.stringify(await auf()));
