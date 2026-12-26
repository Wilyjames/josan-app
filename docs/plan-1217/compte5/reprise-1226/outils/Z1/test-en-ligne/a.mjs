import {auf,APP} from './l.mjs';const k=process.argv[2]||'p-rolle-master';const{b,p,ws,fehler}=await auf(k);
await p.waitForTimeout(8000);await p.goto(APP+'/mein_zwilling',{waitUntil:'domcontentloaded'});await p.waitForTimeout(20000);
await p.screenshot({path:process.env.S+'/st/a-'+k+'.png'});
console.log('Zeilen',await p.locator('.zlv-zeile').count(),(await p.locator('.zlv-zeile').allInnerTexts()).slice(0,8).map(t=>t.replace(/\s+/g,' ').slice(0,140)));
console.log('ws',ws.map(o=>[o.url.slice(0,60),o.n,[...o.themen]]),fehler);await b.close();
