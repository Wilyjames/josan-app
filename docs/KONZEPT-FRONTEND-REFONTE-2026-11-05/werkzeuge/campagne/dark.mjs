import fs from 'fs';
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,'');
const s=strip(fs.readFileSync('src/styles.js','utf8'));
const dark={grund:'#141922',flaeche:'#1B222D','flaeche-hoch':'#232C39','flaeche-tief':'#161C26',tinte:'#E4EAF2',linie:'#28323F','linie-weich':'#242E3B','linie-stark':'#3A4656','akzent-weich':'#26221A','akzent-tinte':'#221A08','st-ok':'#8FD19E','st-ok-fl':'#16261A','st-warn':'#D9A05B','st-warn-fl':'#2E2213','st-gefahr':'#E39A96','st-gefahr-fl':'#2A1614','st-info':'#9CC0EA','st-info-fl':'#16212E','st-neutral':'#9AA4B2','st-neutral-fl':'#232D3A','tx-body':'#A4AFBE','tx-muted':'#9AA4B2','akzent(primSoft)':'#D4BC85','nacht-text':'#9AA6B4','nachtFlaeche':'#161C26'};
const light={paper:'#FAF8F4',card:'#FFFFFF',fff:'#FFF',ink:'#1A2738',line:'#EAE5DB',lineSoft:'#F1ECE2','linie-stark':'#E2D9C8',prim:'#B0893C',primSoft:'#D4BC85',primPale:'#F4EBD6','akzent-tx':'#6F5926',green:'#376E44',greenSoft:'#EAF2EB',red:'#A2332F',redSoft:'#F7E9E7',amber:'#8A5119',amberSoft:'#F8EFE3',blue:'#3C6598',infoFl:'#E7EEF6',slate:'#5F656F',body:'#45505F'};
const rules=[];let re=/([^{};]+)\{([^{}]*)\}/g,m;while((m=re.exec(s)))rules.push([m[1],m[2]]);
let dh=[],lh=[];for(const [sel,b] of rules){const h=(b.match(/#[0-9a-fA-F]{3,8}\b/g)||[]).map(x=>x.toUpperCase());(/data-theme=dark/.test(sel)?dh:lh).push(...h)}
const cnt=(arr,map)=>{let n=0;const vals=new Set(Object.values(map).map(v=>v.toUpperCase()));for(const h of arr)if(vals.has(h))n++;return n};
console.log('hex en règles sombres',dh.length,'dont valeur EXACTE d un jeton sombre (remplaçable 1:1)',cnt(dh,dark));
console.log('hex en règles claires',lh.length,'dont valeur exacte d un jeton clair / C',cnt(lh,light));
const top=a=>{const c={};for(const x of a)c[x]=(c[x]||0)+1;return Object.entries(c).sort((x,y)=>y[1]-x[1]).slice(0,25).map(([k,v])=>v+' '+k).join(', ')};
console.log('top sombres:',top(dh));console.log('top clairs:',top(lh));
console.log('hex distincts sombres',new Set(dh).size,'clairs',new Set(lh).size);
