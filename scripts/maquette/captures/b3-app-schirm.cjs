require("../../sondes-garde/nur-vitest.cjs");   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
const { chromium } = require("../../lib/playwright-garde.mjs");
const [, , tab, w, out, dpr = String(530/390)] = process.argv;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: 900 }, deviceScaleFactor: +dpr, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T09:00:00Z"));
  const errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => { if (m.type() === "error" || /seedPalette/.test(m.text()) || /B3FRAG/.test(m.text())) errs.push(m.text().slice(0, 160)); });
  await p.addInitScript(() => { window.__B3DBG = 1; });
  await p.goto("http://localhost:5173/?dev=ma&welt=palette&mid=ma-13", { waitUntil: "networkidle" }).catch((e) => console.log(e.message));
  await p.waitForTimeout(5500);
  await p.evaluate(() => { document.querySelectorAll('[aria-label="Schließen"],[aria-label="schließen"]').forEach((b) => b.click()); });
  await p.getByRole("button", { name: /^Plan/ }).last().click().catch(() => {}); await p.waitForTimeout(800);
  await p.getByRole("button", { name: new RegExp("^" + tab) }).last().click().catch((e) => console.log("tab?", e.message.slice(0, 100)));
  await p.waitForTimeout(2500);
  if (process.env.DBG) console.log(await p.evaluate(async () => { const m = await import("/src/modules/kraftstoff/repository.js"); const st = await import("/src/lib/storage.js"); const r = {}; for (const id of ["ma-13", "MA-13"]) { try { const u = await m.kraftstoffRepository.uebersicht(id); r[id] = (u.anfragen || []).length + "/" + u.saldo; } catch (e) { r[id] = "err " + e.message; } } r.raw = JSON.stringify(await st.sGet(m.FUELREQ_KEY)).slice(0, 120); return JSON.stringify(r); }));
  if (process.env.NEUTRE) await p.addStyleTag({ content: ".macontent{padding-left:0!important;padding-right:0!important}" });
  const h = await p.evaluate(() => Math.max(document.documentElement.scrollHeight, ...[...document.querySelectorAll("*")].map((e) => e.scrollHeight)));
  await p.setViewportSize({ width: +w, height: Math.min(h, 6000) }); await p.waitForTimeout(800);
  await p.mouse.move(0, 0); await p.waitForTimeout(300); await p.screenshot({ path: out });
  console.log(out, w, h, errs.slice(0, 4)); await b.close();
})();
