const {chromium}=require('playwright');
const SZ=[[320,568],[360,640],[375,667],[390,844],[414,896],[430,932],[480,800],[600,960],[667,375],[768,1024],[820,1180],[844,390],[1024,768],[1180,820],[1280,800],[1440,900]];
(async()=>{const b=await chromium.launch();let tot=0,diff=0;const ex=[];
for(const th of ['light','dark'])for(const [w,h] of SZ){const t=w<1024||h<500;const sigs=[];
 for(const port of [5224,5226]){const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE',timezoneId:'Europe/Berlin'});
  if(th==='dark')await ctx.addInitScript(()=>{const f=()=>{if(document.documentElement.getAttribute('data-theme')!=='dark')document.documentElement.setAttribute('data-theme','dark')};const go=()=>{f();new MutationObserver(f).observe(document.documentElement,{attributes:true})};document.documentElement?go():document.addEventListener('readystatechange',go,{once:true})});
  const p=await ctx.newPage();await p.goto(`http://localhost:${port}/ma/heute?dev=ma&welt=palette&mid=ma-13`,{waitUntil:'domcontentloaded'});await p.waitForSelector('.maapp',{timeout:120000});await p.waitForTimeout(2000);
  const tab=p.locator('.mx-tabbar button:has-text("Heute"), .mx-side nav button:has-text("Heute")').filter({visible:true}).first();t?await tab.tap():await tab.click();await p.waitForTimeout(1200);
  const s=await p.evaluate(()=>[...document.querySelectorAll('.maapp *')].filter(e=>!e.closest('.nbell-ruf')&&e.getClientRects().length).map(e=>{const q=e.getBoundingClientRect();const c=getComputedStyle(e);return String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).slice(0,20)+'@'+[q.left,q.top,q.width,q.height].map(v=>Math.round(v*2)/2).join(',')+' r'+c.borderRadius+' p'+c.padding+' g'+c.gap+' bg'+c.backgroundColor}));
  sigs.push(s);await ctx.close()}
 const [a,c]=sigs;tot++;let d=[];const n=Math.max(a.length,c.length);for(let i=0;i<n;i++)if(a[i]!==c[i]){d.push((a[i]||'∅')+' → '+(c[i]||'∅'));if(d.length>3)break}
 if(d.length||a.length!==c.length){diff++;ex.push(th+' '+w+'x'+h+' n'+a.length+'/'+c.length+': '+d.join(' || ').slice(0,600))}else console.log(th,w+'x'+h,'identique ('+a.length+' éléments)')}
console.log('écarts',diff,'/',tot);ex.forEach(x=>console.log(x));await b.close()})();
