const fs=require("fs");
function walk(a,b,p,out){ if(JSON.stringify(a)===JSON.stringify(b))return;
 if(Array.isArray(a)&&Array.isArray(b)){ if(a.every(x=>typeof x!=="object")&&b.every(x=>typeof x!=="object")){out.push(`${p}: [${a.length}] → [${b.length}]`);return;}
   if(a.length!==b.length){out.push(`${p}: longueur ${a.length} → ${b.length}`);}
   for(let i=0;i<Math.min(a.length,b.length);i++)walk(a[i],b[i],`${p}[${i}${a[i]&&a[i].nom?":"+a[i].nom:""}${a[i]&&a[i].schirm?":"+a[i].schirm:""}]`,out);return;}
 if(a&&b&&typeof a==="object"&&typeof b==="object"){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))if(!/erzeugt/.test(k))walk(a[k],b[k],p+"."+k,out);return;}
 out.push(`${p}: ${JSON.stringify(a)} → ${JSON.stringify(b)}`.slice(0,300));}
for (const lot of ["K7","V3"]) for (const k of ["TABLE","PREUVES"]) {
 const a=JSON.parse(fs.readFileSync(`out-wb/ANKER-LECTEUR-${lot}-${k}.json`)), b=JSON.parse(fs.readFileSync(`out-wp/ANKER-LECTEUR-${lot}-${k}.json`));
 const out=[];walk(a,b,"",out);console.log(`== ${lot} ${k}: ${out.length}`);for(const l of out.slice(0,25))console.log("  "+l);}
