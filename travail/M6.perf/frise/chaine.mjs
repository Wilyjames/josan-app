// après chaque rafale chat_faden_bilanz : kv_zeilen_lesen jusqu'à 2 s de silence ZL ; groupes = départs à <=30 ms
import fs from "fs";
const L=fs.readFileSync(process.argv[2],"utf8").split("\n").filter(l=>/^\d/.test(l)).map(l=>{const[t,,p]=l.split(" | ");const s=t.split(" ")[0];const[h,m,x]=s.split(":");return{t:s,ms:(+h*3600+ +m*60+ +x)*1000,p}});
let last=-1e9;
for(let i=0;i<L.length;i++){if(!/chat_faden_bilanz/.test(L[i].p)||L[i].ms<last)continue;
 const zl=[];let prev=L[i].ms;for(const x of L.filter(x=>x.ms>L[i].ms)){if(!/rpc\/kv_zeilen_lesen/.test(x.p))continue;if(x.ms-prev>2000)break;zl.push(x);prev=x.ms}
 last=prev+1;if(zl.length<3)continue;const g=[];for(const z of zl){const G=g[g.length-1];if(G&&z.ms-G[G.length-1].ms<=30)G.push(z);else g.push([z])}
 console.log("bilanz",L[i].t,"ZL",zl.length,"en",Math.round(zl[zl.length-1].ms-zl[0].ms),"ms ; groupes",g.length,":",g.map(G=>G[0].t.slice(6)+"×"+G.length).join(" "))}
