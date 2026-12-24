import fs from "node:fs";const S="/tmp/claude-0/s/742886069821/scratchpad",[,,a,b]=process.argv;const c={};let A=0,B=0,M=0;const je={};
for(const f of fs.readdirSync(S).filter(f=>f.startsWith(`ng-${b}-`)&&f.endsWith(".json"))){const w=f.slice(4+b.length,-5);const nb=JSON.parse(fs.readFileSync(S+"/"+f)),na=JSON.parse(fs.readFileSync(`${S}/ng-${a}-${w}.json`)).filter(x=>!/^(assistent|lage|mein_zwilling)$/.test(x.v));
 const menu=x=>/^menue-ordnung/.test(x.anker);const na2=na.filter(x=>!menu(x)),nb2=nb.filter(x=>!menu(x));M+=nb.length-nb2.length;A+=na2.length;B+=nb2.length;je[w]=[na2.length,nb2.length];
 for(const x of nb2){const k=x.v+" | "+x.anker.slice(0,50)+" | "+x.t.slice(0,110)+"  <"+x.um.slice(0,110)+">";(c[k]=c[k]||[]).push(w);}}
console.log(JSON.stringify(je),"avant",A,"après",B,"ligne du menu",M);for(const[k,v]of Object.entries(c).sort((a,b)=>b[1].length-a[1].length).slice(0,70))console.log(v.length,k,"·",[...new Set(v)].join(","));
