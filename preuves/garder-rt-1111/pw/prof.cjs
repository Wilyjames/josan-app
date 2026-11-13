const { chromium } = require("playwright");
(async () => {
  const br = await chromium.launch();
  const p = await (await br.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.route(/^(?!http:\/\/127\.0\.0\.1)/, (r) => r.abort());
  await p.goto("http://127.0.0.1:5174/?dev=dispo", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(7000);
  const t = await p.evaluate(() => document.body.innerText.slice(0, 1500));
  console.log(t);
  await br.close();
})();
