const R="/home/user/kopf"; const { bankStarten } = await import(R+"/scripts/planspiel-abnahme-1222/bank.mjs");
const S = process.argv[2], L = (process.argv[3] || "chefin,1440").split(";").map((x) => x.split(","));
const b = await bankStarten({ karte: "/home/user/plan/docs/plan-1217/controle/CLES-CONTROLE-H94.tsv" });
for (const [d, w] of L) { const s = await b.sitzung({ drole: d, breite: +w, skala: 2 }), p = s.page;
  const cdp = await p.context().newCDPSession(p);
  await p.evaluate(() => { window.LANG = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.LANG.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: "longtask", buffered: true }); });
  await cdp.send("Profiler.enable"); await cdp.send("Profiler.start");
  await p.waitForTimeout(40000); const { profile } = await cdp.send("Profiler.stop");
  await s.bild(`${S}/h-an-${d}-${w}.png`);
  const lang = await p.evaluate(() => window.LANG); console.log("==", d, w, "lange Aufgaben >1s", JSON.stringify(lang.filter((x) => x[1] > 1000)), "Summe", lang.reduce((a, x) => a + x[1], 0), "ms");
  const self = new Map(), dt = profile.timeDeltas, id = new Map(profile.nodes.map((n) => [n.id, n])); profile.samples.forEach((x, i) => { const n = id.get(x).callFrame, k = `${n.functionName}@${n.url.split("/").pop()}:${n.lineNumber}:${n.columnNumber}`; self.set(k, (self.get(k) || 0) + dt[i] / 1000); });
  console.log([...self].sort((a, c) => c[1] - a[1]).slice(0, 14).map(([k, v]) => `${Math.round(v)} ${k}`).join("\n"));
  console.log("kopf", await p.evaluate(() => (document.querySelector(".p22h") || { innerText: "KEIN" }).innerText.replace(/\n+/g, " / ")), JSON.stringify(await p.evaluate(() => { const y = (q) => { const e = document.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return [r.y | 0, r.height | 0]; }; return { kopf: y(".p22-kopf"), stadt: y(".ps1215"), alarm: y("[data-motor-kopf]"), hoch: innerHeight }; })));
  console.log("fehler", JSON.stringify(s.fehler || []).slice(0, 600)); }
process.exit(0);
