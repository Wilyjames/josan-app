import fs from 'fs';
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,'');
const s=strip(fs.readFileSync('src/styles.js','utf8'));
// find rules containing gradient: walk braces
let re=/([^{}]+)\{([^{}]*gradient\([^{}]*)\}/g, m, out={};
let dark=0, light=0, total=0, byProp={};
while((m=re.exec(s))){const sel=m[1].trim().split('\n').pop().trim(); const n=(m[2].match(/gradient\(/g)||[]).length; total+=n; if(/data-theme=dark|\.dunkel|\[data-theme/.test(sel))dark+=n;else light+=n;
 const props=(m[2].match(/([a-z-]+):[^;]*gradient/g)||[]).map(x=>x.split(':')[0]); for(const p of props)byProp[p]=(byProp[p]||0)+1;
 const key=sel.replace(/\s+/g,' ').slice(0,90); out[key]=(out[key]||0)+n;}
console.log('total gradients in rules',total,'dark-scoped',dark,'light',light);
console.log('by property',byProp);
console.log('selecteurs (top 70):');
for(const [k,v] of Object.entries(out).sort((a,b)=>b[1]-a[1]).slice(0,70)) console.log(v,k);
