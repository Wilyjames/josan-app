import fs from "node:fs";const S=process.env.S,W=S+"/prod";const {bankStarten,KONTEN}=await import(W+"/scripts/planspiel-abnahme-1222/bank.mjs");
const b=await bankStarten({karte:S+"/heute.tsv",dist:S+"/d-w5"});const R={};
const ORTE={buero:["/lage","/plan","/mein_zwilling","/tagesberichte_team","/unbest","/ln","/stamm","/dokumente","/fuel","/antr"],ma:[]};
for(const drole of (process.env.R||"chefin,einsatzleiter,lohn,mitarbeiter").split(",")){const s=await b.sitzung({drole,breite:drole==="mitarbeiter"?390:1440,planspiel:false}),L=R[drole]=[];
 const n0=(await s.page.evaluate(()=>0),0);s.page.on("request",r=>{const u=r.url();if(/supabase\.co\/(rest|functions)\/v1\//.test(u)){const h=r.headers();L.push([r.method(),u,r.postData()||"",{accept:h.accept,prefer:h.prefer,range:h.range,"content-type":h["content-type"],"x-client-info":h["x-client-info"],"content-profile":h["content-profile"]}])}});
 s.ctx.on("request",r=>{});await s.page.reload();await s.page.waitForTimeout(9000);await s.ruhig(12000,1200);
 if(drole!=="mitarbeiter")for(const o of ORTE.buero){await s.geh(o);await s.page.waitForTimeout(2500);await s.ruhig(8000,800)}
 console.log(drole,L.length);await s.zu()}
fs.writeFileSync(S+"/pg/rufe.json",JSON.stringify(R));await b.zu();process.exit(0);
