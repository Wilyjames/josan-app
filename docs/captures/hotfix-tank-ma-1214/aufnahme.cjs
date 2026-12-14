const { chromium } = require("playwright");
const [,, out, ...cases] = process.argv;   // case = fall:an:dunkel:breite
(async () => {
  const b = await chromium.launch();
  for (const c of cases) {
    const [fall, an, dunkel, w] = c.split(":");
    const pg = await b.newPage({ viewport: { width: +w, height: w === "390" ? 844 : 900 }, deviceScaleFactor: 1 });
    const errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    await pg.goto(`http://localhost:5191/scripts/maquette/tank-1214.html?fall=${fall}&an=${an}&dunkel=${dunkel}`);
    await pg.waitForFunction(() => window.__ok === 1, null, { timeout: 60000 });
    await pg.waitForTimeout(2500);
    await pg.screenshot({ path: `${out}/tank-${w}-${dunkel === "1" ? "dunkel" : "hell"}-${an === "1" ? "an" : "aus"}-${fall}.png`, fullPage: true });
    if (errs.length) console.log(c, errs.slice(0, 3));
    await pg.close();
  }
  await b.close();
})();
