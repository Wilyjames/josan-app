const f = F(); const k = (sel) => f.locator(sel).filter({ visible: true }).first();
await f.evaluate(() => act('einstAlle:3')); await p.waitForTimeout(800); await k('[data-do="eAuf:r54"]').click({ timeout: 20000 }); await p.waitForTimeout(700); await bild('einst-offen');
return await f.evaluate(() => [...document.querySelectorAll('[data-do]')].filter((e) => e.offsetParent && /r54/.test(e.dataset.do)).map((e) => e.dataset.do + ' · ' + (e.getAttribute('aria-label') || e.innerText).replace(/\s+/g, ' ').trim().slice(0, 200)));
