const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const p=await ctx.newPage();
await p.goto('http://localhost:5228/?dev=dispo&fakeerr=1');await p.waitForTimeout(5000);const adm=p.getByText('Administrator',{exact:true}).first();if(await adm.count()){await adm.click();await p.waitForTimeout(3500)}
await p.evaluate(()=>document.documentElement.style.scrollBehavior='auto');for(const x of await p.locator('.nbell-ruf-x').all())await x.click().catch(()=>0);
await p.locator('button.nbell').filter({visible:true}).first().tap();await p.waitForTimeout(1200);
console.log(await p.evaluate(()=>{const e=[...document.querySelectorAll('.nc-gruppe-h')][10];const a=[];for(let y=e.parentElement;y;y=y.parentElement){const c=getComputedStyle(y);if(c.overflowY!=='visible'||c.position==='fixed')a.push(String(y.className||y.tagName).slice(0,24)+' oy:'+c.overflowY+' pos:'+c.position+' sh'+y.scrollHeight+' ch'+y.clientHeight)}return a.join(' | ')}));
// swipe réel dans la liste
const box=await p.locator('.nc-gruppe-h').nth(3).boundingBox();const cdp=await ctx.newCDPSession(p);
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:195,y:box.y}]});for(let k=1;k<=10;k++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:195,y:box.y-k*40}]});await p.waitForTimeout(16)}await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(600);
console.log('après swipe y groupe 10:',Math.round((await p.locator('.nc-gruppe-h').nth(10).boundingBox()).y));await b.close()})();
