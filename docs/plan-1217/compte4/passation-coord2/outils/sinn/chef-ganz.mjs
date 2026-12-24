import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const F = 'file:///root/.claude/uploads/d7f6da6f-5117-52d9-a0c4-66b8fc81272a/6c91e225-JOSAN-Planspiel-interactif.html';
const b = await chromium.launch();
for (const [w, h] of [[360, 780], [1440, 900]]) { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 700, hasTouch: w < 700 }), p = await c.newPage(); await p.goto(F); await p.waitForTimeout(1500);
  await p.screenshot({ path: `/tmp/claude-0/s/431028195639/scratchpad/sinn/bilder/chef-${w}-direct.png`, fullPage: w < 700 });
  for (const [m, n] of [[2, 'simulation'], [3, 'prevision'], [1, 'historique']]) { await p.click(`[data-do="mode:${m}"]`); await p.waitForTimeout(900); await p.screenshot({ path: `/tmp/claude-0/s/431028195639/scratchpad/sinn/bilder/chef-${w}-${n}.png`, fullPage: w < 700 }); }
  console.log(w, await p.evaluate(() => ({ h: document.documentElement.scrollHeight, city: document.getElementById('city').getBoundingClientRect().height, side: getComputedStyle(document.getElementById('side')).position }))); await c.close(); }
await b.close();
