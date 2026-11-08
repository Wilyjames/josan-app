const {chromium}=require('playwright');
const L=c=>{const m=c.match(/[\d.]+/g).slice(0,3).map(Number);return m.map(x=>{x/=255;return x<=0.03928?x/12.92:((x+0.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[0.2126,0.7152,0.0722][i],0)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'de-DE'});const p=await ctx.newPage();
const tap=async l=>{await l.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(150);const bb=await l.boundingBox();await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2)};
await p.goto('http://localhost:5240/ma/heute?dev=ma&welt=palette&mid=ma-13');await p.waitForSelector('.maapp');await p.waitForTimeout(2500);
try{await p.waitForSelector('.nbell-ruf',{timeout:6000});await tap(p.locator('.nbell-ruf-x').first())}catch(e){}
await tap(p.locator('.maapp .mx-avb').filter({visible:true}).first());await p.waitForTimeout(900);
const r=await p.evaluate(()=>[...document.querySelectorAll('.maapp *')].filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&/^[☺📱≡☰🎓🛡]/u.test(n.textContent.trim()))).slice(0,8).map(e=>{let bg;for(let y=e;y;y=y.parentElement){const c=getComputedStyle(y).backgroundColor;if(!/0\)$|transparent/.test(c)){bg=c;break}}return {t:e.textContent.trim(),tag:e.tagName,cls:String(e.className),ah:e.closest('[aria-hidden=true]')?1:0,col:getComputedStyle(e).color,bg,ff:getComputedStyle(e).fontFamily.slice(0,30),par:String(e.parentElement.className).slice(0,30)}}));
r.forEach(x=>{x.k=((Math.max(L(x.col),L(x.bg))+0.05)/(Math.min(L(x.col),L(x.bg))+0.05)).toFixed(2)});console.log(r);
await p.screenshot({path:process.env.S+'/c1-menu-light-390.png'});await b.close()})();
