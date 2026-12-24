// Banc : monde INVENTÉ. Poser, reprendre, dupliquer, supprimer = le vrai code de l'app (magasin en mémoire) ; l'attendu est relu dans le magasin et la paie, l'obtenu vient du SQL dans PGlite.
import fs from "node:fs";
const S="/tmp/claude-0/s/596263428233/scratchpad",R=S+"/wt-zeit",i=(p)=>import(R+"/src/"+p);
const K={"zeitbefund:abrechnung_ohne_sid":"an","zeitbefund:ist_folgt_person":"an"};
const {PGlite}=await import(R+"/node_modules/@electric-sql/pglite/dist/index.js");
const ST=await i("lib/storage.js"),V=await i("lib/verlauf.js"),W=await i("lib/woche.js"),Z=(await i("modules/zeitbefund/repository.js")).zeitbefundRepository,D=await i("lib/duplikatNeuZuordnen.js"),DS=await i("lib/duplikationSchreiben.js"),I=await i("lib/schichtId.js"),C=await i("lib/baustelleCascade.js"),
 le=await i("modules/zeitbefund/leser.js"),Q=await i("modules/lohn/lohnMonatQuelle.js"),L=await i("lib/lohn.js");
(await i("lib/schalterKarte.js")).schalterLeserSetzen(()=>K);   // après les imports : l'un d'eux pose son propre lecteur
ST.setDemo(true);ST.setGlobalDemo(false);for(const k of Object.keys(ST.MEM))delete ST.MEM[k];V.setVerlaufAkteur({name:"Lohn Person",drole:"lohn"});
const g=(k,f)=>ST.sGet(k,f),warte=()=>new Promise(r=>setTimeout(r,15));
const N="Ada Bo Cem Dora Emil Fina Gero Hana Ivo Jule Kai".split(" ").map((n,k)=>({name:n+" Erfunden",maId:"m"+k}));
const kasten=(p,sid)=>{const b=W.emptyBlock();b.titles[0]="Bau "+(sid||"ohne");b.days[0]={...b.days[0],uhrzeit:"07:00-15:00",kunde:"K",status:"bestätigt",sid};b.pers=[{perDay:Array.from({length:7},(_,d)=>({funktion:d?"":"100 SI",gemeldet:d?"":p.name,abgerechnet:"",auto:"",maId:d?"":p.maId}))}];return b;};
const T=["02.11-08.11.26","09.11-15.11.26","16.11-22.11.26","23.11-29.11.26","30.11-06.12.26"],MO=["2026-11-02","2026-11-09","2026-11-16","2026-11-23","2026-11-30"];
const w={};const lege=(n,...b)=>{w[n]={tag:T[n],monday:MO[n]+"T11:00:00.000Z",blocks:b};};
lege(0,kasten(N[0],"sa"),kasten(N[1],"sb"));lege(1,kasten(N[2],"sc"),kasten(N[3],"sd"));lege(2,kasten(N[4],"se"),kasten(N[5],"sf"),kasten(N[0],"sx"));lege(3,kasten(N[6],"sg"));lege(4,kasten(N[7],"sh"),kasten(N[8],"si"),kasten(N[9],""),kasten(N[10],"sk"));
const sichern=(n)=>ST.sSet("plan:week:"+T[n],w[n]);for(const n in w)await sichern(n);
const buch=[];   // ce que la personne a fait, tenu à part
const setze=async(n,bi,p,sid,m)=>{await warte();const e=await Z.abrechnungSetzen({sid,tag:MO[n],person:N[p],ort:{weekTag:T[n],bi,d:0,pi:0},minuten:m,kategorie:"schicht_vor_ort_geaendert",text:"länger",funktion:"100 SI",akteur:"Lohn Person",rolle:"lohn",glocken:false,mindestGrund:"Regen"});const x={n,p,sid,id:e.id,zid:`s:${sid}|p:${N[p].name.toLowerCase()}`,t:Date.now()};buch.push(x);return x;};
const nimm=async(x)=>{await warte();await Z.abrechnungZuruecknehmen({id:x.zid,abrechnungId:x.id,akteur:"Lohn Person",rolle:"lohn",grund:"falsch"});x.zurueck=true;};
const kopie=async(n,bi)=>{const c=I.blockMitNeuenSids(structuredClone(w[n].blocks[bi]));for(const p of c.pers)for(const z of p.perDay){z.gemeldet="";z.maId="";}
 await D.duplikatNeuZuordnen({weekTag:T[n],wi:0,stelle:bi+1,sGet:ST.sGet,schreiben:DS.duplikationSchreiben});w[n]={...w[n],blocks:[...w[n].blocks.slice(0,bi+1),c,...w[n].blocks.slice(bi+1)]};await sichern(n);};
const loesche=async(n,bi)=>{await warte();const pl=C.baustellenLoeschplan([w[n]],{weekTag:T[n],bi,bis:[bi]});await C.baustelleSidecarsLoeschen(pl,{wer:"Bank",drole:"master",grund:"weg"});w[n]=pl.weeks[0];await sichern(n);geloescht.push([n,Date.now()]);await warte();},geloescht=[];
const verliere=async(x)=>{const m={...await g("state:zeitbefunde",{})};delete m[x.zid];await ST.sSet("state:zeitbefunde",m);};
const minuten=async(n)=>{const k=le.befundKarte({ist:{},zusatz:await g("state:zeitbefunde",{})});return Object.fromEntries(Q.lohnEinsaetzeAus({weeks:[w[n]]}).map(e=>[e.maId,L.istEinsatz(e,k.istFuer(e),e.date).e.net]));};
// semaine 0 : LE CAS DE L'ABNAHME. Bo décompté, le Kasten d'avant dupliqué, la copie supprimée
await setze(0,1,1,"sb",600);const v0=(await minuten(0)).m1;await kopie(0,0);await loesche(0,1);console.log("Bo payé avant / après duplication et suppression de la copie :",v0,"/",(await minuten(0)).m1);
const ra=await setze(0,0,0,"sa",500);await nimm(ra);                                   // repris : pas perdu
await setze(1,0,2,"sc",400);await setze(1,0,2,"sc",450);                              // remplacé, en place
await setze(1,1,3,"sd",600);await kopie(1,0);console.log("Dora après duplication seule :",(await minuten(1)).m3);   // déplacé (a1)
await loesche(2,2);                                                                     // suppression AVANT la pose : ne compte pas
await setze(2,0,4,"se",300);w[2].blocks[0].days[0].sid="se-neu";await sichern(2);       // la Schicht n'est plus au plan (a)
const f=await setze(2,1,5,"sf",300);await verliere(f);                                  // perdu sans suppression
await setze(3,0,6,"sg",300);                                                             // semaine absente du plan
const h=await setze(4,0,7,"sh",300);                                                     // le Verlauf ne le connaît pas
await setze(4,1,8,"si",300);const i2=await setze(4,1,8,"si",310);await nimm(i2);await verliere(i2);   // le premier vaut de nouveau, puis perdu
const s0=(w[4].blocks[2].days[0].sid="",W.unpackWeek(JSON.parse(JSON.stringify(W.packWeek(w[4])))).blocks[2].days[0].sid);await setze(4,2,9,s0,300);   // sid dérivé, en place
await setze(4,3,10,"sk",300);await loesche(4,3);                                         // part avec son propre Kasten
const zb=await g("state:zeitbefunde",{}),log=await V.verlaufListe();
// ATTENDU
const kommt=log.filter(e=>!(e.ref&&e.ref.abrechnungId===h.id)),gilt=Object.values(Object.fromEntries(buch.filter(x=>!x.zurueck&&x!==h).map(x=>[x.zid,x]))),alle=JSON.stringify(zb);
const cnt=(l,nb,gepr)=>[gepr,l.length,l.filter(x=>geloescht.some(([n,t])=>n===x.n&&t>x.t)).length,new Set(l.map(x=>x.p)).size,new Set(l.map(x=>MO[x.n].slice(0,7))).size,nb,""];
const sidDa=(s)=>Object.keys(w).filter(n=>n!=="3").flatMap(n=>w[n].blocks.map((b,bi)=>[n,bi,b.days[0].sid||(n==="4"&&bi===2?s0:"")])).find(x=>x[2]===s);
const da=Object.entries(zb).map(([zid,z])=>[z,buch.filter(x=>x.zid===zid&&!x.zurueck).pop()]).filter(x=>x[1]),A=da.filter(([z,x])=>x.n!==3&&!(sidDa(z.sid)&&+sidDa(z.sid)[1]===z.ort.bi)).map(x=>x[1]),B=gilt.filter(x=>!alle.includes(x.id));
const A1=A.filter(x=>sidDa(x.sid)),B1=B.filter(x=>sidDa(x.sid));
const soll=[cnt(A,1,da.length),cnt(A1,0,A.length),cnt(B,1,gilt.length),cnt(B1,0,B.length)];
// LA BASE : une partie du Verlauf en table, une partie seulement au KV, une dans les deux
const db=new PGlite();await db.exec(`create table app_state(key text primary key,value text);create table app_config(key text,value jsonb);create table event_log(id bigint generated always as identity,am timestamptz,aktion text,ref_text text,payload jsonb,quelle_key text);create table plan_wochen(id int,tag text,monday date,kopf jsonb,deleted_at timestamptz);create table plan_bloecke(id int,woche_id int,block_index int,kasten jsonb);create table schichten(id int,block_id int,wochentag int,roh jsonb);create table schicht_zeilen(schicht_id int,zeilen_index int,roh jsonb)`);
const inKv=[],text=(x)=>x==null?null:typeof x==="string"?x:JSON.stringify(x);
for(const[n,e]of kommt.entries()){if(n%3===0||n%3===1)inKv.push(e);if(n%3!==0)await db.query("insert into event_log(am,aktion,ref_text,payload,quelle_key) values($1,$2,$3,$4,'verlauf')",[e.ts,e.aktion,text(e.ref),JSON.stringify({id:e.id,details:e.details})]);}
await db.query("insert into app_state values('state:eventlog_tag_2026-12-24',$1),('state:zeitbefunde',$2)",[JSON.stringify(inKv),JSON.stringify(zb)]);
let nr=0;for(const n in w){if(n==="3")continue;const pk=JSON.parse(JSON.stringify(W.packWeek(w[n]))),wi=++nr;if(n==="4")pk.blocks[2].d[0][13]="";await db.query("insert into plan_wochen values($1,$2,$3,'{}',null)",[wi,T[n],MO[n]]);
 for(const[bi,b]of pk.blocks.entries()){const b1=++nr;await db.query("insert into plan_bloecke values($1,$2,$3,'{}')",[b1,wi,bi]);for(let d=0;d<7;d++){if(!b.d||!b.d[d])continue;const s=++nr;await db.query("insert into schichten values($1,$2,$3,$4)",[s,b1,d,JSON.stringify(b.d[d])]);for(const[pi,z]of(b.p||[]).entries())if(z&&z[d])await db.query("insert into schicht_zeilen values($1,$2,$3)",[s,pi,JSON.stringify(z[d])]);}}}
const sql=fs.readFileSync(S+"/a6-zahlen-verloren.sql","utf8"),lauf=async()=>(await db.exec(sql)).find(r=>r.rows.length).rows.map(r=>Object.values(r).slice(1).map((v,n)=>n<6&&v!=null?+v:v));
const ist=await lauf();let gut=true;["a ","a1","b ","b1"].forEach((k,n)=>{const ok=JSON.stringify(soll[n])===JSON.stringify(ist[n]);gut=gut&&ok;console.log(ok?"GLEICH":"ANDERS",k,"soll",JSON.stringify(soll[n]),"ist",JSON.stringify(ist[n]));});
await db.query("insert into event_log(am,aktion,payload) values(now()+interval '1 minute','baustelle_geloescht','{\"id\":\"alt1\",\"details\":{\"kaesten\":1}}')");console.log("suppression sans semaine :",JSON.stringify(await lauf()));
await db.exec(`insert into app_config values('read_from','{"verlauf:ganz":"aus"}')`);console.log("Verlauf éteint :",JSON.stringify((await lauf())[2]));await db.exec("delete from app_config");
await db.exec("delete from event_log;delete from app_state where key like 'state:eventlog%'");console.log("sans Verlauf :",JSON.stringify(await lauf()));
await db.exec("delete from app_state");console.log("sans zeitbefunde :",JSON.stringify(await lauf()));
await db.exec(`truncate plan_wochen,plan_bloecke,schichten,schicht_zeilen;insert into plan_wochen select w,to_char(date '2026-11-02'+7*(w-1),'DD.MM')||'-'||to_char(date '2026-11-08'+7*(w-1),'DD.MM.YY'),date '2026-11-02'+7*(w-1),'{}',null from generate_series(1,10) w;
insert into plan_bloecke select w*100+b,w,b,'{}' from generate_series(1,10) w,generate_series(0,29) b;insert into schichten select b.id*10+d,b.id,d,(case when d=0 then '["","","","","","","","","","","","","",""]' else '["","","","","","","","","","","","","","s'||b.id||'_'||d||'"]' end)::jsonb from plan_bloecke b,generate_series(0,6) d;
insert into schicht_zeilen select s.id,p,jsonb_build_array('','P '||p,'') from schichten s,generate_series(0,3) p;
insert into event_log(am,aktion,ref_text,payload) select now(),'zeitbefund_abgerechnet',jsonb_build_object('id','s:s'||s.id/10||'_'||s.wochentag||'|p:p '||p,'sid','s'||s.id/10||'_'||s.wochentag,'tag','2026-11-03','abrechnungId','a'||s.id||p)::text,jsonb_build_object('id','e'||s.id||p) from schichten s,generate_series(0,1) p;
insert into event_log(am,aktion,payload) select now(),'baustelle_geloescht',jsonb_build_object('id','l'||x,'details',jsonb_build_object('wochen',array['02.11-08.11.26'])) from generate_series(1,300) x;
insert into app_state select 'state:zeitbefunde',jsonb_object_agg('s:s'||s.id/10||'_'||s.wochentag||'|p:p 0',jsonb_build_object('sid','s'||s.id/10||'_'||s.wochentag,'tag','2026-11-03','person','{"name":"P 0"}'::jsonb,'ort',jsonb_build_object('weekTag',w.tag,'bi',b.block_index,'d',s.wochentag),'korrekturen',jsonb_build_array(jsonb_build_object('id','a'||s.id||'0','art','abrechnung'))))::text from schichten s join plan_bloecke b on b.id=s.block_id join plan_wochen w on w.id=b.woche_id`);
const t0=Date.now();console.log("taille :",JSON.stringify(await lauf()),Date.now()-t0,"ms");console.log(gut?"ALLES GLEICH":"ABWEICHUNG");process.exit(gut?0:1);
