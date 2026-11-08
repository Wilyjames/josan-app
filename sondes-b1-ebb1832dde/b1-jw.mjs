import { chromium } from "playwright";
const BASIS="http://127.0.0.1:5496";
const G=[[320,568],[390,844],[568,320],[1440,900]];
const KN='#b1-vue [data-anker="ma-team-b1.dispo"] .mx-comp [aria-haspopup="listbox"]';
const b=await chromium.launch(); const out=[];
for (const thema of ["light","dark"]) for (const [w,h] of G){
  const mobil=w<900; const R={w,h,thema,rot:[]};
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:mobil,hasTouch:mobil,colorScheme:thema});
  const p=await ctx.newPage();
  const mitte=(sel)=>p.evaluate((s)=>{const e=document.querySelector(s); if(!e) return null; e.scrollIntoView({block:"center",behavior:"instant"}); const r=e.getBoundingClientRect(); const x=r.left+r.width/2,y=r.top+r.height/2; const o=document.elementFromPoint(x,y); return {x,y,wd:r.width,ht:r.height,frei:!!o&&(o===e||e.contains(o)),was:o?String(o.className||o.tagName).slice(0,50):"rien"};},sel);
  const tapXY=async(x,y)=>{ if(mobil) await p.touchscreen.tap(x,y); else await p.mouse.click(x,y); await p.waitForTimeout(450); };
  const tap=async(sel,art)=>{ await p.evaluate(()=>{for(const x of document.querySelectorAll(".nbell-ruf")) x.style.display="none";}); const m=await mitte(sel); if(!m){R.rot.push(art+": absent "+sel); return null;} if(!m.frei) R.rot.push(art+": verdeckt par "+m.was); await tapXY(m.x,m.y); return m; };
  try{
    await p.goto(BASIS+"/?demo=ma&mid=dorian-hellmann"); await p.waitForSelector(".maapp",{timeout:20000}); await p.evaluate((t)=>{const r=document.documentElement; const s=()=>{if(r.getAttribute("data-theme")!==t) r.setAttribute("data-theme",t);}; s(); new MutationObserver(s).observe(r,{attributes:true,attributeFilter:["data-theme"]});},thema); await p.waitForTimeout(800);
    await tap('[data-anker="ma-tab-chat"]',"tab-chat");
    await p.addScriptTag({type:"module",content:`import { monteIn } from "${BASIS}/src/modules/maTeamB1/__vorschau__/monteIn.jsx"; const c=document.querySelector(".maapp .macontent"); for (const k of c.children) k.style.display="none"; const d=document.createElement("div"); d.id="b1-vue"; d.style.display="contents"; c.appendChild(d); window.__b1d=d; const halte=()=>{const n=window.__b1d, cc=document.querySelector(".maapp .macontent"); if(!n||!cc) return; if(n.parentNode!==cc) cc.appendChild(n); for (const k of cc.children) if(k!==n&&k.style.display!=="none") k.style.display="none";}; new MutationObserver(halte).observe(document.body,{childList:true,subtree:true}); await monteIn(d, "${BASIS}/src/modules/maTeamB1/__vorschau__/VTeamMaB1.jsx"); window.__ok=1;`});
    await p.waitForFunction(()=>window.__ok===1&&document.querySelector('#b1-vue [data-a="w-tab"]'),{timeout:20000});
    await tap('#b1-vue [data-a="w-open"][data-v="dispo"]',"open-dispo");
    await p.waitForSelector(KN,{timeout:8000});
    const st=()=>p.evaluate((k)=>{const bl=document.querySelector('.jw-blatt[role="listbox"]'); const kn=document.querySelector(k); const vis=bl&&getComputedStyle(bl).display!=="none"&&getComputedStyle(bl).visibility!=="hidden"&&bl.getBoundingClientRect().height>0; let r=null,rows=[]; if(vis){const q=bl.getBoundingClientRect(); r={l:q.left,t:q.top,r:q.right,b:q.bottom}; rows=[...bl.querySelectorAll('[role="option"]')].map(o=>{const z=o.getBoundingClientRect(); return {v:o.dataset.wert,h:Math.round(z.height),w:Math.round(z.width),t:z.top,b:z.bottom};});} return {offen:!!vis,r,rows,txt:kn?kn.textContent.trim():null,exp:kn?.getAttribute("aria-expanded"),fokus:document.activeElement?.className?.toString().slice(0,40)};},KN);
    const k0=await mitte(KN); R.knopf={w:Math.round(k0.wd),h:Math.round(k0.ht)}; if(k0.ht<44&&mobil) R.rot.push("knopf h "+k0.ht);
    const avant=(await st()).txt;
    // 1) ouvrir
    await tap(KN,"ouvrir"); let s=await st(); R.ouvert=s.offen; if(!s.offen) R.rot.push("ne s'ouvre pas");
    else { if(s.r.l<-0.5||s.r.t<-0.5||s.r.r>w+0.5||s.r.b>h+0.5) R.rot.push("blatt hors viewport "+JSON.stringify(s.r));
      for(const o of s.rows){ if(o.h<44) R.rot.push("option "+o.v+" h "+o.h); }
      R.nrows=s.rows.length; R.blatt=s.r;
      // 2) choisir lohn au doigt
      const sel='[role="option"][data-wert="lohn"]'; const m=await mitte(sel); if(!m) R.rot.push("pas d'option lohn"); else { if(!m.frei) R.rot.push("lohn verdeckt par "+m.was); await tapXY(m.x,m.y); }
      s=await st(); R.apresChoix={offen:s.offen,txt:s.txt}; if(s.offen) R.rot.push("blatt reste ouvert après choix"); if(s.txt===avant) R.rot.push("valeur inchangée ("+s.txt+")");
    }
    // 3) rouvrir + Escape
    await tap(KN,"rouvrir"); s=await st(); if(!s.offen) R.rot.push("ne se rouvre pas"); await p.keyboard.press("Escape"); await p.waitForTimeout(350); s=await st(); R.esc=!s.offen; if(s.offen) R.rot.push("Escape ne ferme pas");
    // 4) rouvrir + tap dehors (coin haut gauche hors du blatt)
    await tap(KN,"rouvrir2"); s=await st(); if(s.offen){ const txtAv=s.txt; const y=Math.max(4,(s.r.t||40)-8)>s.r.t?4:Math.max(4,s.r.t-8); await tapXY(6, s.r.t>20? s.r.t/2 : 6); s=await st(); R.dehors=!s.offen; if(s.offen) R.rot.push("tap dehors ne ferme pas"); if(s.txt!==txtAv) R.rot.push("tap dehors a changé la valeur"); } else R.rot.push("ne se rouvre pas (2)");
    // 5) pas de tap volé : voisins dans .mx-comp
    const vois=await p.evaluate(()=>{const c=document.querySelector('#b1-vue [data-anker="ma-team-b1.dispo"] .mx-comp'); return c?[...c.querySelectorAll("input,textarea,button")].filter(e=>!e.matches('[aria-haspopup="listbox"]')).map((e,i)=>{e.dataset.jwp="v"+i; const r=e.getBoundingClientRect(); return {id:"v"+i,tag:e.tagName,cls:String(e.className).slice(0,30),w:Math.round(r.width),h:Math.round(r.height)};}):[];});
    R.voisins=vois;
    for(const v of vois){ const m=await mitte(`[data-jwp="${v.id}"]`); if(!m||m.wd===0) continue; if(!m.frei) R.rot.push("voisin "+v.cls+" verdeckt par "+m.was);
      await p.evaluate(()=>{window.__hit=null; window.__h=(e)=>{window.__hit=e.target.closest("[data-jwp]")?.dataset.jwp||String(e.target.className).slice(0,30); e.preventDefault(); e.stopPropagation();}; window.addEventListener("click",window.__h,true);});
      await tapXY(m.x,m.y); const hit=await p.evaluate(()=>{window.removeEventListener("click",window.__h,true); return window.__hit;}); const o=(await st()).offen;
      if(hit!==v.id) R.rot.push("tap voisin "+v.cls+" reçu par "+hit); if(o){ R.rot.push("tap voisin "+v.cls+" a ouvert le blatt"); await p.keyboard.press("Escape"); }
    }
    R.fond=await p.evaluate(()=>getComputedStyle(document.querySelector('.maapp')).backgroundColor); await p.screenshot({path:`/tmp/claude-0/-home-user-josan-app/75ae33e1-4177-5c7a-aefa-68f3dc8fa2e5/scratchpad/resp/b1jw/${thema}-${w}x${h}.png`});
    await tap(KN,"shot"); await p.screenshot({path:`/tmp/claude-0/-home-user-josan-app/75ae33e1-4177-5c7a-aefa-68f3dc8fa2e5/scratchpad/resp/b1jw/${thema}-${w}x${h}-offen.png`});
  }catch(e){R.rot.push("ERREUR "+String(e.message).slice(0,120));}
  out.push(R); console.log(JSON.stringify(R)); await ctx.close();
}
await b.close();
