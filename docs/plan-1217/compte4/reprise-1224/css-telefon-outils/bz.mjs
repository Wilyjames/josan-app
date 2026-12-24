// blatt.mjs <dist> <karte> <out.json> <breite> <hoehe> <profil:seite,…>
const [,,dist,karte,out,B,H,z]=process.argv;process.env.BANK_WELT="lang";import fs from "node:fs";
const { bankStarten } = await import(process.cwd()+"/scripts/planspiel-abnahme-1222/bank.mjs");const { weltGross } = await import(process.cwd()+"/scripts/css-messung-1223/welt-gross.mjs");
const bank=await bankStarten({karte,dist,bauen:false,welt:weltGross({n:12})});const g={};for(const x of "".split(",").filter(Boolean)){const [p,s]=x.split(":");(g[p]||=[]).push(s)}
const DLG=':is([role=dialog],[aria-modal=true],.modal-bg,.modal,dialog[open])';
const MESS=(DLG)=>{const vis=(e)=>e.checkVisibility&&e.checkVisibility({visibilityProperty:true})&&e.getBoundingClientRect().height>40;
 let ds=[...document.querySelectorAll(DLG)].filter(e=>vis(e)&&!e.closest('.side,.mobbar')&&!e.classList.contains('modal-bg')||(vis(e)&&e.classList.contains('modal-bg')));if(!ds.length)return null;
 let d=ds[ds.length-1];const m=d.querySelector('.modal');if(m&&vis(m))d=m;
 const RE=/speicher|senden|freigeb|unterschreib|übernehm|anlegen|genehmig|bestätig|erfassen|hinzufügen|einreichen|erstellen|abschließ|buchen|zuweis|einteil|ablehn|fertig|anfordern|weiter|prüfen|setzen|eintragen|importier|hochladen|auslösen|melden/i;
 const kn=[...d.querySelectorAll('button,[role=button],input[type=submit]')].filter(e=>e.checkVisibility()&&e.getBoundingClientRect().width>1);
 let pr=kn.filter(e=>/btn-prim|btn-navy|prim|haupt/.test(e.className));if(!pr.length)pr=kn.filter(e=>RE.test(e.innerText||'')&&e.innerText.length<50);
 const b=pr[pr.length-1];const t=(d.querySelector('.modal-h,h1,h2,h3,header')||d).innerText.replace(/\s+/g,' ').slice(0,70);
 const r=d.getBoundingClientRect();let o={titel:t,kl:String(d.className).slice(0,60),h:Math.round(r.height),oben:Math.round(r.top),scrollt:0,n:kn.length};
 for(const e of [d,...d.querySelectorAll('*')])if(/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.scrollHeight>e.clientHeight+4)o.scrollt=Math.max(o.scrollt,e.scrollHeight-e.clientHeight);
 o.bg=getComputedStyle(d).backgroundColor+' fl '+getComputedStyle(d).getPropertyValue('--flaeche');if(!b)return o;const q=b.getBoundingClientRect();o.knopf=(b.innerText||b.value||'').replace(/\s+/g,' ').slice(0,50);o.y=Math.round(q.bottom);
 const mx=q.left+q.width/2,my=q.top+q.height/2;const hit=my<innerHeight&&my>0?document.elementFromPoint(mx,my):null;o.sichtbar=!!hit&&(b.contains(hit)||hit.contains(b)&&d.contains(hit))&&q.bottom<=innerHeight+2;
 const f=b.closest('.m-actions,footer,.aktionen-unten,[class*=fuss]')||b.parentElement;o.fuss=String(f.className).slice(0,60);o.pfad=[];for(let e=b;e&&e!==d;e=e.parentElement)o.pfad.unshift(e.tagName.toLowerCase()+'.'+String(e.className).split(' ').slice(0,2).join('.'));return o};

const T=(process.env.TH||'light');const z2=JSON.parse(fs.readFileSync(z));fs.mkdirSync(out,{recursive:true});let s=null,pp='';
for(const [name,p,seite,...weg] of z2){try{if(pp!==p){if(s)await s.zu();s=await bank.sitzung({drole:p,breite:+B,hoehe:+H,planspiel:false,ruhig:250});pp=p}
await s.geh("/"+seite);await s.page.waitForTimeout(1600);if(T==='dark')await s.page.evaluate(()=>document.documentElement.dataset.theme='dark');let ok=1;
for(const w of weg){ok=await s.page.evaluate((w)=>{const al=w.startsWith('css:')?[...document.querySelectorAll(w.slice(4))]:[...document.querySelectorAll('button,[role=button],summary,td,a,[role=menuitem],[role=option],[role=tab]')].filter(e=>(e.innerText||e.title||e.ariaLabel||'').includes(w));const e=al.find(e=>e.checkVisibility()&&!e.disabled)||al[0];if(!e)return 0;e.scrollIntoView({block:'center'});e.click();return 1},w);await s.page.waitForTimeout(800);if(!ok){console.log(name,B,'KEIN',w);break}}
if(!ok)continue;const m=await s.page.evaluate(`(${MESS})(${JSON.stringify(DLG)})`);console.log(name,B,m?`${m.knopf} y=${m.y} sichtbar=${m.sichtbar} h=${m.h} scrollt=${m.scrollt} ${(m.pfad||[]).join('>')}`:'KEIN DIALOG');await s.page.screenshot({path:`${out}/${name}-${B}-${T}.png`});
if(m&&+H>600&&+B<500){await s.page.setViewportSize({width:+B,height:440});await s.page.waitForTimeout(200);const n=await s.page.evaluate(`(${MESS})(${JSON.stringify(DLG)})`);console.log('   Tastatur 440:',n&&n.y,n&&n.sichtbar);await s.page.setViewportSize({width:+B,height:+H})}
}catch(e){console.log(name,'FEHLER',String(e.message).slice(0,140));try{await s.zu()}catch{}pp=''}}
await bank.zu();process.exit(0)
