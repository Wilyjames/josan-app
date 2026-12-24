await bild('wegA-nach-ja');
return await p.evaluate(() => [...document.querySelectorAll('dialog[open],[role=dialog]')].map((x) => { const t = x.innerText.replace(/\s+/g, ' ').trim(); const i = t.indexOf('Das macht die App nach deinem Ja'); return i >= 0 ? t.slice(i) : t.slice(-1500); }));
