const f = F(); await f.evaluate(() => act('einstAlle:3')); await p.waitForTimeout(1000);
const da = await f.locator('[data-esuch]').count(); if (da) { await f.locator('[data-esuch]').first().fill('Materialbestellung für den Ersatz', { timeout: 6000 }); await p.waitForTimeout(900); } await bild('einst-suche');
const l = await f.evaluate(() => [...document.querySelectorAll('[data-do]')].filter((e) => e.offsetParent && /^e[A-Z]/.test(e.dataset.do)).map((e) => e.dataset.do + ' · ' + e.innerText.replace(/\s+/g, ' ').trim().slice(0, 110))); return { da, l: l.slice(0, 40) };
