const { chromium } = require("playwright");
(async () => {
  const br = await chromium.launch();
  const p = await br.newPage({ viewport: { width: 1440, height: 900 } });
  await p.route(/^(?!http:\/\/127\.0\.0\.1)/, (r) => r.abort());
  await p.goto("http://127.0.0.1:5174/?dev=dispo", { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(8000);
  const profile = await p.evaluate(() => [...document.querySelectorAll("button, [role=button]")].map((b) => b.innerText.trim()).filter((t) => t && t.length < 40).slice(0, 60));
  console.log("BOUTONS", JSON.stringify(profile));
  await p.getByText("Geschäftsführung", { exact: true }).first().click().catch((e) => console.log("pas de GF", e.message));
  await p.waitForTimeout(4000);
  const views = await p.evaluate(() => [...document.querySelectorAll("[data-view]")].map((e) => e.getAttribute("data-view")));
  console.log("VIEWS", JSON.stringify([...new Set(views)]));
  await br.close();
})();
