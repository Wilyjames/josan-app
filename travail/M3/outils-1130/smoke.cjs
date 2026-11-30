const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const d of ['iPhone 12', 'Pixel 5']) {
    const ctx = await b.newContext({ ...devices[d] });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
    await p.goto('https://josan-app-staging.josan-cockpit.workers.dev/', { waitUntil: 'networkidle', timeout: 60000 }).catch(e => errs.push('goto ' + e.message.slice(0, 100)));
    await p.waitForTimeout(3000);
    const t = (await p.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 80);
    const ow = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    console.log(d, '| pageerrors', errs.length, errs.join(' ; '), '| overflow', ow, '| html data-tastatur', await p.evaluate(() => document.documentElement.hasAttribute('data-tastatur')), '| len', t.length);
    await ctx.close();
  }
  await b.close();
})();
