// Contact sheets: 2x2 grids of screenshots (desktop) or 4x1 (phone), rendered via Playwright.
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const S = '/tmp/claude-0/-home-user/f09fb3ab-2885-50a2-8f1d-5e20e0281668/scratchpad/shots/';
const O = '/tmp/claude-0/-home-user/f09fb3ab-2885-50a2-8f1d-5e20e0281668/scratchpad/sheets/';
fs.mkdirSync(O, { recursive: true });
const groups = JSON.parse(process.argv[2]); // [{name, files:[...], cols, w}]
(async () => {
  const browser = await chromium.launch();
  for (const g of groups) {
    const files = g.files.filter(f => fs.existsSync(S + f));
    if (!files.length) continue;
    const cols = g.cols || 2; const cellW = g.w || 720;
    const html = `<html><body style="margin:0;background:#222;font:12px sans-serif;color:#fff"><div style="display:grid;grid-template-columns:repeat(${cols},${cellW}px);gap:6px;padding:6px">${files.map(f => `<figure style="margin:0"><figcaption style="padding:2px 4px;background:#000">${f}</figcaption><img src="file://${S}${f}" style="width:${cellW}px;display:block"></figure>`).join('')}</div></body></html>`;
    const p = O + g.name + '.html'; fs.writeFileSync(p, html);
    const page = await browser.newPage({ viewport: { width: cols * (cellW + 6) + 6, height: 900 } });
    await page.goto('file://' + p); await page.waitForTimeout(400);
    await page.screenshot({ path: O + g.name + '.png', fullPage: true });
    await page.close();
    console.log('sheet', g.name, files.length);
  }
  await browser.close();
})();
