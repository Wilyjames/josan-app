import { createRequire } from 'node:module'; import fs from 'node:fs'; const { chromium } = createRequire(import.meta.url)('playwright');
const Q = '/tmp/claude-0/s/752535486673/scratchpad/stadt/docs/plan-1217/planspiel-direkt-1223/seite/';
const js = ['grund','bahn','mensch','fahrzeug','bild'].map(n => fs.readFileSync(Q + `leben-${n}.js`, 'utf8')).join('\n');
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1000 } }); p.on('pageerror', e => console.log('FEHLER', e.message)); 
await p.setContent('<body style="margin:0;background:#17242e"><canvas id=c width=1500 height=1000>'); await p.addScriptTag({ content: js });
for (const [n, ms] of [['tag', Date.UTC(2026,3,25,9)], ['nacht', Date.UTC(2026,11,25,20)]]) {
  await p.evaluate(ms => { const c = document.getElementById('c').getContext('2d'), Li = LEBEN.licht(ms); c.setTransform(1,0,0,1,0,0); c.fillStyle = Li.nacht > .5 ? '#0d1820' : '#4a5a62'; c.fillRect(0,0,1500,1000); const d = [];
    for (let i = 0; i < 8; i++) { const bl = i*Math.PI/4+.02; d.push({art:'wagen',x:50+i*62,y:45,blick:bl,meter:i,tempo:.8,lenk:i%2?.4:0,bremst:i%3?0:1,tuer:i>3?1:0}); d.push({art:'bus',x:50+i*62,y:105,blick:bl,meter:i,tuer:i>5?.6:0}); d.push({art:'bagger',x:50+i*62,y:170,blick:bl,haltung:'arbeitet',zeit:i*1.8,keim:0});
      d.push({art:'helm',x:25+i*22,y:225,blick:bl,haltung:'geht',tempo:1,meter:i*.2,keim:i}); d.push({art:'mensch',x:215+i*22,y:225,blick:bl,haltung:'steht',keim:i}); d.push({art:'helm',x:25+i*22,y:275,blick:.02,haltung:'geht',tempo:1,meter:i*1.34/8,keim:3});
      d.push({art:'helm',x:215+i*22,y:275,blick:.8,haltung:'arbeitet',werkzeug:'schaufel',zeit:i*2.9/8,keim:0}); d.push({art:'helm',x:405+i*14,y:225+i*7,blick:-.8+i,haltung:'arbeitet',werkzeug:['schrauber','fahne','tablet','fahne'][i%4],zeit:i*2.4+3,keim:i}); d.push({art:i%2?'helm':'mensch',x:25+i*30,y:315,blick:i*.8,haltung:'sitzt',zeit:i*2,keim:i}); }
    LEBEN.bild(c, {x:0,y:0,k:3}, Li, d, 1500, 1000); }, ms);
  await p.screenshot({ path: n + '.png' }); }
await b.close();
