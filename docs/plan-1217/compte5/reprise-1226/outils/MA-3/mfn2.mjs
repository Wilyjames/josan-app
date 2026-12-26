import fs from "fs"; const {maFrageNeu,teamStundenFrage}=await import(process.cwd()+"/src/lib/assistent/maFrageNeu1226.js");
const S=new Map();const add=(s,k)=>{s=String(s||"").trim();if(s&&s.length<220&&!S.has(s))S.set(s,k)};
for(const z of fs.readFileSync("scripts/wily-trainiert-1225/saetze.tsv","utf8").split("\n")){const t=z.split("\t");add(t[t.length-1],t.slice(0,-1).join("/"))}
for(const f of fs.readdirSync("src/__tests__/ma3-1224").filter(f=>f.endsWith(".txt")))for(const z of fs.readFileSync("src/__tests__/ma3-1224/"+f,"utf8").split("\n"))for(const t of z.split(/[\t|]/))add(t,f);
for(const f of ["gefahr.txt","harmlos.txt"])for(const z of fs.readFileSync("scripts/wily-gefahr-1226/"+f,"utf8").split("\n"))add(z.split("\t").pop(),f);
let n=0;const je={};for(const [s,k] of S){n++;const r=maFrageNeu(s)||(teamStundenFrage(s)&&"team-ist");if(r){(je[r]??=[]).push(k+" | "+s)}}
console.log(n);for(const k in je){console.log("##",k,je[k].length);console.log(je[k].slice(0,+process.argv[2]||25).join("\n"))}
