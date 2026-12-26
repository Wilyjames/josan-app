import fs from 'node:fs'; const p=JSON.parse(fs.readFileSync(process.argv[2])), N=new Map(p.nodes.map(n=>[n.id,n])); for(const n of p.nodes)for(const c of n.children||[])N.get(c).p=n;
const self=new Map(); p.samples.forEach((s,i)=>self.set(s,(self.get(s)||0)+(p.timeDeltas[i]||0)/1000));
const name=n=>`${n.callFrame.functionName||'(anon)'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber+1}:${n.callFrame.columnNumber}`;
const inc=new Map(),sf=new Map(),file=new Map(); for(const [id,t] of self){let n=N.get(id);sf.set(name(n),(sf.get(name(n))||0)+t);const f=n.callFrame.url.split('/').pop()||n.callFrame.functionName;file.set(f,(file.get(f)||0)+t);const seen=new Set();while(n){const k=name(n);if(!seen.has(k)){seen.add(k);inc.set(k,(inc.get(k)||0)+t)}n=n.p}}
const top=(m,k,f=()=>1)=>[...m].filter(f).sort((a,b)=>b[1]-a[1]).slice(0,k).forEach(([a,b])=>console.log(b.toFixed(0).padStart(6),a));
console.log('Dateien');top(file,14);console.log('inkl. direkt/buehne/kern');top(inc,60,([a])=>/direkt-|buehne-|kern-/.test(a));console.log('selbst');top(sf,25,([a])=>/direkt-|kern-/.test(a));
