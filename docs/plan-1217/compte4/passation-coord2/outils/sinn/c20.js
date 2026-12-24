const l = []; const f = (m) => { if (m.type() === 'error') l.push(m.text().slice(0, 900)); }; p.on('console', f);
await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(9000); const t1 = await p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 300)); await bild('nach-neu-laden');
p.off('console', f); return { t1, url: p.url().replace(/#.*/, ''), l: l.slice(0, 6), fehler: fehler.slice(-3) };
