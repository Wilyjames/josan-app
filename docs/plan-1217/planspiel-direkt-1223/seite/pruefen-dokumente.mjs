// Probe: neu angekommene Dokumente in der direkten Seite werden einmal gemeldet, auch wenn jede Lesung die Seite neu aufbaut.
//   node pruefen-dokumente.mjs <ordner-oeffentlich> [bild-anfang]   (daneben: dat/d1.json d2.json d3.json, erfunden)
import fs from 'node:fs'; import { createRequire } from 'node:module'; import { start } from './direkt-pruefstand.mjs'
const { chromium } = createRequire('/opt/')('playwright'), D = Object.fromEntries(['d1','d2','d3'].map(k=>[k,JSON.parse(fs.readFileSync('dat/'+k+'.json','utf8'))])), T = await start(process.argv[2]), b = await chromium.launch()
let rot = 0; const ok=(n,w,m='')=>{ if(!w) rot++; console.log(w?'ok  ':'ROT ',n,m) }
for (const [w,h] of [[1440,900],[390,844]]) { const p = await (await b.newContext({viewport:{width:w,height:h},isMobile:w<700,hasTouch:w<700})).newPage(), F=[]; p.on('pageerror',e=>F.push(e.message)); await p.goto(T.url); await p.waitForFunction(()=>POST.some(m=>m.art==='bereit'))
  let s=0; const R=async()=>{for(const f of p.frames().slice(2)){try{if(await f.evaluate(()=>window.FERTIG===1&&frameElement.className===''))return f}catch{}}}
  const schick=async(d3)=>{const g=new Date(Date.now()+(++s)).toISOString();await p.evaluate(m=>schick(m),{art:'stand',gelesen:g,d1:D.d1,d2:D.d2,d3});await p.waitForFunction(g=>POST.some(m=>m.art==='gezeigt'&&m.gelesen===g),g,{timeout:60000});await p.waitForTimeout(500);const f=await R();return f.evaluate(()=>[document.getElementById('toast').hidden?'':document.getElementById('toast').innerText,ZUSATZ.dok.neu.length])}
  const dok=(neu)=>({...D.d3,dok:{...D.d3.dok,neu}}), n=(z,t)=>({z,h:'fuhrpark',o:null,t,c:'g',f:[],w:[]})
  const A=n('09:01','Führerschein: angekommen'),B=n('09:07','Tankbeleg: angekommen')
  let r=await schick(dok([]));ok(w+' erste Lesung: keine Meldung',!r[0],r[0]); await p.waitForTimeout(4200)
  r=await schick(dok([A]));ok(w+' neues Dokument: gemeldet',/Führerschein/.test(r[0]),JSON.stringify(r)); if(process.argv[3])await p.screenshot({path:process.argv[3]+w+'.png'}); await p.waitForTimeout(7500)
  r=await schick({...dok([A]),kern:{...D.d3.kern,xx:1}});ok(w+' nächste Lesung: nicht noch einmal',!r[0]&&r[1]===1,JSON.stringify(r)); await p.waitForTimeout(4200)
  r=await schick(dok([A,B]));ok(w+' zweites Dokument: nur das neue',/Tankbeleg/.test(r[0]),JSON.stringify(r)); await (await R()).click('#toast button'); ok(w+' Ansehen zeigt beide',/Führerschein[^]*Tankbeleg/.test(await (await R()).evaluate(()=>document.getElementById('fenster').innerText))); ok(w+' keine Fehler',!F.length,F.slice(0,3).join(' | ')) }
await b.close(); T.zu(); console.log(rot?'ROT '+rot:'GRÜN')
