// usage: node dark.cjs <outdir> <port> <tab> <iso> [width=390]
// sombre réel : html[data-theme=dark] posé après montage, maintenu par observateur, fond .maapp mesuré.
const { chromium } = require("playwright");
const [, , OUT, PORT, TAB, ISO, W = "390"] = process.argv;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +W, height: 900 }, timezoneId: "Europe/Berlin", locale: "de-DE", colorScheme: "dark" });
  await p.clock.setFixedTime(new Date(ISO));
  await p.goto(`http://localhost:${PORT}/ma/${TAB}?dev=ma&welt=palette&mid=ma-13`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".maapp", { timeout: 60000 });
  await p.evaluate(() => { const h = document.documentElement; const set = () => { if (h.getAttribute("data-theme") !== "dark") h.setAttribute("data-theme", "dark"); }; set(); new MutationObserver(set).observe(h, { attributes: true, attributeFilter: ["data-theme"] }); });
  await p.waitForTimeout(2500);
  const wort = { heute: "Heute", plan: "Plan", stunden: "Stunden", team: "Team", tank: "Tank", material: "Material" }[TAB] || TAB;
  const k = p.locator(".tabbar button, .mx-tabbar button, nav button").filter({ hasText: new RegExp("^\\s*" + wort) }).last();
  if (await k.count()) await k.click();
  await p.waitForTimeout(8000);
  const info = await p.evaluate(() => ({ theme: document.documentElement.getAttribute("data-theme"), bg: getComputedStyle(document.querySelector(".maapp")).backgroundColor, sw: document.documentElement.scrollWidth }));
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  await p.setViewportSize({ width: +W, height: h }); await p.waitForTimeout(400);
  await p.screenshot({ path: `${OUT}/dark-${TAB}-${W}.png` });
  console.log(TAB, W, JSON.stringify(info));
  await b.close();
})();
