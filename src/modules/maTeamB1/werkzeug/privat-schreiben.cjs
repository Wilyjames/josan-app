// FIX-TEAM 09.11 (audit B1) — sonde « Privat schreiben » : fil Baustelle → pastille du collègue → fil direkt → envoi. Dev local : node src/modules/maTeamB1/werkzeug/privat-schreiben.cjs (serveur 5173).
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 412, height: 915 } });
  const errs=[]; p.on('pageerror', e=>errs.push(e.message));
  await p.goto('http://localhost:5173/?dev=ma&mid=dorian-hellmann'); await p.waitForTimeout(2500);
  await p.locator('nav >> text=Team').first().click(); await p.waitForTimeout(1500);
  await p.locator('.mx-trow:has-text("Kaiserslautern Hbf")').first().click(); await p.waitForTimeout(2000);
  const pills = await p.locator('[data-anker="ma-team-b1.kollegen"] button').allInnerTexts(); console.log('pills', JSON.stringify(pills));
  await p.screenshot({ path: '/tmp/privat-1.png' });
  if (pills.length) { await p.locator('[data-anker="ma-team-b1.kollegen"] button').first().click(); await p.waitForTimeout(2000);
    console.log('kopf', await p.locator('.mx-team-fil .mx-ch-h').innerText().catch(()=>'-'));
    const t = 'DM-Probe ' + Date.now(); await p.locator('.mx-team-fil input:not([type=file])').first().fill(t);
    await p.keyboard.press('Enter'); await p.waitForTimeout(2000);
    console.log('gesendet', await p.locator('.mx-team-fil .mx-msgs').innerText().then(x=>x.includes(t)));
    await p.screenshot({ path: '/tmp/privat-2.png' }); }
  console.log('errs', errs); await b.close(); })();
