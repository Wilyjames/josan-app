await p.waitForTimeout(2500); const f = F(); const offen = await p.evaluate(() => document.querySelectorAll('dialog[open]').length);
const stand = await f.evaluate(() => ({ modus: S.modus, sim: S.sim, opt: S.opt, fenster: (document.querySelector('[data-inapp]') || {}).innerText || null, zu: [...document.querySelectorAll('button')].filter((b) => b.offsetParent && /Abbrechen|Schließen|Nur in der Probe/.test(b.innerText)).map((b) => b.dataset.do + ' ' + b.innerText.trim()) })); await bild('seite-nach-schliessen');
return { offen, stand };
