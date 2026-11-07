const { chromium } = require('playwright');
const G=[[320,568],[360,740],[375,812],[390,844],[414,896],[430,932],[568,320],[844,390],[600,960],[768,1024],[1024,768],[1180,820],[1280,800],[1440,900],[1920,1080]];
const out=process.argv[2];
async function mess(p){return p.evaluate(()=>{const vw=innerWidth;const ov=document.documentElement.scrollWidth-vw;
 const hors=[...document.querySelectorAll('.maapp .macontent *')].filter(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return r.width>0&&cs.visibility!=='hidden'&&(r.right>vw+1||r.left<-1)}).map(e=>e.className&&String(e.className).slice(0,30)).slice(0,3);
 const band=document.querySelector('.mwk-aktion');const zeichen=band&&band.querySelector('.mwk-zeichen');const bg=band?getComputedStyle(band).backgroundColor:null;
 const blau=document.querySelector('.bst-band[data-anker="bestaetigung.uhrzeit-geaendert"]');
 const bl=blau?(()=>{const r=blau.getBoundingClientRect();const b=blau.querySelector('button');const rb=b&&b.getBoundingClientRect();const top=b&&document.elementFromPoint(rb.left+rb.width/2,rb.top+rb.height/2);return {bg:getComputedStyle(blau).backgroundColor,w:Math.round(r.width),inVw:r.right<=vw+1,btnTop:b?(top===b||b.contains(top)):null}})():null;
 const order=['.ma-week','.mwk-aktion','.mpl-haupt','.mwk-kopf','.mwk-tage'].map(s=>{const e=document.querySelector(s);return e?Math.round(e.getBoundingClientRect().top+scrollY):null});
 const cta=document.querySelector('.mwk-cta');let ctaOk=null;if(cta){cta.scrollIntoView({block:'center'});const r=cta.getBoundingClientRect();const t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);ctaOk=t===cta||cta.contains(t);}
 return {ov,hors,zeichen:zeichen&&zeichen.className,bg,blau:bl,order,ctaOk}});}
(async()=>{const b=await chromium.launch();const res=[];
for(const [w,h] of G){const p=await b.newPage({viewport:{width:w,height:h}});
 // A : Dorian, semaine suivante (à confirmer)
 await p.goto('http://localhost:5194/?dev=ma&mid=dorian-hellmann&welt=ma',{waitUntil:'networkidle'});await p.waitForTimeout(2000);
 await p.evaluate(()=>{const c=[...document.querySelectorAll('button,a,[role=tab]')].filter(e=>e.innerText&&e.innerText.trim().split('\n').pop().trim()==='Plan'&&e.getBoundingClientRect().width>0);(c[c.length-1]||{click(){}}).click();});await p.waitForTimeout(1200);
 const nxt=p.locator('.ma-week .wp button, .ma-week button').filter({hasText:'›'}).first();if(await nxt.count()){await nxt.click();await p.waitForTimeout(1200);}
 const a=await mess(p);if([320,390,1440].includes(w))await p.screenshot({path:`${out}/A-${w}.png`,fullPage:true});
 // B : Fabian, semaine courante (Uhrzeit geändert)
 await p.goto('http://localhost:5194/?dev=ma&mid=fabian-nack&welt=ma',{waitUntil:'networkidle'});await p.waitForTimeout(2000);
 await p.evaluate(()=>{const c=[...document.querySelectorAll('button,a,[role=tab]')].filter(e=>e.innerText&&e.innerText.trim().split('\n').pop().trim()==='Plan'&&e.getBoundingClientRect().width>0);(c[c.length-1]||{click(){}}).click();});await p.waitForTimeout(1500);
 const bb=await mess(p);if([320,390,1440].includes(w))await p.screenshot({path:`${out}/B-${w}.png`,fullPage:true});
 console.log(w+'x'+h,'A',JSON.stringify(a),'\n        B',JSON.stringify({ov:bb.ov,hors:bb.hors,blau:bb.blau}));await p.close();}
await b.close();})();
