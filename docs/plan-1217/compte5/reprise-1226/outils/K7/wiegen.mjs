import fs from "fs"; import zlib from "zlib"; import path from "path";
const d=process.argv[2]+"/assets/", js=fs.readdirSync(d).filter(f=>f.endsWith(".js")), T=Object.fromEntries(js.map(f=>[f,fs.readFileSync(d+f,"utf8")]));
const gz=f=>zlib.gzipSync(T[f]).length, st=f=>[...T[f].matchAll(/(?:from|import)\s*"\.\/([^"]+\.js)"/g)].map(m=>m[1]).filter(x=>T[x]);
const hulle=(s)=>{const g=new Set(s);for(const f of g)for(const x of st(f))g.add(x);return [...g]}, sum=l=>[l.length,l.reduce((a,f)=>a+Buffer.byteLength(T[f]),0),l.reduce((a,f)=>a+gz(f),0)];
console.log("gesamt",...sum(js));
const html=fs.readFileSync(process.argv[2]+"/index.html","utf8"),start=js.filter(f=>html.includes(f)); console.log("start",...sum(hulle(start)));
const w=js.filter(f=>T[f].includes("Eine Liste der Kontrollen führt die App nicht")||T[f].includes("gehört nicht zu deinem Bereich")); for(const f of w)console.log("wily",f.replace(/-[\w-]{8}\.js$/,""),Buffer.byteLength(T[f]),gz(f));
const h=hulle(w);console.log("wily+huelle",...sum(h)); fs.writeFileSync(process.argv[3],h.map(f=>f.replace(/-[\w-]{8}\.js$/,"")+" "+Buffer.byteLength(T[f])).sort().join("\n"));
