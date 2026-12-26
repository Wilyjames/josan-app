import fs from "node:fs";const P=JSON.parse(fs.readFileSync(process.argv[2]||"warm.cpuprofile"));const N=new Map(P.nodes.map(n=>[n.id,n]));for(const n of P.nodes)for(const c of n.children||[])N.get(c).p=n;
// trouver les blocs continus sans (idle)
let t=P.startTime;const S=P.samples.map((id,i)=>{t+=P.timeDeltas[i];return [t,id,P.timeDeltas[i+1]||0];});
const idle=id=>/^\((idle|program)\)$/.test(N.get(id).callFrame.functionName);
const t0=P.startTime;const buckets={};
const from=+process.argv[3],to=+process.argv[4];
const self={},incl={},file={};let sum=0,gc=0,prog=0;
for(const [ts,id,dt] of S){const ms=(ts-t0)/1000;const b=Math.floor(ms/200)*200;const n=N.get(id);const k=n.callFrame.functionName;(buckets[b]??={busy:0});if(k!=="(idle)")buckets[b].busy+=dt/1000;if(from!=null&&!(ms>=from&&ms<to))continue;if(k==="(idle)")continue;sum+=dt/1000;
 const key=x=>(x.callFrame.functionName||"(anon)")+" "+x.callFrame.url.split("/").pop().slice(0,40)+":"+x.callFrame.lineNumber+":"+x.callFrame.columnNumber;self[key(n)]=(self[key(n)]||0)+dt/1000;const f=n.callFrame.url.split("/").pop()||k;file[f]=(file[f]||0)+dt/1000;const seen=new Set();for(let x=n;x;x=x.p){const kk=key(x);if(!seen.has(kk)){seen.add(kk);incl[kk]=(incl[kk]||0)+dt/1000;}}}
const top=(o,n)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,v])=>v.toFixed(0).padStart(6)+" "+k).join("\n");
if(!(from>=0)){console.log(Object.entries(buckets).map(([b,x])=>b+":"+x.busy.toFixed(0)).join(" "));}else console.log("SUMME",sum,"\n--file\n"+top(file,16),"\n--self\n"+top(self,28),"\n--incl\n"+top(incl,120));
