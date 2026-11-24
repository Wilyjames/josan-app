import fs from "node:fs";
const [a,b]=process.argv.slice(2); const A=JSON.parse(fs.readFileSync(a)),B=JSON.parse(fs.readFileSync(b));
const ks=new Set([...Object.keys(A),...Object.keys(B)]); let d=0;
for(const k of [...ks].sort()){ const x=JSON.stringify(A[k]),y=JSON.stringify(B[k]); if(x!==y){d++;console.log(k,x,"->",y);} }
console.log(`${Object.keys(A).length} vs ${Object.keys(B).length} ; diff ${d}`);
