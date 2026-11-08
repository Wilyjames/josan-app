import fs from "node:fs";
const [a,b]=process.argv.slice(2).map(f=>JSON.parse(fs.readFileSync(f,"utf8")));
const strip=(v)=>{ if(Array.isArray(v)) return v.map(strip); if(v&&typeof v==="object"){const o={};for(const k of Object.keys(v).sort()){ if(/^(zeile|line|l|ln|zeilen|lines|datum|stand|erzeugt|generiert|kopf|compile|ts)$/i.test(k)) continue; o[k]=strip(v[k]);} return o;}
  if(typeof v==="string") return v.replace(/:(\d+)(?=\D|$)/g,":#").replace(/\bl\.\s?\d+/g,"l.#").replace(/\bL\d+\b/g,"L#").replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g,"TS"); return v;};
const A=JSON.stringify(strip(a)),Bs=JSON.stringify(strip(b));
console.log(process.argv[2].split("/").pop(), A===Bs?"IDENTIQUE hors numéros":"DIFFÈRE", A.length, Bs.length);
if(A!==Bs){let i=0;while(A[i]===Bs[i])i++;console.log(" a:",A.slice(Math.max(0,i-150),i+150));console.log(" b:",Bs.slice(Math.max(0,i-150),i+150));}
