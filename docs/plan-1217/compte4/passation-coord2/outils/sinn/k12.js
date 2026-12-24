const f = F(); const aus = {};
await f.evaluate(() => act('nehmen')); await p.waitForTimeout(1500);
aus.fenster = await f.evaluate(() => { const d = [...document.querySelectorAll('dialog[open],.fenster,#fenster,#F,[role=dialog]')].filter((x) => x.offsetParent || x.open).map((x) => x.innerText.replace(/\s+/g, ' ').slice(0, 900)); return { d, tun: [...document.querySelectorAll('[data-do]')].filter((b) => b.offsetParent && /app|ja|zu/i.test(b.dataset.do)).map((b) => b.dataset.do + ' · ' + b.textContent.trim().replace(/\s+/g, ' ').slice(0, 60)).slice(0, 14) }; });
await bild('zusage-fenster');
return aus;
