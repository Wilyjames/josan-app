import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
await p.goto('file://' + process.argv[2]); await p.waitForFunction(() => window.FERTIG === 1, null, { timeout: 60000 });
console.log(await p.evaluate(() => Object.entries(HAUS).filter(([k, h]) => /Nicht gelesen:|Ein Teil ist nicht gelesen|nicht gelesen/i.test(h.a)).map(([k, h]) => k.replace(/\..*/, m => '.' + m.length) + ' | ng=' + JSON.stringify(h.ng || []) + ' | Räume: ' + h.r.filter(r => r[9]).map(r => r[0] + '=' + r[9]).join('; ') + ' | ' + (/^(bs|ma|bed)\./.test(k) ? '' : h.a)).join('\n')));
await b.close();
