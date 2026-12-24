// Banc : monde INVENTÉ ; attendu = rueckzahlungsFaelle / teilFaelle de l'app, sur leitstandAus ; obtenu = SQL dans PGlite.
import fs from "node:fs";
const S="/tmp/claude-0/s/596263428233/scratchpad",R=S+"/wt-zeit",i=(p)=>import(R+"/src/"+p);
const {PGlite}=await import(R+"/node_modules/@electric-sql/pglite/dist/index.js");
const W=await i("lib/woche.js"),K=await i("modules/kraftstoff/logic.js"),T=await i("modules/kraftstoff/teilRueckforderung1224.js"),F=await i("modules/kraftstoff/fuelreqRein.js");
const TAG="02.11-08.11.26",p=(name,id,ab)=>({funktion:"",gemeldet:name,abgerechnet:ab?ab[0]:"",auto:"",maId:id,...(ab?{abMaId:ab[1]}:{})}),leer=p("","");
const kasten=(status,zeilen)=>{const b=W.emptyBlock();b.titles[0]="X";b.days=b.days.map((x,d)=>({...x,uhrzeit:"07:00-15:00",kunde:"K",status:status[d]||""}));b.pers=zeilen.map(z=>({perDay:Array.from({length:7},(_,d)=>({...(z[d]||z.alle||leer)}))}));return b;};
const N=["Ada","Bo","Cem","Dora","Emil","Fina","Gero","Hana","Ivo","Jule","Kai","Lea","Max","Nele"].map((n,k)=>[n+" Erfunden","m"+k]),q=(k)=>p(...N[k]);
const blocks=[kasten({0:"Storniert"},[{alle:q(0)}]),kasten({2:"Ausfallschicht bezahlt"},[{alle:q(1)}]),kasten({},[{alle:q(2)}]),kasten({0:"Storniert",1:"Storniert",2:"Storniert"},[{alle:q(3)}]),
 kasten({1:"Storniert"},[{alle:q(4)}]),kasten({},[{alle:q(13)},{alle:q(5)}]),kasten({},[{0:q(6),1:leer,2:q(6)}]),kasten({0:"Storniert"},[{alle:q(7)}]),kasten({0:"Storniert"},[{alle:q(8)}]),
 kasten({0:"Storniert",1:"Storniert"},[{alle:q(9)}]),kasten({0:"Storniert"},[{alle:q(10)}]),kasten({},[{0:q(11),1:p(...N[11],N[13]),2:q(11)}]),kasten({},[{alle:q(12)}])];
const pack=JSON.parse(JSON.stringify(W.packWeek({tag:TAG,monday:"2026-11-02T11:00:00.000Z",blocks}))),weeks=[W.unpackWeek(JSON.parse(JSON.stringify(pack)))];
const sid=(bi,d,pi=0,t=TAG)=>`${t}_${bi}_${d}_${pi}`,tage=(bi,ds=[0,1,2])=>ds.map(d=>({schichtId:sid(bi,d),tagLabel:"T"+d,wege:1}));
const a=(k,bi,x={})=>({id:"a"+k,maId:N[k][1],name:N[k][0],status:"ausgezahlt",schichtId:sid(bi,0),betragVorschlag:60,betragFreigegeben:60,fahrten:tage(bi),...x});
const Sx={bewegungen:[],anfragen:[a(0,0),a(1,1),a(2,2),a(3,3),a(4,4,{fahrtenFreigegeben:[{schichtId:sid(4,0),wege:2},{schichtId:sid(4,1),wege:1}],betragFreigegeben:50}),
  a(5,5),a(6,6),a(7,7),a(8,8),a(9,9),a(10,10,{fahrten:undefined}),a(11,11),
  a(12,12,{fahrten:[...tage(12,[0,1]),{schichtId:sid(12,2,0,"09.11-15.11.26"),wege:1}]}),   // Woche fehlt
  {...a(12,0),id:"off",status:"eingereicht"},{...a(1,0),id:"b2",schichtId:sid(0,0),fahrten:tage(0)}],
 transaktionen:[{id:"t0",anfrageId:"a0"},{id:"t1",anfrageId:"a1"},{id:"t3",anfrageId:"a3"}],
 belege:[{id:"b0",transaktionId:"t0",status:"geprueft",verbuchtDifferenz:-5,geloescht:true},{id:"b1",transaktionId:"t1",status:"eingereicht",belegBetrag:45,betragGesendet:60},{id:"b3",transaktionId:"t3",status:"geprueft",verbuchtDifferenz:-10.5}],
 rueckzahlungen:[{anfrageId:"a7",status:"offen",betrag:60},{anfrageId:"a8",status:"ausnahme",teilFahrten:[sid(8,0)],teilGefordert:20},{anfrageId:"a9",status:"erledigt",betrag:20,teilFahrten:[sid(9,0)],teilGefordert:20},{anfrageId:"a0",status:"storniert",betrag:60}]};
const df={[TAG+"_"+N[2][0]]:{schichten:{"b2:t1:p0":{status:"nicht_durchgefuehrt"}}},[TAG+"_"+N[5][0].toLowerCase()]:{schichten:{"b5:t1:p1":{st:"nicht_durchgefuehrt"}}}};
const durch=({tag,bi,d,pi,name})=>{const wk=df[`${tag}_${name}`],r=wk&&wk.schichten&&wk.schichten[`b${bi}:t${d}:p${pi}`];return !!(r&&r.status==="nicht_durchgefuehrt");};   // = KraftstoffLeitstand.jsx
const soll=()=>{const lt=F.leitstandAus(Sx),arg={anfragen:lt.anfragen,weeks,rueckzahlungen:lt.rueckzahlungen,durchfuehrungNicht:durch},A=new Map(K.rueckzahlungsFaelle(arg).map(f=>[f.anfrage.id,f.betrag])),E=new Map(T.teilFaelle(arg).map(f=>[f.anfrage.id,f.betrag]));
 const g=lt.anfragen.filter(x=>K.istGenehmigt(x.status)),P=(f)=>new Set(g.filter(f).map(x=>x.maId)),v=(m,x)=>m.get(x.id)||0,viele=(x)=>K.fahrtenFreigegebenDer(x).length>1;
 const fern=P(x=>x.fahrten&&x.fahrten.some(f=>!weeks.some(w=>f.schichtId.startsWith(w.tag)))),gefallen=T.teilFaelle({...arg,anfragen:lt.anfragen.map(x=>({...x,beleg:null})),rueckzahlungen:[]}).filter(f=>f.teil).map(f=>f.anfrage.maId);
 console.log("par demande (sans/avec) :",g.map(x=>`${x.id} ${v(A,x)}/${v(E,x)}`).join(" · "));
 return[T.TEIL_RUECKFORDERUNG_SCHALTER,P(viele).size,P(x=>v(A,x)!==v(E,x)).size,P(x=>v(E,x)>v(A,x)).size,P(x=>v(E,x)<v(A,x)).size,[...P(viele)].filter(m=>!gefallen.includes(m)&&!fern.has(m)).length,fern.size,""];};
const db=new PGlite();await db.exec(`create table app_state(key text primary key,value text);create table plan_wochen(id int,tag text,monday date,kopf jsonb,deleted_at timestamptz);create table plan_bloecke(id int,woche_id int,block_index int,kasten jsonb);create table schichten(id int,block_id int,wochentag int,roh jsonb);create table schicht_zeilen(id serial,schicht_id int,zeilen_index int,roh jsonb);`);
for(const[k,v]of[["state:fuelreq",Sx],["state:durchfuehrung",df]])await db.query("insert into app_state values($1,$2)",[k,JSON.stringify(v)]);
let nr=1;await db.query("insert into plan_wochen values(1,$1,'2026-11-02','{}',null)",[TAG]);
for(const[bi,b]of pack.blocks.entries()){const b1=++nr;await db.query("insert into plan_bloecke values($1,1,$2,$3)",[b1,bi,JSON.stringify({t:b.t})]);for(let d=0;d<7;d++){if(!b.d||!b.d[d])continue;const s=++nr;await db.query("insert into schichten values($1,$2,$3,$4)",[s,b1,d,JSON.stringify(b.d[d])]);for(const[pi,z]of(b.p||[]).entries())if(z&&z[d])await db.query("insert into schicht_zeilen(schicht_id,zeilen_index,roh) values($1,$2,$3)",[s,pi,JSON.stringify(z[d])]);}}
const sql=fs.readFileSync(S+"/a6-zahlen-tank.sql","utf8"),zeile=async()=>{const r=(await db.exec(sql)).find(r=>r.rows.length).rows;if(r.length!==1)throw new Error("eine Zeile");return Object.values(r[0]).map((v,n)=>n&&n<7&&v!=null?+v:v);};
const s=soll(),h=await zeile(),gut=JSON.stringify(s)===JSON.stringify(h);console.log(gut?"GLEICH":"ANDERS","\n soll",JSON.stringify(s),"\n ist ",JSON.stringify(h));
if(!gut){const q=sql.replace(/\), person as \([\s\S]*$/,") select id, aus, ein, n, weg_n, unklar from urteil order by nr; rollback;");console.log((await db.exec(q)).find(r=>r.rows.length).rows.map(r=>Object.values(r).join(" ")).join("\n"));}
await db.query("delete from app_state where key='state:durchfuehrung'");console.log("sans state:durchfuehrung :",JSON.stringify(await zeile()));
await db.query("delete from app_state");console.log("sans state:fuelreq :",JSON.stringify(await zeile()));process.exit(gut?0:1);
