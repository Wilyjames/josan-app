// C2-VITESSE — banc de MESURE de l'ouverture du Planspiel (app montée, semaine complète inventée : bank.mjs d'ABNAHME).
//  node scripts/c2-vitesse-ps/messen.mjs --karte <tsv> [--an k,k] [--ohne k,k] [--dist d] [--breiten 1440,390] [--laeufe 3] [--cpu 1] [--wechsel clé] [--profil f.cpuprofile] [--json f]
import fs from "node:fs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs");
const l = (s) => String(s || "").split(",").filter(Boolean);
const bank = await bankStarten({ karte: arg("karte"), an: l(arg("an")), ohne: ["concept:v2_erstes_bild_1219", ...l(arg("ohne"))], dist: arg("dist") });
if (process.argv.includes("--nur-welt")) { await bank.zu(); process.exit(0); }
const aus = [];
for (let i = 0; i < Number(arg("laeufe", 3)); i++) for (const breite of l(arg("breiten", "1440,390")).map(Number)) {
  const w = arg("wechsel"), wan = (i + aus.length) % 2 === 1; if (w) await bank.kartePosen([...l(arg("an")), ...(wan ? [w] : [])], ["concept:v2_erstes_bild_1219", ...l(arg("ohne")), ...(wan ? [] : [w])]);   // --wechsel <clé> : AUS et AN à tour de rôle, dans le même monde
  const s = await bank.sitzung({ drole: arg("drole", "chefin"), breite, planspiel: false });
  const p = s.page; await s.geh("/plan"); await s.ruhig(); await s.geh("/mein_zwilling");
  await p.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 30000 }); if (!arg("sofort")) { await s.ruhig(8000, 1500); await p.waitForTimeout(1500); }   // le préchargement du code a eu le temps
  const rtt = Number(arg("rtt", 0)); if (rtt) await p.route(/bank\.supabase\.co/, async (r) => { await new Promise((ok) => setTimeout(ok, rtt)); await r.fallback(); });   // latence réseau simulée, par appel
  const cdp = await s.ctx.newCDPSession(p); const cpu = Number(arg("cpu", 1)); if (cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  await cdp.send("Performance.enable"); const met = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]));
  const r0 = s.rufe.length;
  await p.evaluate(() => { const q = window.__q = { t0: 0, m: {}, lt: [] }; new PerformanceObserver((e) => { for (const x of e.getEntries()) q.lt.push([Math.round(x.startTime - q.t0), Math.round(x.duration)]); }).observe({ entryTypes: ["longtask"] });
    const takt = () => { const t = performance.now() - q.t0; const m = q.m; const n = (k, v) => { if (m[k] == null && v()) m[k] = Math.round(t); };
      n("bereit", () => window.PL_BEREIT === true); n("gemalt", () => document.querySelector(".ps1215 .pl-svg") && document.querySelectorAll(".ps1215 .pl-svg [data-o]").length > 20); n("gelesen", () => window.PL_APP && window.PL_APP.lesen); q.r = requestAnimationFrame(takt); };
    document.querySelector('[data-geste="planspiel-reiter-planspiel"]').addEventListener("pointerdown", () => { q.t0 = performance.now(); q.lt.length = 0; takt(); }, { capture: true }); });
  if (arg("profil") && i === 0) { await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 1000 }); await cdp.send("Profiler.start"); }
  const netz = []; let k0 = 0; p.on("request", (r) => { const u = new URL(r.url()); if (!/supabase/.test(u.host)) return; netz.push({ r, a: Math.round(performance.now() - k0), u: u.pathname.replace("/rest/v1/", "") + u.search.slice(0, 90) }); }); p.on("requestfinished", (r) => { const n = netz.find((x) => x.r === r); if (n) n.e = Math.round(performance.now() - k0); });
  if (arg("trace") && i === 0) await bank.browser.startTracing(p, { path: arg("trace").replace(".json", `-${breite}.json`), categories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "disabled-by-default-devtools.timeline.stack", "disabled-by-default-devtools.timeline.invalidationTracking", "disabled-by-default-blink.debug.layout"] });
  k0 = performance.now(); const m0 = await met(); await p.click('[data-geste="planspiel-reiter-planspiel"]');
  await p.waitForFunction(() => window.__q.m.gelesen != null, null, { timeout: 90000 }); await s.ruhig(20000, 1000); await p.waitForTimeout(800);
  const m1 = await met(); if (arg("profil") && i === 0) fs.writeFileSync(arg("profil").replace(".cpuprofile", `-${breite}.cpuprofile`), JSON.stringify((await cdp.send("Profiler.stop")).profile));
  if (arg("trace") && i === 0) await bank.browser.stopTracing();
  if (arg("netz") && i === 0) console.log("SERVER " + JSON.stringify(s.rufe.slice(r0).map((x) => [x[1].replace("/rest/v1/", ""), x[2]]).sort((a, b) => b[1] - a[1]).slice(0, 14)));
  if (arg("netz") === "voll" && i === 0) for (const n of netz) console.log(`   ${breite} ${n.a}-${n.e} ${n.r.method()} ${n.u}`);
  const q = await p.evaluate(() => ({ m: window.__q.m, lt: window.__q.lt, n: document.querySelectorAll(".ps1215 *").length, o: document.querySelectorAll(".ps1215 [data-o]").length }));
  const ltz = q.lt.length ? Math.max(...q.lt.map((x) => x[0] + x[1])) : 0;
  const z = { breite, i, ...(w ? { w: wan ? "an" : "aus" } : {}), ...q.m, letzterBlock: ltz, rufe: s.rufe.length - r0, script: Math.round((m1.ScriptDuration - m0.ScriptDuration) * 1000), layout: Math.round((m1.LayoutDuration - m0.LayoutDuration) * 1000), stil: Math.round((m1.RecalcStyleDuration - m0.RecalcStyleDuration) * 1000), n: q.n, o: q.o, bloecke: q.lt.filter((x) => x[1] >= 100), konsole: s.konsole.length };
  aus.push(z); console.log(JSON.stringify(z)); await s.zu();
}
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(aus));
await bank.zu(); process.exit(0);
