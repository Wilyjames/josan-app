import fs from "node:fs";const R=JSON.parse(fs.readFileSync(process.argv[2])).mitarbeiter;const o={};
for(const r of R)for(const x of r.L){const j=JSON.parse(x.a.length<6000?x.a:"[{}]")[0]||{};const u=decodeURIComponent(j.u||"");const n=(/\/v1\/(?:rpc\/)?([a-z_0-9-]+)/.exec(u)||[])[1];let k=[];try{k=JSON.parse(j.p||"{}").p_keys||[]}catch{}const m=/key=(?:in\.\((.*?)\)|eq\.([^&]*))/.exec(u);if(m)k=(m[1]||m[2]).split(",");o[n]=o[n]||new Set();k.forEach(y=>/^plan:week|^chat:|^foto/.test(y)||o[n].add(y))}
for(const [n,s] of Object.entries(o))console.log(n,s.size,[...s].join(" "))
