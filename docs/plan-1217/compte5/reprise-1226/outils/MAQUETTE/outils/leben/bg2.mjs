import { createRequire } from 'node:module'; import fs from 'node:fs'; const { chromium } = createRequire(import.meta.url)('playwright');
const Q = '/tmp/claude-0/s/752535486673/scratchpad/stadt/docs/plan-1217/planspiel-direkt-1223/seite/';
const js = ['grund','bahn','mensch','fahrzeug','bild'].map(n => fs.readFileSync(Q + `leben-${n}.js`, 'utf8')).join('\n');
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 1130 } }); p.on('pageerror', e => console.log('FEHLER', e.message)); 
await p.setContent('<body style="margin:0"><canvas id=c width=1600 height=1130>'); await p.addScriptTag({ content: js });
await p.evaluate(() => { const c = document.getElementById('c').getContext('2d'), Li = LEBEN.licht(Date.UTC(2026,3,25,9)); c.fillStyle='#4a5a62'; c.fillRect(0,0,1600,1130); const d = [];
  for(let i=0;i<24;i++) d.push({art:'bagger',x:28+(i%8)*46,y:35+(i>>3)*50,blick:i*Math.PI/12,haltung:'arbeitet',zeit:i*.6,keim:0});
  LEBEN.bild(c,{x:0,y:0,k:4},Li,d,1600,1130); });
await p.screenshot({ path: 'bg.png' }); await b.close();
