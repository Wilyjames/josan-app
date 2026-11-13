const [a,b]=process.argv.slice(2).map(p=>require(p));
const m=r=>{const o={};for(const f of r.testResults){const n=f.name.replace(/.*(josan-app|wt-[^/]+)\//,"");const ft=f.assertionResults.filter(x=>x.status==="failed").map(x=>x.title);o[n]={st:f.status,ft,msg:(f.message||"").slice(0,150)}}return o};
const A=m(a),B=m(b);
for(const n of Object.keys(A)){if(A[n].st!=="failed"&&!A[n].ft.length)continue;const be=B[n];
 const neuf=A[n].ft.filter(t=>!(be&&be.ft.includes(t)));
 console.log((be?(be.st==="failed"?"ee18 ROUGE":"ee18 vert"):"ee18 absent")+" | "+n+" | tête:"+A[n].ft.length+" ee18:"+(be?be.ft.length:"-")+(neuf.length?" | NEUFS: "+neuf.join(" ; ").slice(0,300):"")+(A[n].ft.length?"":" | suite: "+A[n].msg));}
