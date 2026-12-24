const f = F(); const aus = { ersetzt };
aus.tun = await f.evaluate(() => [...document.querySelectorAll('[data-do]')].map((b) => b.dataset.do + ' · ' + (b.textContent.trim() || b.getAttribute('aria-label') || '').slice(0, 40)).filter((x) => /auto|ap[A-Z]|zwill/i.test(x)).slice(0, 20));
return aus;
