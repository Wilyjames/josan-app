import fs from "node:fs"; const A=JSON.parse(fs.readFileSync("app-an.json")), rd=(f)=>fs.readFileSync(f,"utf8").split("\n").slice(1).filter(Boolean).map((l)=>l.split("\t"));
const W=new Map(rd("app-gut.txt").map((z)=>[z[4],z[2]])), R=new Map(); for(const z of rd("app-an.txt")){const k=z[3]+z[4].trim();(R.get(k)||R.set(k,[]).get(k)).push(z);}
for(const T of [.3,.42,.6]) for(const d of ["chefin","ma"]){const l=A.filter((x)=>(x.drole||"ma")===d);const G={heuteGut:0,heuteFrage:0,falsch:0,nichts:0},M={};
 for(const x of l){const zz=R.get((d==="ma"?"mitarbeiter":d)+x.t.trim())||[],z=zz.find((q)=>q[0]==="richtig"||q[0]==="gefragt")||zz[0],soll=W.get(x.s);
  const st=z[0]==="gefragt"?"heuteFrage":z[2]===soll||z[0]==="richtig"?"heuteGut":z[2]==="?"||z[2]==="nichts"?"nichts":"falsch"; G[st]++;
  const b=x.top.slice(0,3).filter((y,i)=>!i||y.sicher>=.08),zeigt=b.length&&b[0].sicher>=T,kl=!zeigt?"keine Knöpfe":x.p>=0&&x.p<b.length?"guter Knopf":"nur falsche"; (M[st]||={})[kl]=(M[st][kl]||0)+1;
  if(T===.3&&(st==="falsch"))console.log("  ",d,"|",x.s,"|",x.t.slice(0,60),"|",z[2],"statt",soll,"|",kl);}
 console.log("ab",T,d,l.length,JSON.stringify(G),JSON.stringify(M));}
