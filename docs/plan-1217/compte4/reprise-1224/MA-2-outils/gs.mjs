const {SRC,balayen,KRITERIEN}=await import(process.argv[2]+"/scripts/v10/gardes/gate-sweep.mjs");
const o={};for(const an of [false,true])for(const t of balayen(SRC,{refusAmZustand:an}))for(const [k,v] of Object.entries(t.kontrollen))o[`${an?"AN":"AUS"} ${t.porte} ${k}`]=v.stand;
console.log(JSON.stringify({o,k:KRITERIEN.length+":"+KRITERIEN.slice(0,80)}));
