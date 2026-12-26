// die Welt wurde gestern gebaut, der Browser steht heute (und, mit ZONE, geht er über Mitternacht)
const S="/PFAD", R=S+"/base22/scripts/"; const { bankStarten }=await import(R+"planspiel-abnahme-1222/bank.mjs"); const { prodRechtePosen }=await import(R+"c2-rollen16/prod-rechte.mjs"); const { gangAuf }=await import(R+"vor-der-pose/gang.mjs"); const { weltBoese }=await import(R+"vor-der-pose/welt-boese.mjs"); const { ortTief }=await import(R+"vor-der-pose/tief.mjs");
const [,,ecran="fahrgemeinschaft",drole="master"]=process.argv, D=Date, off=-Number(process.env.TAGE||1)*86400000; class N extends D{constructor(...a){ if(a.length===0) super(D.now()+off); else super(...a);} static now(){return D.now()+off;}}
globalThis.Date=N; const b=await bankStarten({karte:S+"/k-54.tsv",dist:S+"/bank/tmp/dist-59z",bauen:false,welt:async db=>`${await prodRechtePosen(db)} ; ${await weltBoese({leer:false})(db)}`}); globalThis.Date=D;
if(process.env.ZONE){ const os=b.sitzung; b.sitzung=(o)=>os({...o,zone:process.env.ZONE}); }
const g=await gangAuf(b,{drole,welt:"boese",breite:1440,streng:true},{sende:()=>{}}), p=g.p; g.oben=new Set(); p.on("console",m=>/TypeError|RangeError|ReferenceError|Grenze/.test(m.text())&&console.log("CONSOLE",m.text().slice(0,1500)));
const uhr=()=>p.evaluate(()=>new Date().toLocaleString("de")); await g.ankommen(); await g.gehe(ecran); console.log("arrivé",await uhr()); await g.messen(ecran);
for(let i=0;i<Number(process.env.MAL||1);i++){ await ortTief(g,ecran,()=>g.gehe(ecran)); console.log("tour",i,await uhr(),g.aus.schirme.length,"écrans, fautes",g.aus.fehler.length); if(g.aus.fehler.length) break; }
console.log(JSON.stringify(g.aus.fehler,null,1).slice(0,4000)); await g.s.bild(S+"/team/faden/gestern.jpg"); await b.zu(); process.exit(0);
