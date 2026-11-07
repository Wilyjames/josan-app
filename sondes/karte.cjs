const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const [port,tag,out]=process.argv.slice(2);
for(const w of [320,390]){const p=await b.newPage({viewport:{width:w,height:844},deviceScaleFactor:2});
 await p.goto(`http://localhost:${port}/?dev=ma&mid=dorian-hellmann&welt=ma`,{waitUntil:'networkidle'});await p.waitForTimeout(2000);
 await p.evaluate(()=>{const c=[...document.querySelectorAll('button,a,[role=tab]')].filter(e=>e.innerText&&e.innerText.trim().split('\n').pop().trim()==='Plan'&&e.getBoundingClientRect().width>0);c[c.length-1].click();});await p.waitForTimeout(1200);
 const nxt=p.locator('.ma-week button').filter({hasText:'›'}).first();if(await nxt.count()){await nxt.click();await p.waitForTimeout(1200);}
 const card=p.locator('.mpl-haupt .mcard').first();await card.scrollIntoViewIfNeeded();
 const info=await card.evaluate(c=>{const t=c.querySelector('.mc-t, .mc-titel, h3, .mc-head b, .mc-b')||c.firstElementChild;const r=c.getBoundingClientRect();
  // overlaps among text leaves
  const leaves=[...c.querySelectorAll('*')].filter(e=>e.children.length===0&&e.innerText&&e.innerText.trim()&&e.getBoundingClientRect().width>0);
  let ov=[];for(let i=0;i<leaves.length;i++)for(let j=i+1;j<leaves.length;j++){const a=leaves[i].getBoundingClientRect(),b2=leaves[j].getBoundingClientRect();if(leaves[i].contains(leaves[j])||leaves[j].contains(leaves[i]))continue;const x=Math.min(a.right,b2.right)-Math.max(a.left,b2.left),y=Math.min(a.bottom,b2.bottom)-Math.max(a.top,b2.top);if(x>2&&y>2)ov.push(leaves[i].innerText.trim().slice(0,20)+' ⟂ '+leaves[j].innerText.trim().slice(0,20));}
  const words=[...c.querySelectorAll('*')].filter(e=>e.children.length===0&&/Mannheim/.test(e.innerText||'')).map(e=>({txt:e.innerText.slice(0,30),w:Math.round(e.getBoundingClientRect().width),h:Math.round(e.getBoundingClientRect().height),cls:e.className}));
  return {cardW:Math.round(r.width),titre:words,chevauchements:ov.slice(0,6)}});
 console.log(tag,w,JSON.stringify(info));await card.screenshot({path:`${out}/${tag}-karte-${w}.png`});await p.close();}
await b.close();})();
