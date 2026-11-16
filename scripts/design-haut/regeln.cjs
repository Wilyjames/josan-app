// Welche CSS-Regeln treffen ein Element wirklich ? (Hilfsbank DESIGN-HAUT)
// node scripts/design-haut/regeln.cjs <view> "<selektor>" [dark] [port]
const { chromium } = require("playwright");
(async () => {
  const [view, sel, dark, port = "5204"] = process.argv.slice(2);
  const br = await chromium.launch();
  const p = await br.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(`http://localhost:${port}/?dev=dispo`);
  await p.waitForTimeout(9000);
  await p.getByText("Geschäftsführung", { exact: true }).first().click();
  await p.waitForTimeout(6000);
  await p.evaluate((v) => document.querySelector(`.side [data-view="${v}"]`)?.click(), view);
  await p.waitForTimeout(3500);
  if (dark) await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  const out = await p.evaluate((s) => {
    const el = document.querySelector(`.content ${s}`) || document.querySelector(s);
    if (!el) return "kein Element";
    const r = [];
    for (const sh of document.styleSheets) {
      let rules; try { rules = sh.cssRules; } catch { continue; }
      const walk = (list) => { for (const ru of list) { if (ru.cssRules && !ru.selectorText) { try { if (!ru.media || matchMedia(ru.media.mediaText).matches) walk(ru.cssRules); } catch {} continue; } if (ru.selectorText) { try { if (el.matches(ru.selectorText)) r.push(ru.selectorText.slice(0, 120) + " { " + ru.style.cssText.slice(0, 260) + " }"); } catch {} } } };
      walk(rules);
    }
    return el.outerHTML.slice(0, 400) + "\n---\n" + r.join("\n");
  }, sel);
  console.log(out);
  await br.close();
})();
