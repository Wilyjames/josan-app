const fs=require("fs"),path=require("path");
const root=process.argv[2];const cache={};
function deps(f){if(cache[f])return cache[f];let t;try{t=fs.readFileSync(f,"utf8")}catch{return cache[f]=[]}
const out=[];const re=/(?:^|[;\s])(?:import|export)\s+(?:[^"';]*?\sfrom\s+)?["']([^"']+)["']/g;let m;
while((m=re.exec(t))){const s=m[1];if(!s.startsWith("."))continue;let p=path.resolve(path.dirname(f),s);
for(const c of [p,p+".js",p+".jsx",p+"/index.js"]){if(fs.existsSync(c)&&fs.statSync(c).isFile()){out.push(c);break}}}
return cache[f]=out}
function reach(a){const seen=new Set([a]);const st=[a];const par={};while(st.length){const x=st.pop();for(const y of deps(x)){if(!seen.has(y)){seen.add(y);par[y]=x;st.push(y)}}}return {seen,par}}
const [from,...tos]=process.argv.slice(3).map(x=>path.resolve(root,x));
const {seen,par}=reach(from);
for(const to of tos){if(seen.has(to)){let ch=[to],x=to;while(par[x]){x=par[x];ch.unshift(x)}console.log("REACH",path.relative(root,from),"->",path.relative(root,to),":",ch.map(c=>path.relative(root,c)).join(" > "))}else console.log("no",path.relative(root,from),"->",path.relative(root,to))}
