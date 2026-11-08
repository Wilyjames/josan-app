const {chromium}=require('playwright');
const SZ=process.env.SZ?JSON.parse(process.env.SZ):[[320,568],[360,740],[390,844],[430,932],[568,320],[667,375],[768,1024],[1024,768],[1440,900],[1920,1080]];
const P=process.env.PORT||5246;const TABS=(process.env.TABS||'Plan,Stunden').split(',');
const AUD=()=>{const R=document.querySelector('.maapp');const W=innerWidth,H=innerHeight;const o={hors:new Set(),cut:new Set(),pet:new Set(),con:new Set(),nat:new Set(),emo:new Set()};
 const Pc=c=>{const m=c.match(/[\d.]+/g)||[0,0,0];const col=c.startsWith('color(');let v=m.slice(0,3).map(Number);if(col)v=v.map(x=>x*255);const a=m.length>3?Number(m[3]):1;return [...v,isNaN(a)?1:a]};
 const L=v=>v.slice(0,3).map(x=>{x/=255;return x<=0.03928?x/12.92:((x+0.055)/1.055)**2.4}).reduce((s,x,i)=>s+x*[0.2126,0.7152,0.0722][i],0);
 const dark=document.documentElement.getAttribute('data-theme')==='dark';
 const bgOf=e=>{const st=[];for(let y=e;y;y=y.parentElement){const cs=getComputedStyle(y);if(cs.backgroundImage!=='none')return null;const c=Pc(cs.backgroundColor);if(c[3]>0){st.push(c);if(c[3]>=1)break}}let base=dark?[0,0,0]:[255,255,255];if(st.length&&st[st.length-1][3]>=1)base=st.pop().slice(0,3);for(const c of st.reverse())base=base.map((x,i)=>x*(1-c[3])+c[i]*c[3]);return base};
 if(document.documentElement.scrollWidth>W+1)o.hors.add('PAGE sw'+document.documentElement.scrollWidth);
 for(const e of R.querySelectorAll('*')){if(!e.getClientRects().length)continue;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||parseFloat(cs.opacity)<0.5)continue;const q=e.getBoundingClientRect();
  let cl=false;for(let y=e.parentElement;y&&y!==document.body;y=y.parentElement){if(getComputedStyle(y).overflowX!=='visible'){const rr=y.getBoundingClientRect();if(q.right>rr.right+1||q.left<rr.left-1)cl=true;break}}
  if(q.width&&(q.right>W+1||q.left<-1)&&!cl&&!(e instanceof SVGElement))o.hors.add(String(e.className).slice(0,14)+' '+Math.round(q.left)+'-'+Math.round(q.right));
  const own=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
  if(own&&!e.childElementCount&&e.scrollWidth>e.clientWidth+1&&cs.overflow!=='visible'&&cs.textOverflow!=='ellipsis')o.cut.add(own.slice(0,18));
  if(own&&!e.closest('[aria-hidden=true],[disabled],[aria-disabled=true]')){const bg=bgOf(e);if(bg){let fg=Pc(cs.color);fg=fg.slice(0,3).map((x,i)=>x*fg[3]+bg[i]*(1-fg[3]));const k=(Math.max(L(fg),L(bg))+0.05)/(Math.min(L(fg),L(bg))+0.05);const big=parseFloat(cs.fontSize)>=24||(parseFloat(cs.fontSize)>=18.66&&parseInt(cs.fontWeight)>=700);if(k<(big?3:4.5))o.con.add(own.slice(0,14)+':'+k.toFixed(2))}}
  if(own&&/\p{Extended_Pictographic}/u.test(own))o.emo.add(own.slice(0,10)+'@'+cs.fontSize);
  if(e.matches('select')||e.matches('input[type=date],input[type=time],input[type=datetime-local]'))o.nat.add((e.tagName==='SELECT'?'select':e.type)+' '+Math.round(q.width)+'x'+Math.round(q.height));
 }
 return o};
(async()=>{const b=await chromium.launch();
for(const th of ['light','dark'])for(const [w,h] of SZ){const t=w<1024||h<500;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:t,hasTouch:t,locale:'de-DE',timezoneId:'Europe/Berlin'});
 if(th==='dark')await ctx.addInitScript(()=>{const f=()=>{if(document.documentElement.getAttribute('data-theme')!=='dark')document.documentElement.setAttribute('data-theme','dark')};const go=()=>{f();new MutationObserver(f).observe(document.documentElement,{attributes:true})};document.documentElement?go():document.addEventListener('readystatechange',go,{once:true})});
 const p=await ctx.newPage();const fe=[];p.on('pageerror',e=>fe.push(e.message));const dlg=[];p.on('dialog',d=>{dlg.push(d.type());d.dismiss()});
 const tap=async l=>{await l.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(200);const bb=await l.boundingBox();if(!bb)throw new Error('invisible');t?await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2):await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(900)};
 const targets=()=>p.evaluate(async()=>{const o=new Set();const R=document.querySelector('.maapp');for(const e of R.querySelectorAll('button,a[href],[role=button],input,select,textarea,summary')){if(!e.getClientRects().length||e.disabled)continue;e.scrollIntoView({block:'center',inline:'nearest'});await new Promise(r=>setTimeout(r,4));const q=e.getBoundingClientRect();const cx=q.left+q.width/2,cy=q.top+q.height/2;const c0=document.elementFromPoint(cx,cy);if(!(c0&&(e===c0||e.contains(c0))))continue;let ok=0;for(const dx of [-21,0,21])for(const dy of [-21,0,21]){const hh=document.elementFromPoint(cx+dx,cy+dy);if(hh&&(e===hh||e.contains(hh)))ok++}const br=parseFloat(getComputedStyle(e).borderRadius)||0;const rond=br>=Math.min(q.width,q.height)/2-1;if(ok<(rond?5:7))o.add((e.getAttribute('aria-label')||e.textContent.trim()||e.className).toString().slice(0,16)+' '+Math.round(q.width)+'x'+Math.round(q.height)+' '+ok+'/9')}return [...o].slice(0,8).join('|')});
 const log=[];for(const tab of TABS){try{await p.goto(`http://localhost:${P}/ma/heute?dev=ma&welt=palette&mid=ma-13`);await p.waitForSelector('.maapp',{timeout:90000});await p.waitForTimeout(2000);await p.evaluate(()=>document.documentElement.style.scrollBehavior='auto');try{await p.waitForSelector('.nbell-ruf',{timeout:4000});await tap(p.locator('.nbell-ruf-x').first())}catch(e){}
  await tap(p.locator(`.mx-tabbar button:has-text("${tab}"), .mx-side nav button:has-text("${tab}")`).filter({visible:true}).first());await p.waitForTimeout(600);
  const o=await p.evaluate(AUD.toString().replace(/^\(\)=>/,'()=>')=='x'?0:`(${AUD.toString()})()`).then(x=>x);
  const r=await p.evaluate(`(()=>{const o=(${AUD.toString()})();const f=k=>o[k].size?' '+k.toUpperCase()+':'+[...o[k]].slice(0,6).join(' | '):'';return (f('hors')+f('cut')+f('con')+f('nat')+f('emo')).trim()||'ok'})()`);
  const pt=t?await targets():'';log.push(tab+' '+r+(pt?' PET:'+pt:''));
  if([320,390,1440].includes(w)){await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`${process.env.S}/${tab}-${th}-${w}.png`,fullPage:true})}
 }catch(e){log.push(tab+' ERR '+e.message.split('\n')[0].slice(0,80))}}
 console.log(th,w+'x'+h,log.join(' ‖ '),fe.length?'PAGEERR '+fe[0].slice(0,50):'',dlg.length?'DIALOG '+dlg.join(','):'');await ctx.close()}
await b.close()})();
