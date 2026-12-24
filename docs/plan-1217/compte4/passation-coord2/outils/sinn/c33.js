const f = F(); const t = await f.evaluate(() => { const d = document.getElementById('fenster'); return d && d.open ? d.innerText.slice(0, 500) : null; }); await f.evaluate(() => { try { zuF(); } catch { /* zu */ } }); await p.waitForTimeout(400);
const zu = await f.evaluate(() => { const d = document.getElementById('fenster'); return { offen: d && d.open, einst: S.einst, modus: S.modus }; });
await f.evaluate(() => act('einstAlle:3')); await p.waitForTimeout(600); await f.evaluate(() => act('eAuf:r54')); await p.waitForTimeout(700);
const l = await f.evaluate(() => [...document.querySelectorAll('[data-do]')].filter((e) => e.offsetParent && /r54/.test(e.dataset.do)).map((e) => e.dataset.do + ' · ' + (e.getAttribute('aria-label') || e.innerText).replace(/\s+/g, ' ').trim().slice(0, 200)));
return { t, zu, l };
