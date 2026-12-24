const ok = await planspiel(); const f = F();
const marken = await p.evaluate(() => Object.keys(sessionStorage).filter((k) => /planspiel/.test(k)).map((k) => k + '=' + sessionStorage.getItem(k)));
const stopp = f ? await f.evaluate(() => [...document.querySelectorAll('button')].filter((b) => /stopp|anhalten/i.test(b.textContent + (b.getAttribute('aria-label') || ''))).map((b) => b.textContent.trim().slice(0, 60)).slice(0, 20)) : null;
await bild('stadt');
return { ok, ersetzt, marken, stopp, fehler };
