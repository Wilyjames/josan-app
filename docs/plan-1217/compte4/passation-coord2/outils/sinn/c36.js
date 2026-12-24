await F().locator('[data-do="eDreh:54:1"]').filter({ visible: true }).first().click({ timeout: 25000 }); await p.waitForTimeout(700);
const l = await F().evaluate(() => [...document.querySelectorAll('[data-do="eJa"],[data-do="eLeer"],[data-do^="eWeg"]')].filter((e) => e.offsetParent).map((e) => e.dataset.do + ' · ' + e.innerText.trim())); await bild('einst-geaendert');
await F().locator('[data-do="eJa"]').filter({ visible: true }).first().click({ timeout: 25000 }); await p.waitForTimeout(900); await bild('einst-vor-dem-ja');
const t = await F().evaluate(() => document.getElementById('fenster').innerText.slice(0, 1200)); return { l, t };
