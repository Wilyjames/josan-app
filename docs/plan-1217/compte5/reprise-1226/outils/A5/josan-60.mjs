// WER=lohn|chefin DIST= KARTE= LISTE= AUS=
import fs from "node:fs"; const S="/tmp/claude-0/s/687637655732/scratchpad",E=process.env; process.env.BANK_TMP=S+"/bank";
const {bankStarten}=await import(S+"/w/scripts/planspiel-abnahme-1222/bank.mjs");
const b=await bankStarten({karte:`${S}/cles/${E.KARTE||"prod"}.tsv`,dist:`${S}/bank/${E.DIST}`,bauen:false,an:(E.AN||"").split(",").filter(Boolean)});
if(E.VOR){const v=await import(E.VOR);await v.default(b.db);}
const s=await b.sitzung({drole:E.WER,breite:1440,hoehe:900,planspiel:false}),p=s.page;const aus=[];await s.geh("/assistent");await s.ruhig(15000,900);
const FELD='[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])';
for(const q of fs.readFileSync(E.LISTE,"utf8").trim().split("\n")){try{
 if(!/\/assistent/.test(p.url())||!(await p.locator(FELD).first().isVisible().catch(()=>false))){await s.geh("/assistent");await s.ruhig(9000,600);}
 const faden=()=>p.evaluate(()=>{const c=document.querySelector('[data-anker="assistent.faden"]');if(!c)return{n:0,t:""};const f=[...c.querySelectorAll('[data-anker="assistent.frage"]')],l=f.pop();if(!l)return{n:0,t:""};const r=document.createRange();r.setStartAfter(l);r.setEndAfter(c.lastChild);const sel=getSelection();sel.removeAllRanges();sel.addRange(r);const t=sel.toString();sel.removeAllRanges();const kn=[...c.querySelectorAll("button,a")].filter(x=>(l.compareDocumentPosition(x)&4)&&x.offsetParent).map(x=>(x.innerText||x.getAttribute("aria-label")||"").replace(/\s+/g," ").trim()).filter(Boolean);return{n:f.length+1,kn,t:t.replace(/\s+/g," ").trim().slice(0,1700)};});
 const n0=(await faden()).n,f=p.locator(FELD).first();await f.fill(q);await f.press("Enter");const t0=Date.now();let r;
 do{await p.waitForTimeout(200);r=await faden();}while((r.n<=n0||/wird gelesen|liest nach|Ich schaue in den Zwilling/.test(r.t))&&/\/assistent/.test(p.url())&&Date.now()-t0<9000);await p.waitForTimeout(500);r=await faden();
 aus.push({q,kn:r.kn,ms:Date.now()-t0,url:p.url().replace(/^https?:..[^/]+/,""),t:r.n>n0||!/assistent/.test(p.url())?r.t:"(KEINE NEUE ZEILE) "+r.t.slice(-600)});}catch(e){aus.push({q,t:"FEHLER "+String(e).slice(0,200)});}}
const SCH={};for(const v of (E.SCHIRME||"").split(",").filter(Boolean)){await s.geh(v);await s.ruhig(12000,900);SCH[v]=await p.evaluate(()=>(document.querySelector("main")||document.body).innerText.replace(/\n+/g," | ").slice(0,6000));}
fs.writeFileSync(E.AUS+".schirm",JSON.stringify(SCH,null,1));
fs.writeFileSync(E.AUS,JSON.stringify(aus,null,1));for(const a of aus)console.log(">>",a.q,"\n    ["+a.ms+" "+a.url+"]",a.t);
await b.zu();process.exit(0);
