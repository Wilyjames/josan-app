// usage: node cible.cjs <carte-prod.json> <vagues-table.md> <dossier-sortie>
const fs=require('fs'),c=require('crypto');const [,,P,T,O]=process.argv;
const ser=m=>'{\n'+Object.keys(m).sort().map(k=>JSON.stringify(k)+': '+JSON.stringify(m[k])).join(',\n')+'\n}';
const h=s=>c.createHash('md5').update(s).digest('hex').slice(0,12);
const raw=fs.readFileSync(P,'utf8');const m=JSON.parse(raw);
console.log('prod fichier',h(raw),'| re-sérialisé',h(ser(m)),h(ser(m)+'\n'));
const vag={};const ORD=[];let V;for(const l of fs.readFileSync(T,'utf8').split('\n')){const v=l.match(/^### (V\d(?:b\.\d+)?)(?:\s|$)/);if(v){V=v[1];if(!ORD.includes(V))ORD.push(V);continue}if(/^### /.test(l)){V=null;continue}
 const r=l.split('|').map(s=>s.trim());if(r.length>6&&r[6]==='POSER'){const k=r[3].replace(/`/g,'');const val=r[4].replace(/[`"]/g,'');if(V)(vag[V]??=new Map()).set(k,val);}}
const cur={...m};for(const W of ORD){for(const [k,v] of vag[W]||[])cur[k]=v;const s=ser(cur)+(raw.endsWith('\n')?'\n':'');
 fs.writeFileSync(`${O}/read-from-cible-43-apres-${W}.json`,s);console.log(W,'clés posées',(vag[W]||new Map()).size,'| total',Object.keys(cur).length,'| md5',h(s));}
