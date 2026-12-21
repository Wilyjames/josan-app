// FIX-TEAM 09.11 (audit B2) — sonde : milan › Projekt Brückensanierung Nord › écrire › le message est dans le fil. Dev local 5173.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 412, height: 915 } });
  const errs=[]; p.on('pageerror', e=>errs.push(e.message));
  await p.goto('http://localhost:5173/?dev=ma&mid=sverre-morgental'); await p.waitForTimeout(2500);
  await p.locator('nav >> text=Team').first().click(); await p.waitForTimeout(1500);
  await p.locator('.mx-trow:has-text("Projekt Brückensanierung")').first().click(); await p.waitForTimeout(2000);
  const inp = p.locator('[data-anker="team.ma.gruppe.schreiben"] input'); console.log('disabled', await inp.isDisabled());
  const t='Gruppe-Probe '+Date.now(); await inp.fill(t); await p.locator('[data-a="w-gsend"]').click(); await p.waitForTimeout(2000);
  console.log('gesendet', (await p.locator('.mx-team-gruppe .mx-msgs').innerText()).includes(t), 'leer', await inp.inputValue()==='');
  await p.screenshot({ path: '/tmp/gruppe-schreiben.png' }); console.log('errs', errs); await b.close(); })();
