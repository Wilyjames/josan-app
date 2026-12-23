// Z4 23.12.2026 — le démarrage de l'app sur le banc (monde inventé) : écran prêt, blocs longs, profil (MODE=profil) ou nombre d'appels par fonction (MODE=zahl).
// usage : KARTE=cles.tsv AUS=dossier AN=clé DIST=… ORTE=/lage,/plan DROLE=chefin BREITE=360 MODE=profil|zeit|zahl N=3 SAUGEN=1
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
import fs from "fs";
const E = process.env, S = E.AUS || ".", MODE = E.MODE || "zeit";
const b = await bankStarten({ karte: E.KARTE, dist: E.DIST, bauen: false, an: (E.AN || "").split(",").filter(Boolean) });
const FEN = +(E.FENSTER || 9000);
for (const drole of (E.DROLE || "chefin").split(",")) {
  const s = await b.sitzung({ drole, breite: +(E.BREITE || 360), hoehe: 780, planspiel: false }), p = s.page;
  await p.addInitScript(() => { window.__l = []; try { new PerformanceObserver((x) => x.getEntries().forEach((e) => window.__l.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: "longtask", buffered: true }); } catch {}
    window.__t = {}; const __anker = () => { const t = performance.now(); while (performance.now() - t < 12); return t; }; window.__t.anker = __anker(); const g = () => { const c = document.querySelector(".shell .content"); const n = performance.now(); if (c && !window.__t.rahmen) window.__t.rahmen = Math.round(n); if (c) { const L = (c.textContent || "").length; window.__t.zeichen = L; if (L > 400) { window.__t.inhalt = Math.round(n); return; } } if (n < 20000) setTimeout(g, 50); }; g(); });
  for (const ort of (E.ORTE || "/").split(",")) for (let i = 0; i < +(E.N || 1); i++) {
    const c = await s.ctx.newCDPSession(p); await c.send("Emulation.setCPUThrottlingRate", { rate: +(E.RATE || 4) });
    s.rufe.length = 0; await c.send("Profiler.enable");
    if (MODE === "profil") { await c.send("Profiler.setSamplingInterval", { interval: 500 }); await c.send("Profiler.start"); }
    if (MODE === "zahl") await c.send("Profiler.startPreciseCoverage", { callCount: true, detailed: false });
    await p.goto(b.APP + ort, { waitUntil: "commit" }); await p.waitForTimeout(FEN);
    let P, Z; if (MODE === "profil") P = (await c.send("Profiler.stop")).profile; if (MODE === "zahl") Z = (await c.send("Profiler.takePreciseCoverage")).result;
    const m = await p.evaluate(() => ({ ...window.__t, l: window.__l, ort: location.pathname }));
    const l = m.l; console.log(`${drole} ${ort} → ${m.ort} #${i} rahmen ${m.rahmen} inhalt ${m.inhalt} zeichen ${m.zeichen} | blocs>200 ${l.filter((x) => x[1] > 200).length} max ${Math.max(0, ...l.map((x) => x[1]))} somme ${l.reduce((a, x) => a + x[1], 0)} | rufe ${s.rufe.length} | ${l.filter((x) => x[1] > 200).map((x) => x.join("+")).join(" ")}`);
    if (P) fs.writeFileSync(`${S}/prof-${drole}${ort.replace(/\W/g, "_")}.json`, JSON.stringify({ P, l, anker: m.anker }));
    if (Z) fs.writeFileSync(`${S}/zahl-${drole}${ort.replace(/\W/g, "_")}.json`, JSON.stringify(Z.map((f) => [f.url.split("/").pop(), f.functions.map((x) => [x.functionName, x.ranges[0].count, x.ranges[0].startOffset])]).filter((f) => f[0])));
    await c.send("Emulation.setCPUThrottlingRate", { rate: 1 }); await c.send("Profiler.disable"); await c.detach();
  }
  await s.zu();
}
await b.zu(); process.exit(0);
