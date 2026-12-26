const r=process.cwd()+"/src/lib/assistent/";const P=await import(r+"pfaelzisch1225.js"),M=await import(r+"mundart1225.js"),G=await import(r+"gehoert1225.js");
for(const s of process.argv.slice(2)){console.log("0",s);const p=P.pfaelzisch(s,[]);console.log("pf",typeof p==="string"?p:JSON.stringify(p));console.log("mu",M.mundart(p));console.log("ge",G.gehoertRichten(s,{draussen:true}))}
