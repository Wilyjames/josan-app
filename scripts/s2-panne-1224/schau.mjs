// usage: node schau.mjs <alt|neu> <breite> <drole,...> <ansicht,...>
import fs from "fs"; const X="/tmp/claude-0/s/329157805499/scratchpad"; process.env.TZ="Europe/Berlin"; process.env.BANK_TMP=X+"/bank-neu";
const [,,W,B,R,A]=process.argv; const {bankStarten}=await import(X+"/neu/scripts/planspiel-abnahme-1222/bank.mjs");
const bank=await bankStarten({karte:`${X}/v/${process.env.KARTE||W}.tsv`,dist:`${X}/bank-${process.env.DIST||W}/dist`});
const LES=()=>{const m=document.querySelector("main")||document.body;const aus=[];const nav=document.querySelector("nav");
 const sicht=(e)=>{const r=e.getBoundingClientRect();if(r.width<2||r.height<2)return null;const c=getComputedStyle(e);if(c.visibility==="hidden"||+c.opacity===0)return null;return r};
 const scr=(()=>{let e=m;while(e&&e!==document.documentElement){if(e.scrollTop)return e.scrollTop;e=e.parentElement}return scrollY})();
 for(const e of document.querySelectorAll("h1,h2,h3,h4,button,a,summary,label,input,textarea,select,th,[role=tab],[data-anker],[data-testid]")){if(e.closest("nav,header.top,.tabbar"))continue;const r=sicht(e);if(!r)continue;
  const t=(e.tagName==="INPUT"||e.tagName==="TEXTAREA"?"["+(e.placeholder||e.getAttribute("aria-label")||e.type)+"]":e.matches("[data-anker],[data-testid]")&&!/^(H\d|BUTTON|A|SUMMARY|LABEL|TH|SELECT)$/.test(e.tagName)?"#"+(e.dataset.anker||e.dataset.testid):(e.innerText||e.getAttribute("aria-label")||e.title||"").replace(/\s+/g," ").trim()).slice(0,90);
  if(!t)continue;aus.push([e.tagName.toLowerCase(),Math.round(r.top+scr),Math.round(r.left),t])}
 return {titel:document.title,elemente:aus,text:(m.innerText||"").split("\n").map(x=>x.trim()).filter(Boolean),hoehe:Math.max(m.scrollHeight,document.documentElement.scrollHeight)}};
for(const rolle of R.split(",")){let s;try{s=await bank.sitzung({drole:rolle,breite:+B,planspiel:false});}catch(e){console.log(rolle,e.message);continue}
 for(const a of A.split(",")){const [ort,...klicks]=a.split(">");await s.geh("/"+ort);await s.ruhig(8000,900);await s.page.waitForTimeout(700);
  for(const k of klicks){const l=k.startsWith("css:")?s.page.locator(k.slice(4)).locator("visible=true"):s.page.getByText(k,{exact:false}).locator("visible=true");let ok=false;for(let i=0;i<await l.count()&&!ok;i++){ok=await l.nth(i).click({timeout:1500}).then(()=>true,()=>false)}if(!ok)console.log("KLICK FEHLT",W,rolle,B,a,k);await s.ruhig(6000,600);await s.page.waitForTimeout(400)}
  const n=`${X}/v/aus/${rolle}-${B}-${a.replace(/css:button:has-text/g,"").replace(/[^\wäöüß]+/g,"_")}-${W}`;fs.mkdirSync(X+"/v/aus",{recursive:true});const d=await s.page.evaluate(LES);fs.writeFileSync(n+".json",JSON.stringify(d));
  await s.page.screenshot({path:n+".png"});console.log(W,rolle,B,a,s.page.url().replace(/^.*?\d+\//,"/"),d.elemente.length,d.text.length,d.hoehe)}
 const f=s.konsole.filter(x=>/pageerror/.test(x));if(f.length)console.log("FEHLER",W,rolle,f.slice(0,3).join(" | "));await s.zu()}
await bank.zu();process.exit(0);
