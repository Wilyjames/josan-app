import fs from "node:fs"; process.chdir("/home/user/zugk");
const m=await import('/home/user/zugk/scripts/ablaeufe-1216/rassembler.mjs'); const a=JSON.parse(fs.readFileSync(m.ZIEL_JSON)), b=JSON.parse(JSON.stringify(m.rassembler().kat));
let n=0; (function d(x,y,p){ if(n>25)return; if(x&&y&&typeof x=="object"&&typeof y=="object"){ for(const k of new Set([...Object.keys(x),...Object.keys(y)])) d(x[k],y[k],p+"."+k);} else if(x!==y){n++;console.log(p,JSON.stringify(x)?.slice(0,160),"→",JSON.stringify(y)?.slice(0,160));}})(a,b,"");
