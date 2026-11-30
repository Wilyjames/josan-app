const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch();
 for (const d of ['iPhone 12','Pixel 5','Galaxy S9+']) { const c = await b.newContext({...devices[d]}); const p = await c.newPage();
  await p.goto('https://josan-app-staging.josan-cockpit.workers.dev/', {waitUntil:'networkidle',timeout:60000}); await p.waitForTimeout(2000);
  console.log(d, await p.evaluate(()=>document.querySelector('meta[name=viewport]').content), '| tastatur-rand style:', await p.evaluate(()=>!!document.getElementById('tastatur-rand'))); await c.close(); }
 await b.close(); })();
