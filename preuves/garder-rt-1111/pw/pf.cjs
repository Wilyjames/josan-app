const { chromium } = require("playwright");
(async () => {
  const br = await chromium.launch();
  const p = await (await br.newContext({ viewport: { width: 390, height: 900 } })).newPage();
  await p.route(/^(?!http:\/\/127\.0\.0\.1)/, (r) => r.abort());
  const cons = []; p.on("console", (m) => { if (m.type() === "error") cons.push(m.text().slice(0, 200)); }); p.on("pageerror", (e) => cons.push(String(e)));
  await p.goto("http://127.0.0.1:5174/?dev=dispo", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(7000);
  await p.getByText("Geschäftsführung", { exact: true }).first().click().catch(() => {}); await p.waitForTimeout(4000);
  await p.evaluate(() => document.querySelector(`[data-view="projekte"]`).click()); await p.waitForTimeout(2000);
  await p.getByText("Kaiserslautern Hbf").first().click(); await p.waitForTimeout(2000);
  await p.getByRole("button", { name: /▸ 1 Baustelle/ }).first().click(); await p.waitForTimeout(600);
  const zeile = await p.locator(".pj-bst").first().innerText(); console.log("LIGNE", zeile);
  await p.locator('[data-anker="projekte.kw-postfach"]').first().click(); await p.waitForTimeout(2500);
  console.log("TITRE", await p.evaluate(() => document.title + " | " + location.pathname + location.search + " | " + (document.querySelector("h1,.sec-t") || {}).innerText));
  console.log("CONSOLE", JSON.stringify(cons));
  await p.screenshot({ path: process.env.SHOT + "/pf-390.png" });
  await br.close();
})();
