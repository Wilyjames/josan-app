// L1 « Régler pour de vrai » : la vraie page dans son cadre, la vraie oreille de l'app, un serveur INVENTÉ. 1440 et 390.
//   node scripts/planspiel-direkt-1223/einstellen-wirklich.mjs <dossier public de la page> <dossier d1..d3.json> [images]
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';
import{createServer}from'vite';import react from'@vitejs/plugin-react';import os from'node:os';
const R=path.resolve(import.meta.dirname,'../..')+'/',{chromium}=createRequire(import.meta.url)('playwright');
const [,,OEFF,DAT,BILD]=process.argv;if(!OEFF||!DAT){console.error('Aufruf: einstellen-wirklich.mjs <ordner-oeffentlich> <ordner d1..d3.json> [bilder]');process.exit(2)}
const O=path.resolve(OEFF)+'/',ART={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const v=await createServer({configFile:false,root:R,logLevel:'error',cacheDir:fs.mkdtempSync(path.join(os.tmpdir(),'l1-')),server:{port:5199,host:'127.0.0.1',hmr:false,watch:null},plugins:[react(),{name:'pf',configureServer(s){s.middlewares.use((q,a,n)=>{const u=q.url.split('?')[0];if(!u.startsWith('/planspiel-fassung/'))return n();const f=O+path.basename(u);if(!fs.existsSync(f)){a.statusCode=404;return a.end()}a.setHeader('content-type',ART[path.extname(f)]||'application/octet-stream');a.end(fs.readFileSync(f))})}}]});
await v.listen();const b=await chromium.launch();let gut=0;const rot=[];const ok=(w,x,m='')=>{if(x)gut++;else rot.push(w+' '+String(m).slice(0,300))};
const D=Object.fromEntries(['d1','d2','d3'].map(k=>[k,JSON.parse(fs.readFileSync(path.join(DAT,k+'.json')))]));if(!D.d3.profil)D.d3.profil={liste:Object.keys(D.d2.pr.l).map(c=>[c,(D.d2.f.find(f=>f.p.includes(c))||D.d2.f[0]).id])};
const F='frist.objektiv.ln_3t';const setz=(d,w)=>{const r=d.d3.einst.r.find(r=>r[0]===F);r[6]=w;r[7]=w+' Werktage';return d};setz(D,5);
for(const [w,h] of [[1440,900],[390,844]]){const N=w+': ',c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:w<700,hasTouch:w<700}),p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/404|favicon/.test(m.text()))err.push(m.text())});
 await p.goto('http://127.0.0.1:5199/src/modules/planspielFassung/regeln/__tests__/browser/regeln.html',{timeout:90000});await p.waitForFunction(()=>window.POST&&POST.some(m=>m.art==='bereit'),null,{timeout:90000});
 const send=async d=>{const g=new Date().toISOString();await p.evaluate(m=>schick(m),{art:'stand',quelle:'direkt',gelesen:g,...d});return g},gez=g=>p.waitForFunction(g=>POST.some(m=>m.art==='gezeigt'&&m.gelesen===g),g,{timeout:40000});
 await gez(await send(D));await p.waitForTimeout(600);
 const R0=async()=>{for(const f of p.frames().slice(2)){try{if(await f.evaluate(()=>window.FERTIG===1&&window.frameElement.className===''))return f}catch{}}throw Error('keine Seite')},js=async(f,a)=>(await R0()).evaluate(f,a);
 const bild=n=>BILD&&p.screenshot({path:path.join(BILD,`l1-${w}-${n}.png`)});
 await js(F=>{act('einstAlle:0');EINST.P.w[F]=3;act('eAuf:x')},F);await js(()=>act('eJa'));await p.waitForTimeout(400);
 let t=await js(()=>document.getElementById('fenster').innerText);ok(N+'Knopf da',t.includes('In der App übernehmen'),t);ok(N+'nichts geschrieben',(await p.evaluate(()=>WELT.rufe.length))===0);
 const fr=await R0();ok(N+'kein Grund gefragt, wo die App keinen hält',await fr.locator('#einGrund').count()===0);await bild('1-seite');const kb=await fr.locator('[data-do="einApp:alle"]').boundingBox();ok(N+'Knopf groß genug',kb.height>=40,JSON.stringify(kb));
 await fr.locator('[data-do="einApp:alle"]').click();await p.waitForSelector('[data-pfe] .e22-reglerliste',{timeout:15000});await p.waitForTimeout(700);await bild('2-app');
 t=await p.locator('[data-pfe]').innerText();ok(N+'alt und neu',/5/.test(t)&&/3/.test(t),t);console.log(N,t.replace(/\n+/g,' | '));ok(N+'noch nichts geschrieben',(await p.evaluate(()=>WELT.rufe.length))===0);ok(N+'Seite weiß: offen',(await js(()=>EINAPP.letzte.stand))==='offen');
 const quer=await p.evaluate(()=>{const d=document.querySelector('[data-pfe]');return [d.scrollWidth-d.clientWidth,document.documentElement.scrollWidth-innerWidth]});ok(N+'nichts läuft quer',quer.every(x=>x<=0),quer);
 await p.locator('[data-pfe] button',{hasText:/^Übernehmen/}).first().click();await p.waitForFunction(()=>WELT.rufe.length===1);await p.waitForTimeout(700);await bild('3-gespeichert');
 const r=await p.evaluate(()=>WELT.rufe[0]);ok(N+'richtige Funktion, Wert',r[0]==='frist'&&r[1].wert===3,JSON.stringify(r));console.log(N,JSON.stringify(r));ok(N+'Seite: ganz, Probe leer',await js(F=>EINAPP.letzte.stand==='ganz'&&!(F in EINST.P.w),F),await js(()=>JSON.stringify([EINAPP.letzte.stand,EINST.P.w])));
 ok(N+'Antwort',await p.locator('[data-pfe] button',{hasText:'Rückgängig'}).count()===1);
 // le direct rapporte la nouvelle valeur
 const D2=setz(structuredClone(D),3);await gez(await send(D2));await p.waitForTimeout(700);ok(N+'neuer Wert kommt direkt',await js(F=>EINST.rid(F)[6]===3,F));
 await p.locator('[data-pfe] button',{hasText:'Rückgängig'}).click();await p.waitForFunction(()=>WELT.rufe.length===2);await p.waitForTimeout(600);await bild('4-zurueck');ok(N+'alter Wert',await p.evaluate(()=>WELT.q.regler.fristen.find(f=>f.element==='ln_3t'&&f.portee==='firma').wert===5));
 console.log(N,(await p.evaluate(()=>POST.filter(m=>m.kanal).map(m=>m.art).join())),(await p.locator('[data-pfe]').innerText()).replace(/\n+/g,' | ').slice(0,300));
 await p.locator('[data-pfe] button',{hasText:'Schließen'}).last().click();await p.waitForTimeout(300);ok(N+'Blatt zu',await p.locator('[data-pfe]').count()===0);
 const ab=await js(()=>{const r=EINST.Z.r.find(r=>r[0]==='ablauf.D1.x')||EINST.Z.r.find(r=>r[1]==='ablauf'&&r[15]);EINST.P.w={[r[0]]:2};act('eJa');const n=!!document.getElementById('einGrund');EINST.P.w={};act('zu');return n});ok(N+'Grund beim Ablauf gefragt',ab);
 // Haus-Weg + schließen ohne Ja
 const haus=await js(()=>{act('modus:0');S.einst='projektmanager';const q=EIN(S.einst).l,i=q.findIndex(y=>y[14]&&!y[10].length&&y[0]==='Ziel: Schichten bestätigt');return [i,q.map(y=>y[0]).slice(0,5)]});
 const h2=await js(()=>{for(const h of ['einsatzleitung']){S.einst=h;const q=EIN(h).l,i=q.findIndex(y=>y[0]==='Ziel: Schichten bestätigt');if(i>=0){S.ein[h]={[i]:q[i][4]-2};act('einstJa');return EINAPP.ausHaus()}}});console.log(N,JSON.stringify(h2));ok(N+'Haus: Schlüssel gefunden',h2&&h2[0].id==='soll.glied.3',JSON.stringify(h2));
 await p.waitForTimeout(300);await bild('5-haus');await(await R0()).locator('[data-do="einApp:haus"]').click();await p.waitForSelector('[data-pfe]');await p.waitForTimeout(700);await p.keyboard.press('Escape');await p.waitForTimeout(400);
 ok(N+'zu ohne Ja: nichts',(await p.evaluate(()=>WELT.rufe.length))===2&&(await js(()=>EINAPP.letzte.stand))==='zu',await js(()=>EINAPP.letzte.stand));
 // rien de lu : la page reste debout
 const D3=structuredClone(D);Object.assign(D3.d3.einst,{auf:null,netz:null,uhr:null,selbst:null,key:null});await js(()=>{S.ein={};act('zu')});await p.waitForTimeout(1400);const g3=await send(D3);await p.waitForTimeout(800);await js(()=>{EINST.P.w={};EINST.P.ausf={};EINST.P.fest=[];S.auto=0;act('modus:0')}).catch(()=>{});await gez(g3).catch(()=>ok(N+'leer gezeigt',0));await p.waitForTimeout(500);
 const l=await js(()=>{const a=[];for(const i of [0,1,2,3,4,5,6,7]){act('einstAlle:'+i);a.push(document.getElementById('seite').innerText)}return a});ok(N+'nicht gelesen gesagt',/gerade nicht gelesen/.test(l[0])&&(l[7].match(/gerade nicht gelesen/g)||[]).length>=4,l[7].slice(0,400));ok(N+'kein undefined',!/undefined|NaN|null/.test(l.join()));
 ok(N+'keine Fehler',!err.length,err.join(' / '));await c.close()}
console.log(gut,'gut',rot.length,'rot');rot.forEach(x=>console.log('ROT',x));await b.close();await v.close();process.exit(rot.length?1:0);
