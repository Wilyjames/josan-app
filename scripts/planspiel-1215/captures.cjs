const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [w, scheme] of [[1440,'light'],[1440,'dark'],[390,'light'],[390,'dark']]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, colorScheme: scheme, deviceScaleFactor: 1 });
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
    await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(1200);
    const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await p.screenshot({ path: `/home/user/josan-app/docs/planspiel-1215/captures/planspiel-${w}-${scheme === 'light' ? 'hell' : 'dunkel'}.png`, fullPage: true });
    await p.screenshot({ path: `/tmp/claude-0/s/821304058325/scratchpad/top-${w}-${scheme}.png` });
    console.log(w, scheme, 'overflow', ov, errs.join(' | '));
  }
  await b.close();
})();
