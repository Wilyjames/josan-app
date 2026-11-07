const { chromium } = require('playwright');
const G=[[320,568],[360,740],[375,812],[390,844],[414,896],[430,932],[568,320],[844,390],[600,960],[768,1024],[1024,768],[1180,820],[1280,800],[1440,900],[1920,1080]];
(async()=>{const b=await chromium.launch();const out=process.argv[2];let bad=0;
for(const [w,h] of G){for(const who of ['dorian-hellmann','fabian-nack']){const p=await b.newPage({viewport:{width:w,height:h}});
 await p.goto(`http://localhost:5194/?dev=ma&mid=${who}&welt=ma`,{waitUntil:'networkidle'});await p.waitForTimeout(1800);
 await p.evaluate(()=>{const c=[...document.querySelectorAll('button,a,[role=tab]')].filter(e=>e.innerText&&e.innerText.trim().split('\n').pop().trim()==='Plan'&&e.getBoundingClientRect().width>0);c[c.length-1].click();});await p.waitForTimeout(1000);
 if(who==='dorian-hellmann'){await p.locator('.ma-week button').filter({hasText:'›'}).first().click();await p.waitForTimeout(1000);}
 const r=await p.evaluate(()=>{const vw=innerWidth;const cards=[...document.querySelectorAll('.mpl-haupt .mcard')];
  return {ov:document.documentElement.scrollWidth-vw,cards:cards.map(c=>{const cr=c.getBoundingClientRect();const t=c.querySelector('.mc-t>b');const tr=t&&t.getBoundingClientRect();
   const pill=c.querySelector('.mc-t .bst-pill, .mc-t [class*="pill"], .mc-t .st, .mc-t span:last-child');const pr=pill&&pill.getBoundingClientRect();
   const hors=[...c.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>cr.right+1||r.left<cr.left-1)}).length;
   return {auf:c.classList.contains('mc-auf'),tw:tr?Math.round(tr.width):null,th:tr?Math.round(tr.height):null,pill:pill?pill.innerText.trim().slice(0,18):null,pillIn:pr?pr.right<=cr.right+1:null,hors,band:!!c.querySelector('.bst-band[data-anker="bestaetigung.uhrzeit-geaendert"]')}})}});
 const f=r.cards.filter(c=>(c.tw!==null&&c.tw<60)||c.hors>0||c.pillIn===false);if(r.ov>0||f.length)bad++;
 const off=r.cards.filter(c=>c.auf&&/offen|Nicht/i.test(c.pill||''));
 console.log(w+'x'+h,who.slice(0,6),'ov',r.ov,'cartes',r.cards.length,'ouvertes',r.cards.filter(c=>c.auf).length,'offene-ouvertes',off.length,'minTitre',Math.min(...r.cards.map(c=>c.tw||999)),'hors',r.cards.reduce((a,c)=>a+c.hors,0),'pillesDehors',r.cards.filter(c=>c.pillIn===false).length,'bleu',r.cards.some(c=>c.band),f.length?'FAUTE '+JSON.stringify(f[0]):'');
 if((w===320||w===390)){await p.locator('.mpl-haupt .mcard').first().screenshot({path:`${out}/v2-${who.slice(0,6)}-${w}.png`});}
 await p.close();}}
console.log('fautes',bad);await b.close();})();
