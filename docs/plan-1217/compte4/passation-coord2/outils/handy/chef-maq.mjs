import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const f = 'file:///root/.claude/uploads/d7f6da6f-5117-52d9-a0c4-66b8fc81272a/6c91e225-JOSAN-Planspiel-interactif.html', Z = process.argv[2];
const b = await chromium.launch();
for (const [w, h] of [[360, 780], [1440, 900]]) { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 700 ? 2 : 1, isMobile: w < 700, hasTouch: w < 700 }), p = await c.newPage(); await p.goto(f, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(3500); await p.screenshot({ path: `${Z}/chef-${w}-1.png` }); await p.waitForTimeout(6000); await p.screenshot({ path: `${Z}/chef-${w}-2.png` }); await c.close(); }
await b.close();
