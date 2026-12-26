import {auf,APP} from './l.mjs';const{b,p,fehler}=await auf(process.argv[2]);
await p.waitForTimeout(9000);const f=p.getByPlaceholder(/Frag mich/).first();
for(const s of process.argv.slice(3)){ if(!s.startsWith('#')){await f.fill(s);await f.press('Enter');}else await p.getByRole('button',{name:s.slice(1),exact:true}).last().click({timeout:8000}).catch(e=>console.log('Klick',String(e.message).slice(0,80)));await p.waitForTimeout(6000);await p.screenshot({path:'g'+process.argv.indexOf(s)+'.png'});
console.log(s,'→',(await p.innerText('main').catch(()=>p.innerText('body'))).replace(/\s+/g,' ').slice(-600));console.log((await p.locator('button:visible').allInnerTexts()).map(x=>x.replace(/\s+/g,' ').slice(0,30)).filter(Boolean).slice(-16).join(' | '))}
console.log(fehler);await b.close();process.exit(0)
