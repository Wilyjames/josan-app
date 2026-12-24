// Banc : petit monde INVENTÉ ; l'attendu vient du code de l'app (lohnVoll, befundKarte, absenzenFuer), l'obtenu du SQL dans PGlite.
import fs from "node:fs";
const S="/tmp/claude-0/s/596263428233/scratchpad",R=S+"/lot1",i=(p)=>import(R+"/src/"+p);
const K={};for(const k of ["zeitbefund:abrechnung_ohne_sid","zeitbefund:ist_folgt_person","lohn:ohne_pause_schicht","zeit:lohn_pause_deklariert_1122","lohn:entscheide_1111_uhrzeit","lohn:netminutes_24h_null","hotfix:uhrzeit_lesen_1215"])K[k]="an";
const {PGlite}=await import(R+"/node_modules/@electric-sql/pglite/dist/index.js");
const sk=await i("lib/schalterKarte.js"),W=await i("lib/woche.js"),L=await i("lib/lohn.js"),le=await i("modules/zeitbefund/leser.js"),Q=await i("modules/lohn/lohnMonatQuelle.js"),M=await i("modules/bestaetigung/abwesendNachMaId1224.js"),En=await i("lib/lohnEntscheide1111.js").catch(()=>({}));
sk.schalterLeserSetzen(()=>K);L.lohnSchalterLeserSetzen((k)=>K[k]==="an");if(En.lohnEntscheidLeserSetzen)En.lohnEntscheidLeserSetzen((k)=>K[k]==="an");
const f=(id,name,aktiv=true)=>({id,name,aktiv}),sd=L.normSd({mitarbeiter:[f("a","Ada Erfunden"),f("b","Bo Erfunden"),f("c","Cem Erfunden"),f("h1","Ali Erfunden"),f("h2","Ali Erfunden"),f("u","Uta Neu"),f("d","Dora Erfunden")]});
const kasten=(titel,sid,tage)=>{const b=W.emptyBlock();b.titles[0]=titel;b.days=b.days.map((x,d)=>({...x,sid:tage[d]?(sid===""?"":sid+d):"",...(tage[d]?{uhrzeit:tage[d].u,kunde:"K",status:tage[d].s||""}:{})}));
 const n=Math.max(...Object.values(tage).map(t=>t.p.length));b.pers=Array.from({length:n},(_,pi)=>({perDay:Array.from({length:7},(_,d)=>{const p=tage[d]&&tage[d].p[pi];return{funktion:p?"100 SI":"",gemeldet:p?p[0]:"",abgerechnet:"",auto:"",maId:p?p[1]:""};})}));return b;};
const A=["Ada Erfunden","a"],B=["Bo Erfunden","b"],C=["Cem Erfunden","c"],H1=["Ali Erfunden","h1"],H2=["Ali Erfunden","h2"],U=["Uta Alt","u"],Dd=["Dora Erfunden","d"];
const T1="02.11-08.11.26",T2="07.12-13.12.26",T3="28.12-03.01.27",N="07:00-15:00";
const roh=[{tag:T1,monday:"2026-11-02T11:00:00.000Z",blocks:[kasten("X","n",{0:{u:N,p:[A]},1:{u:"06:00-18:00 P0",p:[B]},2:{u:"früh bis spät",p:[C]}})]},
 {tag:T2,monday:"2026-12-07T11:00:00.000Z",blocks:[kasten("X","x",{0:{u:N,p:[A,H1,H2]},1:{u:N,p:[C]},2:{u:N,s:"storniert",p:[C]}}),kasten("Kopie","k",{0:{u:N,p:[Dd]}}),kasten("Y","y",{0:{u:N,p:[B]},1:{u:N,p:[Dd]},3:{u:N,p:[Dd]}}),kasten("Z","",{4:{u:N,p:[C]}})]},
 {tag:T3,monday:"2026-12-28T11:00:00.000Z",blocks:[kasten("X","z",{1:{u:N,p:[H1,H2,U]},2:{u:"20:00-06:00",p:[H2,A]}})]}];
const pack=roh.map(w=>JSON.parse(JSON.stringify(W.packWeek(w)))),weeks=pack.map(w=>W.unpackWeek(JSON.parse(JSON.stringify(w))));
pack[1].blocks[3].d[4][13]="";   // une case SANS sid au magasin : l'app en dérive un
weeks[1]=W.unpackWeek(JSON.parse(JSON.stringify(pack[1])));
const abr=(m,x={})=>[{id:"i",art:"abrechnung",minuten:m,...x}],Z={},lege=(tag,iso,bi,d,p,k,sid=weeks.find(w=>w.tag===tag).blocks[bi].days[d].sid,obi=bi)=>{Z[`s:${sid}|p:${p[0].toLowerCase()}`]={sid,tag:iso,person:{name:p[0],maId:p[1]},ort:{weekTag:tag,bi:obi,d,pi:0},quellen:{},korrekturen:k};};
const abwesend=(iso,p)=>{Z[`t:${iso}|p:${p[0].toLowerCase()}`]={sid:null,tag:iso,person:{name:p[0]},ort:null,quellen:{},korrekturen:[]};};
lege(T1,"2026-11-02",0,0,A,abr(600));abwesend("2026-11-02",A);            // clé 1 : +
lege(T1,"2026-11-03",0,1,B,abr(480));abwesend("2026-11-03",B);            // clé 1 : - (P0 : 720 constaté)
lege(T1,"2026-11-04",0,2,C,abr(300));abwesend("2026-11-04",C);            // heure illisible -> pas jugeable
lege(T2,"2026-12-07",2,0,B,abr(600),undefined,1);                         // clé 2 : décalé par une copie, +
lege(T2,"2026-12-08",2,1,Dd,abr(300),undefined,1);                        // clé 2 : Ist ok 07-17 pause 60 -> 540, -240
lege(T2,"2026-12-10",2,3,Dd,[...abr(500),{id:"j",art:"abrechnung",minuten:900,zurueckgenommen:{am:"x"}}],undefined,1);   // reprise ; Durchführung en attente -> base 0
lege(T2,"2026-12-11",3,4,C,abr(200),undefined,2);                         // sid dérivé
lege(T2,"2026-12-09",0,2,C,abr(600),undefined,3);                         // storniert : rien
lege(T2,"2026-12-07",0,0,H1,abr(600,{maId:"h1"}));                        // clé 3 : le 2e homonyme
const ok=(p,v,b,x)=>({von:v,bis:b,st:"ok",maId:p[1],...x}),ist={[T2+"_2_1_0"]:ok(Dd,"07:00","17:00",{pause:60}),[T2+"_0_1_0"]:ok(A,"05:00","20:00")};
const df={},gut=(tag,p,bi,d,pi,st="durchgefuehrt")=>{const k=tag+"_"+p[0].toLowerCase();(df[k]=df[k]||{schichten:{}}).schichten[`b${bi}:t${d}:p${pi}`]={st};};
gut(T1,A,0,0,0);gut(T1,B,0,1,0);gut(T1,C,0,2,0);gut(T2,A,0,0,0);gut(T2,H1,0,0,1);gut(T2,H1,0,0,2);gut(T2,C,0,1,0);gut(T2,B,2,0,0);gut(T2,Dd,2,1,0);gut(T2,C,3,4,0);gut(T2,Dd,1,0,0);
const an=[{id:"1",typ:"urlaub",status:"genehmigt",name:"Ali Erfunden",maId:"h1",von:"2026-12-29",bis:"2026-12-30"},{id:"2",typ:"krank",status:"genehmigt",name:"Uta Uralt",maId:"u",von:"2026-12-29",bis:"2026-12-29"},{id:"3",typ:"urlaub",status:"offen",name:"Ada Erfunden",maId:"a",von:"2026-12-30",bis:"2026-12-30"}];
const conf2={};for(const[p,d,pi]of[[H1,1,0],[H2,1,1],[U,1,2],[H2,2,0],[A,2,1]]){const k=T3+"_"+p[1];(conf2[k]=conf2[k]||{name:p[0],maId:p[1],schichten:{}}).schichten[`b0:t${d}:p${pi}`]={st:"bestaetigt"};}
W.setDurchfuehrung(df);
const min=()=>{const k=le.befundKarte({ist,zusatz:Z,durchfuehrung:df,anwesen:{},antraege:[]});const o=new Map();
 for(const e of Q.lohnEinsaetzeAus({weeks:weeks.map(w=>({...w}))})){const iso=`${e.date.getFullYear()}-${String(e.date.getMonth()+1).padStart(2,"0")}`;if(iso!=="2026-11"&&iso!=="2026-12")continue;o.set(e.id,{p:e.maId,m:iso,n:L.lohnVoll(sd,e,e.date,k.istFuer(e)).net||0,e});}return o;};
const fasse=(d,tage,bald,nb)=>{const g={};for(const x of d)g[x.p+x.m]=[x.p,((g[x.p+x.m]||[0,0])[1])+x.d];const v=Object.values(g).filter(x=>x[1]);return[tage,new Set(v.map(x=>x[0])).size,new Set(v.filter(x=>x[1]>0).map(x=>x[0])).size,new Set(v.filter(x=>x[1]<0).map(x=>x[0])).size,Math.round(Math.max(0,...v.map(x=>Math.abs(x[1])))/60*100)/100,bald,nb];};
const unklar=T1+"_0_2_0",soll=[],aus=min();
for(const[key,bald]of[["zeitbefund:abrechnung_trotz_abwesenheit_1224",null],["zeitbefund:abrechnung_folgt_schicht_1224",null],["zeitbefund:abrechnung_homonym_1224",2]]){K[key]="an";const ein=min();delete K[key];
 const nb=ein.get(unklar).n!==aus.get(unklar).n?1:0;soll.push([key,...fasse([...ein].filter(([id])=>id!==unklar).map(([id,x])=>({p:x.p,m:x.m,d:x.n-aus.get(id).n})),ein.size,bald,nb)]);}
{const key=M.NACH_MAID_SCHALTER,d=[],kommend=[...aus.values()].filter(x=>x.e.weekTag===T3);const abs=W.buildAbsences(an);
 const weg=(x)=>{const iso=`2026-12-${28+x.e.tag}`,a=M.absenzenFuer({antraege:an,abs,sd,name:x.e.name,id:x.p,iso}),t=new Date(iso+"T12:00:00"),m=sd.mitarbeiter.find(y=>y.id===x.p);return !!(W.isAbsent(a,x.e.name,t)||(m.name!==x.e.name&&W.isAbsent(a,m.name,t)));};
 for(const x of kommend){const v=weg(x);K[key]="an";const n=weg(x);delete K[key];d.push({p:x.p,m:x.m,d:v===n?0:v?x.n:-x.n});}soll.push([key,...fasse(d,kommend.length,2,0)]);}
const db=new PGlite();await db.exec(`create table app_state(key text primary key,value text);create table plan_wochen(id int,tag text,monday date,kopf jsonb,deleted_at timestamptz);create table plan_bloecke(id int,woche_id int,block_index int,kasten jsonb);create table schichten(id int,block_id int,wochentag int,roh jsonb);create table schicht_zeilen(id serial,schicht_id int,zeilen_index int,roh jsonb);`);
let nr=0;for(const[k,v]of Object.entries({"app:stammdaten":{mitarbeiter:sd.mitarbeiter},"state:zeitbefunde":Z,"state:ist":ist,"state:durchfuehrung":df,"state:monatsabschluss":{"2026-10":{status:"geschlossen"}},"state:antraege":an,"state:conf2":conf2,"state:conf":{}}))await db.query("insert into app_state values($1,$2)",[k,JSON.stringify(v)]);
for(const w of pack){const wi=++nr;await db.query("insert into plan_wochen values($1,$2,$3,$4,null)",[wi,w.tag,w===pack[1]?null:w.monday.slice(0,10),JSON.stringify({monday:w.monday})]);for(const[bi,b]of w.blocks.entries()){const b1=++nr;await db.query("insert into plan_bloecke values($1,$2,$3,$4)",[b1,wi,bi,JSON.stringify({t:b.t})]);
 for(let d=0;d<7;d++){if(!b.d||!b.d[d])continue;const s=++nr;await db.query("insert into schichten values($1,$2,$3,$4)",[s,b1,d,JSON.stringify(b.d[d])]);for(const[pi,z]of(b.p||[]).entries())if(z&&z[d])await db.query("insert into schicht_zeilen(schicht_id,zeilen_index,roh) values($1,$2,$3)",[s,pi,JSON.stringify(z[d])]);}}}
const sql=fs.readFileSync(S+"/a6-zahlen-zeit.sql","utf8"),lauf=async()=>(await db.exec(sql)).find(r=>r.rows.length).rows.map(r=>Object.values(r).map((v,n)=>n&&v!=null?+v:v));
const hat=await lauf();let gut4=true;for(let n=0;n<4;n++){const g=JSON.stringify(soll[n])===JSON.stringify(hat[n]);gut4=gut4&&g;console.log(g?"GLEICH ":"ANDERS ","soll",JSON.stringify(soll[n]),"\n        ist ",JSON.stringify(hat[n]));}
await db.query("update app_state set value=$1 where key='state:monatsabschluss'",[JSON.stringify({"2026-11":{status:"geschlossen"}})]);console.log("novembre clos :",JSON.stringify(await lauf()));
await db.query("delete from app_state where key='state:zeitbefunde'");console.log("magasin absent :",JSON.stringify(await lauf()));
// taille : 9 semaines, 20 Kästen, 5 jours, 4 personnes, autant de décomptes et de confirmations
await db.exec(`truncate app_state,plan_wochen,plan_bloecke,schichten,schicht_zeilen;
insert into plan_wochen select w,'W'||w,date '2026-11-02'+7*(w-1),'{}',null from generate_series(1,9) w;insert into plan_bloecke select w*100+b,w,b,'{"t":["X"]}' from generate_series(1,9) w,generate_series(0,19) b;
insert into schichten select b.id*10+d,b.id,d,('["07:00-15:00","K","","","","","","","","","","","","s'||b.id||'_'||d||'"]')::jsonb from plan_bloecke b,generate_series(0,4) d;
insert into schicht_zeilen(schicht_id,zeilen_index,roh) select s.id,p,jsonb_build_array('100 SI','P '||b.block_index*4+p,'','','m'||b.block_index*4+p,'') from schichten s join plan_bloecke b on b.id=s.block_id,generate_series(0,3) p;
insert into app_state select 'app:stammdaten',jsonb_build_object('mitarbeiter',jsonb_agg(jsonb_build_object('id','m'||g,'name','P '||g)))::text from generate_series(0,79) g;
insert into app_state values('state:monatsabschluss','{}'),('state:antraege','[{"typ":"urlaub","status":"genehmigt","name":"P 1","maId":"m2","von":"2026-12-28","bis":"2026-12-31"}]'),('state:conf','{}'),('state:durchfuehrung','{}'),('state:ist','{}');
insert into app_state select 'state:zeitbefunde',jsonb_object_agg('s:s'||b.id||'_'||s.wochentag||'|p:'||lower(z.roh->>1),jsonb_build_object('sid','s'||b.id||'_'||s.wochentag,'tag',w.monday+s.wochentag,'person',jsonb_build_object('name',z.roh->>1),'ort',jsonb_build_object('weekTag',w.tag,'bi',b.block_index,'d',s.wochentag,'pi',z.zeilen_index),'korrekturen','[{"art":"abrechnung","minuten":500}]'::jsonb))::text from schicht_zeilen z join schichten s on s.id=z.schicht_id join plan_bloecke b on b.id=s.block_id join plan_wochen w on w.id=b.woche_id;
insert into app_state select 'state:conf2',jsonb_object_agg('W'||w||'_m'||g,jsonb_build_object('name','P '||g,'maId','m'||g,'schichten',(select jsonb_object_agg('b'||g/4||':t'||d||':p'||g%4,'{"st":"bestaetigt"}'::jsonb) from generate_series(0,4) d)))::text from generate_series(1,9) w,generate_series(0,79) g;`);
const t0=Date.now();console.log("taille :",JSON.stringify(await lauf()),Date.now()-t0,"ms");console.log(gut4?"ALLES GLEICH":"ABWEICHUNG");process.exit(gut4?0:1);
