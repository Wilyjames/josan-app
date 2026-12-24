await p.waitForTimeout(3000); await warte(async () => F().evaluate(() => window.FERTIG === 1), 30000);
const faelle = await F().evaluate(() => FALL.map((x) => x.id.replace(/(-).*/, '$1…')));
await F().evaluate(() => act('einstAlle:3')); await p.waitForTimeout(900);
const n = await F().evaluate(() => { const b = [...document.querySelectorAll('[data-do^="eAuf:"]')].find((e) => /einen Mangel zu bewerten/.test(e.innerText)); if (!b) return null; b.scrollIntoView({ block: 'center' }); if (b.getAttribute('aria-expanded') !== 'true') act(b.dataset.do); return b.dataset.do; }); await p.waitForTimeout(900); await bild('einst-offen');
const l = await F().evaluate(() => [...document.querySelectorAll('[data-do^="eDreh"],[data-do^="eWahl"],[data-do^="eWeg"],[data-do="eJa"],[data-do="eLeer"]')].filter((e) => e.offsetParent).map((e) => e.dataset.do + ' · ' + (e.getAttribute('aria-label') || e.innerText).replace(/\s+/g, ' ').trim()));
return { faelle, n, l, marke: await F().evaluate(() => EINAPP.geht()) };
