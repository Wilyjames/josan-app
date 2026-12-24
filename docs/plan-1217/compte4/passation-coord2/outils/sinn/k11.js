const f = F(); const id = await f.evaluate(() => FALL.find((x) => x.id.startsWith('zusage-fehlt')).id);
await f.evaluate((i) => act('fallId:' + i), id); await p.waitForTimeout(800);
await f.evaluate(() => act('modus:2')); await p.waitForTimeout(2500);
await bild('zusage-simulation');
return await f.evaluate(() => ({ wege: opts().map((o) => [o.n, o.t, (o.w || []).slice(0, 2)]), text: (document.querySelector('#seite') || {}).innerText?.replace(/\s+/g, ' ').slice(0, 900), tun: [...document.querySelectorAll('[data-do]')].filter((b) => b.offsetParent && !/^(menue|haus|modus|live|legende|liste|profile|tour|glocke|josan|dstand|zstand|bahn)/.test(b.dataset.do)).map((b) => b.dataset.do + ' · ' + b.textContent.trim().replace(/\s+/g, ' ').slice(0, 70)).slice(0, 40) }));
