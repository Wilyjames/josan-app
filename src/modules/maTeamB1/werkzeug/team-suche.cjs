// FIX-TEAM 09.11 (audit G2) — sonde : dorian › Team › recherche « fabian » (fils de ses Baustellen) / « zzzz » (état vide). Dev local 5173.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 412, height: 915 } });
  const errs=[]; p.on('pageerror', e=>errs.push(e.message));
  await p.goto('http://localhost:5173/?dev=ma&mid=dorian-hellmann'); await p.waitForTimeout(2500);
  await p.locator('nav >> text=Team').first().click(); await p.waitForTimeout(1500);
  const n0 = await p.locator('.mx-trow:not(.arch)').count();
  await p.locator('[data-anker="ma-team-b1.suche"] input').fill('fabian'); await p.waitForTimeout(500);
  const t1 = await p.locator('.mx-trow:not(.arch)').allInnerTexts();
  await p.locator('[data-anker="ma-team-b1.suche"] input').fill('zzzz'); await p.waitForTimeout(300);
  console.log(n0, JSON.stringify(t1.map(x=>x.split('\n')[0])), 'leer', await p.locator('[data-anker="ma-team-b1.suche-leer"]').count());
  await p.locator('[data-anker="ma-team-b1.suche"] input').fill('kaisers'); await p.locator('[data-anker="ma-team-b1.suche"]').scrollIntoViewIfNeeded();
  await p.screenshot({ path: '/tmp/team-suche.png' }); console.log('errs', errs); await b.close(); })();
