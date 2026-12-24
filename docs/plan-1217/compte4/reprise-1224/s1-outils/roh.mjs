import fs from "node:fs";const S="/tmp/claude-0/s/027200569487/scratchpad";const [a,b,k,s="150"]=process.argv.slice(2);const A=JSON.parse(fs.readFileSync(`${S}/weg/${a}.json`))[k].m,B=JSON.parse(fs.readFileSync(`${S}/weg/${b}.json`))[k].m;
for(const [q,x] of Object.entries(A)){const y=B[q];if(!x.da)continue;if(!y||!y.da)console.log("WEG/ZU",q,x.da,x.y,y?"zu":"");else if(y.y-x.y>+s)console.log("TIEFER",q,x.y,"→",y.y);else if(y.da<x.da)console.log("WENIGER",q,x.da,y.da)}
for(const [q,x] of Object.entries(B))if(x.da&&!A[q])console.log("  NEU",q,x.da,x.y)
