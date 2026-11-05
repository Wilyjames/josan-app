const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 2 });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto('file://' + __dirname + '/maquetten.html', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  fs.mkdirSync(__dirname + '/bilder', { recursive: true });
  const ids = await page.$$eval('.frame', els => els.map(e => e.id));
  for (const id of ids) {
    const el = await page.$('#' + id);
    await el.screenshot({ path: `${__dirname}/bilder/${id}.png` });
    console.log('ok', id);
  }
  await browser.close();
})().catch(e => { console.error('ERR', e); process.exit(1); });
