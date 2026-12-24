const f = F();
return await f.evaluate(() => [...document.querySelectorAll('button,[role=tab],a')].filter((b) => b.offsetParent).map((b) => (b.id ? '#' + b.id + ' ' : '') + (b.dataset.do || '-') + ' · ' + (b.textContent.trim().replace(/\s+/g, ' ') || b.getAttribute('aria-label') || '').slice(0, 34)).slice(0, 70));
