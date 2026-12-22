import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const D = '/tmp/claude-0/s/431028195639/scratchpad/final/'; const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1600, height: 900 } });
await p.goto('file://' + D + 'tafel.html'); await p.waitForTimeout(1200); const n = await p.evaluate(() => [...document.querySelectorAll('section')].map(s => [s.scrollHeight, s.scrollWidth]));
console.log(JSON.stringify(n)); const s = await p.$$('section'); for (let i = 0; i < s.length; i++) await s[i].screenshot({ path: `${D}pl2/seite-${String(i + 1).padStart(2, '0')}.jpg`, type: "jpeg", quality: 82 });
await p.pdf({ path: D + 'JOSAN-Planspiel-echt-Bilder.pdf', width: '1600px', height: '900px', printBackground: true }); await br.close();
