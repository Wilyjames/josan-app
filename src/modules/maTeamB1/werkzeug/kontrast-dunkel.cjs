#!/usr/bin/env node
// B1-r6 · BANC DE CONTRASTE EN SOMBRE RÉEL (html[data-theme="dark"], vraie app ?dev=ma&welt=palette) : les textes de B1 sur le héros, la pilule,
// le disque du pied et « Einschalten » atteignent 4,5:1. Sur le héros, le fond est celui du dégradé (110°, a→b) au coin le plus clair du TEXTE (Range).
// Les compteurs d'onglets (.mx-tseg i) : jetons d'A1 (--mx-team-zahl) — jugés en sombre (coque f1147cd749 : ≥ 5:1), seulement relevés en clair (l'image : blanc sur vert vif).
// Usage : node kontrast-dunkel.cjs [port=5173] [hell]   → EXIT 0 si tout ≥ 4,5 (en sombre), EXIT 1 sinon. « hell » : relevé du thème clair, sans verdict.
const { chromium } = require("playwright");
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:900},timezoneId:"Europe/Berlin",colorScheme:process.argv[3]==="hell"?"light":"dark"});
await p.clock.setFixedTime(new Date("2026-11-09T05:30:00Z"));
await p.goto(`http://localhost:${process.argv[2]||5173}/ma/team?dev=ma&welt=palette&mid=ma-13`,{waitUntil:"domcontentloaded"});
await p.waitForSelector(".maapp");if(process.argv[3]!=="hell")await p.evaluate(()=>document.documentElement.setAttribute("data-theme","dark"));await p.waitForTimeout(2500);
await p.locator('[data-anker="ma-tab-chat"]').first().click();await p.waitForTimeout(5000);
await p.waitForSelector(".maapp .macontent .mx-team");
console.log(await p.evaluate(()=>{
const parse=c=>{const m=c.match(/[\d.]+/g).map(Number);return m};
// résout color() / color-mix via canvas
const cv=document.createElement("canvas").getContext("2d");const rgb=c=>{cv.clearRect(0,0,1,1);cv.fillStyle="#000";cv.fillStyle=c;cv.fillRect(0,0,1,1);const d=cv.getImageData(0,0,1,1).data;return [d[0],d[1],d[2],d[3]/255]};
const lum=([r,g,b])=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
const bgOf=e=>{let layers=[];for(let n=e;n;n=n.parentElement){const c=getComputedStyle(n);if(c.backgroundImage&&c.backgroundImage!=="none"){const m=[...c.backgroundImage.matchAll(/(rgb[a]?\([^)]*\)|color\([^)]*\))/g)].map(x=>x[1]);if(m.length){const cs=m.map(rgb);layers.push([0,1,2].map(i=>cs.reduce((s,c)=>s+c[i],0)/cs.length));break}}const r=rgb(c.backgroundColor);if(r[3]>.98){layers.push(r.slice(0,3));break}}return layers[0]||[0,0,0]};
const mix=(f,bg,a)=>f.map((v,i)=>v*a+bg[i]*(1-a));
const rows=[];const hb=rgb(getComputedStyle(document.documentElement).getPropertyValue("--mx-team-held-b").trim()||"#0B9675");const HERO=/^(surtitre|lieu|titre|pied|Chat)$/;const T=(sel,n,all)=>document.querySelectorAll(sel).forEach((e,i)=>{if(i>0&&!all)return;const c=getComputedStyle(e);const f=rgb(c.color);const ha=rgb(getComputedStyle(document.documentElement).getPropertyValue("--mx-team-held-a").trim()||"#045244");
const heroBg=()=>{const H=document.querySelector(".mx-team-held").getBoundingClientRect(),rg=document.createRange();rg.selectNodeContents(e);const r=rg.getBoundingClientRect();const w=H.width,h=H.height,L=Math.abs(w*Math.sin(110*Math.PI/180))+Math.abs(h*Math.cos(110*Math.PI/180));
 const t=Math.min(1,Math.max(0,(((r.right-(H.left+w/2))*Math.sin(110*Math.PI/180)+(r.bottom-(H.top+h/2))*-Math.cos(110*Math.PI/180))/L)+.5));return [0,1,2].map(i=>ha[i]*(1-t)+hb[i]*t)};
const bg=HERO.test(n)?heroBg():bgOf(e);const fg=mix(f.slice(0,3),bg,f[3]);const L1=lum(fg),L2=lum(bg);const cr=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);rows.push(n+(all?" "+(e.textContent||"").trim():"")+" "+cr.toFixed(2)+" fg="+fg.map(Math.round)+" bg="+bg.map(Math.round)+" ["+c.color+"]")});
T(".mx-tseg button[aria-pressed=true] i","compteur actif");T(".mx-tseg button[aria-pressed=false] i","compteur inactif");T(".mx-team-push .mx-btn","Einschalten");T(".mx-team-held .mx-k","surtitre");T(".mx-team-held .mx-site","lieu");T(".mx-team-held h2","titre");T(".mx-team-held-fuss>span","pied");T(".mx-team-ueber","überfällig");T(".mx-cav.t","initiales",true);T(".mx-tseg button[aria-pressed=false]","onglet inactif");T(".mx-tseg button[aria-pressed=true]","onglet actif");T(".mx-team-push b","bandeau titre");T(".mx-team-push small","bandeau texte");T(".mx-trow.arch b","Archiviert");T(".mx-trow.arch>small","Archiviert n");T(".mx-trow:not(.arch) .mx-l1 small:not(.mx-team-neu)","heure ancienne");T(".mx-trow .mx-ub:not(.mx-team-dringend)","non-lu vert");T(".mx-trow .mx-ub.mx-team-dringend","non-lu rose");T(".mx-ub","badge");T(".mx-team-neu","heure");T(".mx-trow .mx-l2 span","aperçu");T(".mx-trow b","titre ligne");T(".mx-team-held .mx-acts>.mx-btn:first-child","Ich bin da");T(".mx-team-held .mx-acts>.mx-btn:last-child","Chat");
return rows.join("\n")}).then(t=>{console.log(t);const bad=t.split("\n").filter(()=>process.argv[3]!=="hell").filter(l=>+l.split(" ").filter(x=>/^\d+\.\d\d$/.test(x))[0]<4.5);if(bad.length){console.error("SOUS 4,5:1 :\n"+bad.join("\n"));process.exitCode=1}}));await b.close()})();
