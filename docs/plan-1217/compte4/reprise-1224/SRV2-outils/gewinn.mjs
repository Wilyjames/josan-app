// avant / après de chaque migration, même base, même compte, alterné : node gewinn.mjs <db>
import fs from "node:fs";
const S="/tmp/claude-0/s/175307148271/scratchpad/",pg=(await import(S+"pgtool/node_modules/pg/lib/index.js")).default,M=S+"oeff0/supabase/";
const c=new pg.Client({host:"127.0.0.1",port:5499,user:"postgres",database:process.argv[2]});c.on("notice",(n)=>{if(n.severity==="WARNING")console.log("WARNUNG",n.message)});await c.connect();
const v=await import(S+"prod/src/modules/planspielFassung/direkt/arbeiter/vorrat.gen.js");const {p_tabellen:T,p_schluessel:K}=Object.values(v).flat(2).filter(x=>typeof x==="string"&&x.startsWith('{"p_tabellen"')).map(JSON.parse)[0];
console.log("dans la liste de l'app :",T.length,"tables, dont _kv_ :",T.filter(t=>/_kv_|^app_state/.test(t)).join(",")||"aucune");
const N={1100:"20261224001100_lese_sicht_eine_zeile_1224",1200:"20261224001200_lese_sicht_ohne_werte_1224",1400:"20261224001400_tagesbericht_team_recht_je_person_1224",1500:"20261224001500_planspiel_zeit_tank_eine_frage_1224",1600:"20261224001600_stufe5_nur_verankerte_1224"};
const spiel=(n,weg)=>c.query(fs.readFileSync(M+(weg?`rollback/${N[n]}_inverse.sql`:`migrations/${N[n]}.sql`),"utf8"));
const F={sicht:["select public.planspiel_lese_sicht_1223($1,$2) r",[T,K]],team:["select public.tagesbericht_team(current_date-13,current_date+14) r",[]],zeit:["select public.planspiel_zeit_lesen_1223((current_date+30)::text::date) r",[]],stufe5:["select public.zwilling_stufe5_lesen() r",[]]};
const ids={};for(const d of ["chefin","einsatzleiter"])ids[d]=(await c.query("select id from profiles where coalesce(drole::text,role::text)=$1 limit 1",[d])).rows[0].id;
const mess=async(f,d)=>{await c.query("begin");await c.query("select set_config('role','authenticated',true),set_config('request.jwt.claims',$1,true),set_config('request.method','POST',true)",[JSON.stringify({sub:ids[d],role:"authenticated"})]);let z,r;try{const a=performance.now();r=(await c.query(...F[f])).rows[0].r;z=performance.now()-a;r=JSON.stringify(r)}catch(e){r=e.code+" "+e.message;z=NaN}await c.query("rollback");return [z,r]};
const med=(l)=>l.sort((a,b)=>a-b)[l.length>>1];
const paar=async(name,f,vor,nach)=>{for(const d of ["chefin","einsatzleiter"]){const A=[],B=[];let gleich=true;for(let i=0;i<8;i++){await vor();await mess(f,d);const a=await mess(f,d);await nach();await mess(f,d);const b=await mess(f,d);if(i){A.push(a[0]);B.push(b[0])}gleich=gleich&&a[1]===b[1];if(!i&&/^\d{5}/.test(a[1]))console.log("  ",a[1].slice(0,80))}console.log(name,d,"avant",med(A).toFixed(0),"après",med(B).toFixed(0),"ms | même réponse",gleich)}};
await paar("1100","sicht",async()=>{await spiel(1200,1);await spiel(1100,1)},()=>spiel(1100));
await paar("1200","sicht",()=>spiel(1200,1),()=>spiel(1200));
await paar("1400","team",()=>spiel(1400,1),()=>spiel(1400));
await paar("1500","zeit",()=>spiel(1500,1),()=>spiel(1500));
await paar("1600","stufe5",()=>spiel(1600,1),()=>spiel(1600));
await c.end();
