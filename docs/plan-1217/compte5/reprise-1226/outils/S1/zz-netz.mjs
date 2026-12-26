const { bankStarten } = await import(process.cwd() + "/scripts/planspiel-abnahme-1222/bank.mjs");
const bank = await bankStarten({ karte: process.env.KARTE, an: [] }); if (process.env.NUR_BAU) process.exit(0);
for (const [drole, q] of [["lohn", "Welche Löhne sind noch offen?"], ["chefin", "Welcher Auftrag endet diesen Monat?"], ["verwaltung", "Wer hat noch viel Resturlaub?"], ["master", "Was wurde heute geändert?"]]) {
  const s = await bank.sitzung({ drole, breite: 390, hoehe: 900, planspiel: false }); await s.geh("/assistent"); await s.ruhig(15000, 900);
  const c = await s.page.context().newCDPSession(s.page); await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  let t0 = 0; const l = []; s.page.on("requestfinished", async (r) => { const t = r.timing(); l.push([Math.round(Date.now() - t0), Math.round(t.responseEnd), r.url().replace(/^https?:\/\/[^/]+/, "").slice(0, 90)]); });
  const feld = s.page.locator('[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])').first(); await feld.fill(q);
  await s.page.evaluate(() => { window.__lang = []; new PerformanceObserver((x) => { for (const e of x.getEntries()) window.__lang.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ entryTypes: ["longtask"] }); });
  t0 = Date.now(); const p0 = await s.page.evaluate(() => performance.now()); await feld.press("Enter");
  let r = ""; do { await s.page.waitForTimeout(60); r = await s.page.evaluate(() => { const a = [...document.querySelectorAll(".ja-antwort")]; return a.length ? a[a.length - 1].innerText : ""; }); } while ((!r || /wird gelesen|noch nicht gelesen. Kommt/.test(r)) && Date.now() - t0 < 9000);
  console.log(`\n## ${drole} ${Date.now() - t0} ms ; lange Aufgaben`, JSON.stringify((await s.page.evaluate(() => window.__lang)).map(([a, d]) => [Math.round(a - p0), d])));
  const js = l.filter((x) => /\.js/.test(x[2])), da = l.filter((x) => !/\.js/.test(x[2])); console.log("js", js.length, js.map((x) => Math.round(x[0]) + ":" + x[2].split("/").pop().replace(/-[^-]{6,10}\.js.*/, "")).join(" ")); console.log("Daten", da.length, da.slice(-9).map((x) => x[0] + ":" + x[2].slice(9, 50)).join(" "));
  await s.zu?.(); }
process.exit(0);
