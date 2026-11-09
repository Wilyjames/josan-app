// FIX-TEAM 09.11 (audit G4) — sonde : dorian › Für dich › Hinweis « Tankbeleg fehlt » → onglet Tank, ligne lue ; « Leistungsnachweis abgelehnt » → LN dans Team. Dev local 5173.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 412, height: 915 } });
  const errs=[]; p.on('pageerror', e=>errs.push(e.message));
  const fd = async () => { await p.locator('nav >> text=Team').first().click(); await p.waitForTimeout(1200); await p.locator('button:has-text("Für dich")').first().click(); await p.waitForTimeout(1200); };
  await p.goto('http://localhost:5173/?dev=ma&mid=dorian-hellmann'); await p.waitForTimeout(2500); await fd();
  const row = p.locator('[data-a="w-hinweis"]:has-text("Tankbeleg fehlt")').first();
  console.log('unread vorher', await row.getAttribute('class'));
  await row.click(); await p.waitForTimeout(1500);
  console.log('tab nach Tank', await p.evaluate(() => (document.querySelector('[data-anker="ma-kopf"]')||{}).dataset?.tab));
  await fd(); console.log('unread nachher', await p.locator('[data-a="w-hinweis"]:has-text("Tankbeleg fehlt")').first().getAttribute('class'));
  await p.locator('[data-a="w-hinweis"]:has-text("Leistungsnachweis abgelehnt")').first().click(); await p.waitForTimeout(1500);
  console.log('nach LN', await p.evaluate(() => [(document.querySelector('[data-anker="ma-kopf"]')||{}).dataset?.tab, document.body.innerText.slice(0,300).replace(/\n/g,' | ')]));
  await p.screenshot({ path: '/tmp/hinweis-tippen.png' }); console.log('errs', errs); await b.close(); })();
