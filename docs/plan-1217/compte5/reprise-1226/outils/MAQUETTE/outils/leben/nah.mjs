import { createRequire } from 'node:module'; import fs from 'node:fs'; const { chromium } = createRequire(import.meta.url)('playwright');
const Q = '/tmp/claude-0/s/752535486673/scratchpad/stadt/docs/plan-1217/planspiel-direkt-1223/seite/';
const js = ['grund','bahn','mensch','fahrzeug','bild'].map(n => fs.readFileSync(Q + `leben-${n}.js`, 'utf8')).join('\n');
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 1130 } }); p.on('pageerror', e => console.log('FEHLER', e.message)); 
await p.setContent('<body style="margin:0"><canvas id=c width=1600 height=1130>'); await p.addScriptTag({ content: js });
await p.evaluate(() => { const c = document.getElementById('c').getContext('2d'), Li = LEBEN.licht(Date.UTC(2026,3,25,9)); c.fillStyle='#4a5a62'; c.fillRect(0,0,1600,1130); const d = [];
  for (let i=0;i<10;i++){ d.push({art:'helm',x:10+i*19,y:32,blick:.05,haltung:'geht',tempo:1,meter:i*1.34/10,keim:3}); d.push({art:'mensch',x:10+i*19,y:65,blick:-Math.PI/4,haltung:'geht',tempo:1,meter:i*1.34/10,keim:i});
   d.push({art:'helm',x:10+i*19,y:100,blick:i*Math.PI/4,haltung:['sitzt','arbeitet','steht'][i%3],werkzeug:'schaufel',zeit:i*2.3,keim:i}); d.push({art:'helm',x:10+i*19,y:134,blick:i<5?.3:-2+i*.6,haltung:'arbeitet',werkzeug:['schrauber','fahne','tablet'][i%3],zeit:i*2.4+3,keim:0}); }
  LEBEN.bild(c,{x:0,y:0,k:8.2},Li,d,1600,1130); });
await p.screenshot({ path: 'nah.png' }); await b.close();
