const f = F(); const k = (sel) => f.locator(sel).filter({ visible: true }).first();
const such = await f.evaluate(() => ({ wert: (document.querySelector('[data-esuch]') || {}).value, st: EINST.st.such }));
await k('[data-do="eAuf:r54"]').click({ timeout: 8000 }); await p.waitForTimeout(700); await bild('einst-offen');
const kn = await f.evaluate(() => [...document.querySelectorAll('[data-do]')].filter((e) => e.offsetParent && /r54/.test(e.dataset.do)).map((e) => e.dataset.do + ' · ' + (e.getAttribute('aria-label') || e.innerText).replace(/\s+/g, ' ').trim().slice(0, 200)));
return { such, kn };
