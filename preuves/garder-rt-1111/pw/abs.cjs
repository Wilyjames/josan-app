const { chromium } = require("playwright");
(async () => {
  const br = await chromium.launch();
  for (const w of [390, 820, 1440]) {
  const p = await (await br.newContext({ viewport: { width: w, height: 900 } })).newPage();
  await p.route(/^(?!http:\/\/127\.0\.0\.1)/, (r) => r.abort());
  const cons = []; p.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") cons.push(m.text().slice(0, 250)); }); p.on("pageerror", (e) => cons.push("PE " + String(e).slice(0, 250)));
  p.on("dialog", (d) => { cons.push("DIALOG " + d.message().slice(0, 100)); d.dismiss(); });
  await p.goto("http://127.0.0.1:5174/?dev=dispo", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(7000);
  await p.getByText("Geschäftsführung", { exact: true }).first().click().catch(() => {}); await p.waitForTimeout(4000);
  await p.evaluate(() => document.querySelector(`[data-view="monat"]`).click()); await p.waitForTimeout(2500);
  const tabs = await p.evaluate(() => [...document.querySelectorAll("button")].filter((b) => b.offsetParent && /Abschluss|Monat/i.test(b.innerText)).map((b) => b.innerText.trim().slice(0, 50)));
  if (w === 390) console.log("TABS", JSON.stringify(tabs));
  const t = p.getByRole("button", { name: /Abschluss/ }).first();
  if (await t.count()) { const t0 = Date.now(); await t.click(); await p.waitForTimeout(2500); console.log(w, "ouvert", Date.now() - t0, "ms"); }
  const m = await p.evaluate(() => { const vw = document.documentElement.clientWidth; const hors = []; document.querySelectorAll(".kf-lt *, main *").forEach((e) => { const r = e.getBoundingClientRect(); if (r.width && r.right > vw + 1 && !e.closest(".table-scroll,[style*=overflow]") && getComputedStyle(e).position !== "fixed") hors.push(e.tagName + "." + String(e.className).slice(0, 30) + "@" + Math.round(r.right)); });
    const txt = document.body.innerText; return { sw: document.documentElement.scrollWidth, vw, hors: [...new Set(hors)].slice(0, 6), bad: (txt.match(/[^\n]{0,60}(undefined|NaN|Invalid Date|\[object)[^\n]{0,40}/g) || []).slice(0, 4),
      knoepfe: [...document.querySelectorAll("button")].filter((b) => b.offsetParent && b.closest(".kf-lt, main")).map((b) => b.innerText.trim()).filter(Boolean).slice(0, 25) }; });
  console.log(w, JSON.stringify(m).slice(0, 1500)); console.log(w, "console", JSON.stringify(cons.slice(0, 6)));
  await p.screenshot({ path: process.env.SHOT + `/abs-${w}.png` });
  await p.context().close();
  }
  await br.close();
})();
