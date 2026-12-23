// C2-PLAN-BILD · 23.12.2026 — WO DIE ERSTE ÖFFNUNG IHRE ZEIT LÄSST: Lesen, Warten, Rechnen, Zeichnen. Der Motor läuft hier auf dem Faden des Bildschirms (kein Worker), damit EIN Profil
// alles sieht; seine Rechenzeit ist dieselbe. Am besten mit einem lesbaren Bau (host-bank.mjs --bauen <dist> --lesbar). Erfundene Welt.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/rechnung.mjs --dist <dist> --karte <CLES.tsv> [--bremse 1] [--roh <profil.json>] [--zeilen 60]
import fs from "node:fs"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, warte = (ms) => new Promise((r) => setTimeout(r, ms));
const bank = await bankStarten({ karte: arg("karte"), an: ["planspiel:fassung_1223", "planspiel:innen_modell_1222", "fix:v2_fahrzeug_kette_1223"], dist: arg("dist") }), K = '[data-geste="planspiel-reiter-planspiel"]';
await bank.db.query("delete from public.planspiel_fassung"); const s = await bank.sitzung({ drole: arg("drole", "chefin"), planspiel: false, breite: 1440 }), p = s.page;
await s.geh("/mein_zwilling"); await p.waitForSelector(K, { timeout: 60000 }); await s.ruhig(8000); await warte(4000);
await p.evaluate(() => { window.Worker = function () { throw new Error("Messung: kein Worker"); }; });
const c = await s.ctx.newCDPSession(p); if (+arg("bremse", 1) > 1) await c.send("Emulation.setCPUThrottlingRate", { rate: +arg("bremse") }); await c.send("Profiler.enable"); await c.send("Profiler.setSamplingInterval", { interval: 1000 });
const w0 = await p.evaluate(() => performance.now()); await c.send("Profiler.start"); await p.click(K);
let teile = []; for (let i = 0; i < 240; i++) { await warte(500); teile = await p.evaluate(() => performance.getEntriesByType("measure").filter((e) => /^psf\d?:/.test(e.name)).map((e) => [e.name, e.startTime, e.duration])); if (teile.filter((t) => t[0] === "psf:senden").length) break; }
await warte(1500); const { profile: P } = await c.send("Profiler.stop"); if (arg("roh")) fs.writeFileSync(arg("roh"), JSON.stringify(P));
const N = new Map(P.nodes.map((n) => [n.id, n])), vater = new Map(); for (const n of P.nodes) for (const k of n.children || []) vater.set(k, n.id);
const datei = (n) => (n.callFrame.url || "").split("/").pop().replace(/-[\w-]{8}\.js$/, ".js"), name = (n) => `${n.callFrame.functionName || "·"} ${datei(n)}:${n.callFrame.lineNumber + 1}`, selbst = new Map(), mit = new Map(), art = { frei: 0, Stadt: 0, React: 0, Rest: 0 };
P.samples.forEach((id, i) => { const dt = P.timeDeltas[i + 1] > 0 ? P.timeDeltas[i + 1] / 1000 : 0, n = N.get(id); if (/idle/.test(n.callFrame.functionName)) { art.frei += dt; return; } const k = name(n); selbst.set(k, (selbst.get(k) || 0) + dt); const da = new Set(); let stadt = false, react = false; for (let x = n; x; x = N.get(vater.get(x.id))) { const m = name(x); if (!da.has(m)) { da.add(m); mit.set(m, (mit.get(m) || 0) + dt); } if (/^(direkt|kern|buehne)/.test(datei(x))) stadt = true; if (/^vendor/.test(datei(x))) react = true; } art[stadt ? "Stadt" : react ? "React" : "Rest"] += dt; });
const o = (m, z) => [...m].sort((a, b) => b[1] - a[1]).slice(0, z).map(([k, v]) => `  ${String(Math.round(v)).padStart(6)} ms  ${k}`).join("\n"), z = +arg("zeilen", 60);
console.log("Faden:", Object.entries(art).map(([k, v]) => `${k} ${Math.round(v)} ms`).join(" · ")); console.log("Teile:", teile.map(([a, b, d]) => [a, Math.round(b - w0), Math.round(d)]).sort((a, b) => b[2] - a[2]).slice(0, 25).map((x) => x.join(" ")).join(" | "));
console.log("— selbst —\n" + o(selbst, z)); console.log("— mit allem, was sie rufen —\n" + o(mit, z * 2)); await s.zu(); await bank.zu(); process.exit(0);
