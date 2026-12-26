import {auf,APP} from './l.mjs';const k=process.argv[2]||'p-rolle-master';const{b,p,ws,fehler}=await auf(k);
await p.waitForTimeout(9000);await p.locator('nav >> text=Mein digitaler Zwilling, aside >> text=Mein digitaler Zwilling').first().click({timeout:3000}).catch(()=>p.evaluate(()=>[...document.querySelectorAll('span')].filter(x=>x.textContent.trim()==='Mein digitaler Zwilling').map(x=>x.closest('button,a,[role=button]')||x).filter(x=>x.offsetParent)[0]?.click()));await p.waitForTimeout(12000);await p.waitForSelector('.zlv',{timeout:20000}).catch(()=>{});await p.waitForTimeout(4000);
const n=await p.locator('.zlv').count();console.log('Band',n,p.url().slice(APP.length));if(n)await p.locator('.zlv').first().scrollIntoViewIfNeeded();
await p.screenshot({path:'o-'+k+'.png'});
const z=(await p.locator('.zlv-zeile').allInnerTexts()).map(t=>t.replace(/\s+/g,' ').slice(0,150));console.log(z.length,z.slice(0,10));
const sys=z.filter(t=>/System|Server/.test(t));console.log('Server',sys.length,sys.slice(0,6));
if(n)console.log((await p.locator('.zlv').first().innerText()).replace(/\s+/g,' ').slice(0,300));
console.log('ws',ws.map(o=>[o.n,[...o.themen].join()]),fehler);await b.close();process.exit(0)
