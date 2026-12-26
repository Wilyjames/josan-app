// K7 · 26.12.2026 — DIE VORSCHAU (Heute, Diese Woche, Dieser Monat) JE PROFIL : was steht da, führt jede Zeile irgendwohin, wie lange rechnet der Schirm ?
//   BANK_TMP=<d> node scripts/smart-7-1226/vorschau.mjs --karte <CLES.tsv> --dist <d> [--an <Schlüssel,…>] [--drole a,b] [--breite 390 --drossel 4] [--bild <Ordner>] --aus <Datei.json>
import fs from "node:fs"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const ALLE = "master,chefin,teamleiter,einsatzleiter,statistiker,kraftstoff,fuhrpark,verwaltung,lohn,material,lnb,projektmanager,unterkunft,fahrgemeinschaft,qm";
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), an: (arg("an") || "").split(",").filter(Boolean) }), aus = {}, breite = Number(arg("breite", "1440")), drossel = Number(arg("drossel", "1"));
for (const drole of arg("drole", ALLE).split(",")) try {
  const s = await bank.sitzung({ drole, breite, planspiel: false }), p = s.page; await s.geh("/lage"); await s.ruhig(20000);
  await p.waitForSelector('.lgn-denkt [data-anker="lage.horizonte"] .lgn-reiter', { timeout: 20000 }); await p.locator('.lgn-denkt [data-anker="lage.horizonte"]').first().scrollIntoViewIfNeeded(); await p.waitForTimeout(500); await p.waitForFunction(() => !/^\s*$|–|gezählt/.test(document.querySelector('.lgn-denkt [data-anker="lage.horizonte"] .lgn-reiter').innerText), null, { timeout: 25000 }).catch(() => {});
  if (drossel > 1) await (await p.context().newCDPSession(p)).send("Emulation.setCPUThrottlingRate", { rate: drossel });
  await p.evaluate(() => { window.__lang = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lang.push(Math.round(e.duration)))).observe({ entryTypes: ["longtask"] }); });
  const r = { reiter: {}, neben: [], ms: {} }, block = p.locator('.lgn-denkt [data-anker="lage.horizonte"]').first();
  for (const h of ["heute", "woche", "monat"]) {
    r.ms[h] = await p.evaluate(async (x) => { const k = document.querySelector(`.lgn-denkt [data-anker="lage.horizonte"] [data-horizont="${x}"]`), t = performance.now(); k.click(); await new Promise((f) => requestAnimationFrame(() => setTimeout(f, 0))); return Math.round(performance.now() - t); }, h);
    r.reiter[h] = await block.evaluate((b, x) => ({ kopf: b.querySelector(`[data-horizont="${x}"]`).innerText.replace(/\s+/g, " "), zeilen: [...b.querySelectorAll(".lgn-reihen > li")].map((l) => ({ t: l.innerText.replace(/\s+/g, " ").replace(/ ›/g, ""), knopf: !!l.querySelector("button") })), saetze: [...b.querySelectorAll(".zn-satz")].map((x1) => x1.innerText) }), h);
  }
  if (arg("bild")) { await block.scrollIntoViewIfNeeded(); const q = await block.boundingBox(), c = await p.context().newCDPSession(p), b = await c.send("Page.captureScreenshot", { format: "png", clip: { x: q.x, y: q.y + await p.evaluate(() => scrollY), width: q.width, height: q.height, scale: 1 }, captureBeyondViewport: true }); fs.writeFileSync(`${arg("bild")}/${drole}-${breite}.png`, Buffer.from(b.data, "base64")); }
  r.dimension = await p.evaluate(() => ((document.querySelector('[data-dimension="vorschau"] summary') || {}).textContent || null)); r.lang = await p.evaluate(() => window.__lang); r.fehler = s.konsole.filter((x) => /pageerror/.test(x));
  aus[drole] = r; console.log(drole, ...Object.values(r.reiter).map((x) => x.kopf), "|", String(r.dimension).replace(/\s+/g, " "), "| ms", Object.values(r.ms).join("/"), "| lang", r.lang.join(","), r.fehler.join(" ")); await s.zu();
} catch (e) { aus[drole] = { panne: String(e.message || e).slice(0, 160) }; console.log(drole, aus[drole].panne); }
fs.writeFileSync(arg("aus"), JSON.stringify(aus, null, 1)); process.exit(0);
