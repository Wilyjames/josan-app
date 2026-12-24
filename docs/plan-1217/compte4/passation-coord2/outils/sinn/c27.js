const f = F(); const k = (sel) => f.locator(sel).filter({ visible: true }).first(); await f.evaluate(() => act('einstAlle')); await p.waitForTimeout(1200); await bild('einst-alle');
const s = f.locator('[data-esuch]').first(); await s.fill('Materialbestellung für den Ersatz'); await p.waitForTimeout(900); await bild('einst-suche');
const l = await f.evaluate(() => [...document.querySelectorAll('[data-do]')].filter((e) => e.offsetParent && /^e[A-Z]/.test(e.dataset.do)).map((e) => e.dataset.do + ' · ' + e.innerText.replace(/\s+/g, ' ').trim().slice(0, 90))); return l.slice(0, 40);
