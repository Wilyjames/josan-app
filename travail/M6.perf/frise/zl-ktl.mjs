// écart au démarrage : 1er kv_zeilen_lesen → 1er kv_tabellen_lesen* après chaque app:demoglobal
import fs from "fs";
const L=fs.readFileSync(process.argv[2],"utf8").split("\n").filter(l=>/^\d/.test(l)).map(l=>{const[t,,p]=l.split(" | ");const s=t.split(" ")[0];const[h,m,x]=s.split(":");return{t:s,ms:(+h*3600+ +m*60+ +x)*1000,p}});
for(let i=0;i<L.length;i++){if(!/app:demoglobal/.test(L[i].p))continue;const w=L.filter(x=>x.ms>=L[i].ms&&x.ms<L[i].ms+4000);
const zl=w.find(x=>/rpc\/kv_zeilen_lesen/.test(x.p)),kt=w.find(x=>/rpc\/kv_tabellen_lesen/.test(x.p));
console.log(L[i].t,"ZL",zl?.t,"KTL",kt?.t,"écart",zl&&kt?Math.round(kt.ms-zl.ms)+" ms":"-")}
