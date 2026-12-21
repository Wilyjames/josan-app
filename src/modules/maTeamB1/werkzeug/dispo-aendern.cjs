// FIX-TEAM 09.11 (audit G1) — sonde : milan › Disposition › envoyer › ✎ modifier › 🗑 supprimer (dev local 5173).
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 412, height: 915 } });
  const errs=[]; p.on('pageerror', e=>errs.push(e.message));
  await p.goto('http://localhost:5173/?dev=ma&mid=sverre-morgental'); await p.waitForTimeout(2500);
  await p.locator('nav >> text=Team').first().click(); await p.waitForTimeout(1500);
  await p.locator('.mx-trow:has-text("Disposition")').first().click(); await p.waitForTimeout(1500);
  const t='G1-Probe '+Date.now(); const inp=p.locator('.mx-team-dispo .mx-comp input'); await inp.fill(t); await p.locator('.mx-team-dispo .mx-sendb').click(); await p.waitForTimeout(1000);
  console.log('acts', await p.locator('[data-a="w-dispo-ed"]').count());
  await p.locator('[data-a="w-dispo-ed"]').last().click(); await p.locator('[data-anker="ma-team-b1.dispo-ed"] input').fill(t+' geändert'); await p.locator('[data-a="w-dispo-ok"]').click(); await p.waitForTimeout(800);
  const txt = await p.locator('.mx-team-dispo .mx-msgs').innerText(); console.log('edit', txt.includes(t+' geändert'), txt.includes('bearbeitet'));
  await p.screenshot({ path: '/tmp/dispo-aendern.png' });
  await p.locator('[data-a="w-dispo-del"]').last().click(); await p.waitForTimeout(800);
  await p.locator('button:has-text("OK, löschen")').click(); await p.waitForTimeout(800); console.log('weg', !(await p.locator('.mx-team-dispo .mx-msgs').innerText()).includes(t));
  await p.screenshot({ path: '/tmp/dispo-aendern-2.png' });
  console.log('errs', errs); await b.close(); })();
