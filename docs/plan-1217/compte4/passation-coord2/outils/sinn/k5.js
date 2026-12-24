const f = F(); const vor = await f.evaluate(() => S.auto);
await f.evaluate(() => { act('haus:zwilling'); }); await p.waitForTimeout(1200);
const r = await f.evaluate(() => ({ haus: S.haus, auto: S.auto, tun: [...document.querySelectorAll('[data-do]')].filter((b) => b.offsetParent).map((b) => b.dataset.do + ' · ' + b.textContent.trim().replace(/\s+/g, ' ').slice(0, 44)).filter((x) => /auto|pilot|stopp|sprung|steuer/i.test(x)).slice(0, 20), h: (document.querySelector('#seite') || {}).textContent?.replace(/\s+/g, ' ').slice(0, 500) }));
await bild('haus-zwilling'); return { vor, r };
