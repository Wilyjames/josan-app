// blatt.mjs <dist> <karte> <out.json> <breite> <hoehe> <profil:seite,…>
const [,,dist,karte,out,B,H,z]=process.argv;process.env.BANK_WELT="lang";import fs from "node:fs";
const { bankStarten } = await import(process.cwd()+"/scripts/planspiel-abnahme-1222/bank.mjs");const { weltGross } = await import(process.cwd()+"/scripts/css-messung-1223/welt-gross.mjs");
const bank=await bankStarten({karte,dist,bauen:false,welt:weltGross({n:12})});const g={};for(const x of z.split(",")){const [p,s]=x.split(":");(g[p]||=[]).push(s)}
const erg=fs.existsSync(out)?JSON.parse(fs.readFileSync(out)):{};const ab=Date.now(),MAX=+(process.env.MAX||540000);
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
 if(!b)return o;const q=b.getBoundingClientRect();o.knopf=(b.innerText||b.value||'').replace(/\s+/g,' ').slice(0,50);o.y=Math.round(q.bottom);
 const mx=q.left+q.width/2,my=q.top+q.height/2;const hit=my<innerHeight&&my>0?document.elementFromPoint(mx,my):null;o.sichtbar=!!hit&&(b.contains(hit)||hit.contains(b)&&d.contains(hit))&&q.bottom<=innerHeight+2;
 const f=b.closest('.m-actions,footer,.aktionen-unten,[class*=fuss]')||b.parentElement;o.fuss=String(f.className).slice(0,60);o.pfad=[];for(let e=b;e&&e!==d;e=e.parentElement)o.pfad.unshift(e.tagName.toLowerCase()+'.'+String(e.className).split(' ').slice(0,2).join('.'));return o};
aussen:for(const p in g){let s=await bank.sitzung({drole:p,breite:+B,hoehe:+H,planspiel:false,ruhig:250});for(const x of g[p]){const key=p+":"+x;if(erg[key]?.fertig)continue;const E=erg[key]={fertig:0,d:[]};
 try{const heim=async()=>{await s.geh("/"+x);await s.page.waitForTimeout(900)};await heim();const url=await s.page.evaluate(()=>location.pathname);
 const liste=await s.page.evaluate(()=>{const o=[],g={};for(const e of document.querySelectorAll('.content button,.content [role=button]')){if(!e.checkVisibility()||e.disabled||e.closest('[role=tablist]'))continue;const t=(e.innerText||e.title||e.ariaLabel||'').replace(/\s+/g,' ').trim();if(!t||/löschen|leeren|abmelden|drucken|csv|excel|pdf|kopieren|download|herunterladen/i.test(t))continue;const k=t.replace(/\d+/g,'#').slice(0,40);const an=e.dataset.anker||'';if(g[k])continue;g[k]=1;o.push(t.slice(0,60))}return o.slice(0,45)});
 E.knoepfe=liste.length;
 for(const t of liste){if(Date.now()-ab>MAX){E.fertig=0;console.log("ZEIT",key);break aussen}
  const da=await s.page.evaluate((t)=>{const e=[...document.querySelectorAll('.content button,.content [role=button]')].find(e=>e.checkVisibility()&&(e.innerText||e.title||e.ariaLabel||'').replace(/\s+/g,' ').trim().slice(0,60)===t);if(!e)return 0;e.click();return 1},t);if(!da)continue;await s.page.waitForTimeout(450);
  const m=await s.page.evaluate(`(${MESS})(${JSON.stringify(DLG)})`);if(m){m.auf=t;E.d.push(m);if(m.knopf&&!m.sichtbar&&process.env.BILD)await s.page.screenshot({path:`${process.env.BILD}/${p}-${x}-${E.d.length}-${B}.png`})}
  const weg=await s.page.evaluate(()=>location.pathname);if(m||weg!==url||1){if(m){await s.page.keyboard.press("Escape");await s.page.waitForTimeout(200)}if(weg!==url||(m&&await s.page.evaluate((q)=>[...document.querySelectorAll(q)].some(e=>e.checkVisibility()&&e.getBoundingClientRect().height>40),DLG)))await heim()}}
 E.fertig=1;const aus=E.d.filter(m=>m.knopf&&!m.sichtbar);console.log(key,E.knoepfe,"dialoge",E.d.length,"aussen",aus.length,aus.map(m=>m.titel.slice(0,30)+"›"+m.knopf+"@"+m.y).join(" | "))}catch(e){console.log(key,"FEHLER",String(e.message).slice(0,120));E.fertig=2;try{await s.zu()}catch{}s=await bank.sitzung({drole:p,breite:+B,hoehe:+H,planspiel:false,ruhig:250})}
 fs.writeFileSync(out,JSON.stringify(erg))}await s.zu()}
fs.writeFileSync(out,JSON.stringify(erg));await bank.zu();process.exit(0)
