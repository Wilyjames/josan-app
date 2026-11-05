// ============================================================
//  RENDU DES MAQUETTES v3 — node kit/render.cjs <fichier.html> [<fichier.html> …]
//  Rend chaque élément `.frame[id]` du fichier en PNG (2×) dans bilder/<id>.png
//  et en version réduite (largeur ≤ 1000 px, 1×) dans bilder/klein/<id>.png (budget de lecture des agents).
//  Sans argument : tous les *.html du dossier v3 (sauf kit/). Option --nur <id> : un seul cadre.
// ============================================================
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const V3 = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const nur = args.includes('--nur') ? args[args.indexOf('--nur') + 1] : null;
const dateien = args.filter((a) => a.endsWith('.html')).map((a) => path.resolve(a));
const liste = dateien.length ? dateien : fs.readdirSync(V3).filter((f) => f.endsWith('.html')).map((f) => path.join(V3, f));
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  fs.mkdirSync(path.join(V3, 'bilder', 'klein'), { recursive: true });
  for (const datei of liste) {
    await page.goto('file://' + datei, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    const ids = await page.$$eval('.frame[id]', (els) => els.map((e) => e.id));
    for (const id of ids) {
      if (nur && id !== nur) continue;
      const el = await page.$(`[id="${id}"]`);
      const gross = path.join(V3, 'bilder', `${id}.png`);
      await el.screenshot({ path: gross });
      const box = await el.boundingBox();
      // version réduite : on rend à 1× et on laisse Playwright réduire par le facteur d'échelle du cadre
      const skala = Math.min(1, 1000 / box.width);
      const p2 = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: skala });
      await p2.goto('file://' + datei, { waitUntil: 'networkidle' });
      await p2.evaluate(() => document.fonts.ready);
      await p2.waitForTimeout(150);
      const el2 = await p2.$(`[id="${id}"]`);
      await el2.screenshot({ path: path.join(V3, 'bilder', 'klein', `${id}.png`) });
      await p2.close();
      console.log('ok', path.basename(datei), id, Math.round(box.width) + '×' + Math.round(box.height));
    }
  }
  await browser.close();
})().catch((e) => { console.error('ERR', e); process.exit(1); });
