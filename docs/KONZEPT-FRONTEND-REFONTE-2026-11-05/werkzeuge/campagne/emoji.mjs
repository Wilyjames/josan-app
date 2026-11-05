import fs from 'fs'; import path from 'path';
const re=/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{1F000}-\u{1F2FF}]/gu;
const files=[];
const walk=d=>{for(const f of fs.readdirSync(d)){const p=path.join(d,f);const st=fs.statSync(p);if(st.isDirectory())walk(p);else if(/\.(jsx|js)$/.test(f))files.push(p)}};
walk('src');
const per={},tot={},ctx={},samples={};let total=0,totalJsx=0;
const stripC=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|[^:])\/\/.*$/gm,'$1');
for(const f of files){const raw=fs.readFileSync(f,'utf8');const s=stripC(raw);const lines=s.split('\n');let n=0;
 lines.forEach((ln,i)=>{const m=ln.match(re);if(!m)return;n+=m.length;for(const e of m){tot[e]=(tot[e]||0)+1;
  let c='autre';
  if(/DROLE_IC|ROLLEN_IC|ROLE_IC/.test(ln))c='DROLE_IC/profil';
  else if(/<Sec\b[^>]*t=/.test(ln))c='Sec titre';
  else if(/<button|<Btn|className="btn|\bbtn-/.test(ln))c='bouton';
  else if(/<h[1-4]|titel|title/.test(ln))c='titre';
  else if(/label:|lbl:|name:|t:|text:/.test(ln))c='objet/menu/libellé';
  else if(/alert\(|toast|console|throw/.test(ln))c='alerte/toast';
  else if(/<option|<select/.test(ln))c='select/option';
  else if(/<small|<span|<b>|<div/.test(ln))c='span/small/div';
  ctx[c]=(ctx[c]||0)+1; if(!samples[c]) samples[c]=[]; if(samples[c].length<4) samples[c].push(f+':'+(i+1)+' '+ln.trim().slice(0,110));
 }});
 if(n){per[f]=n;total+=n;if(f.endsWith('.jsx'))totalJsx+=n;}
}
console.log('TOTAL emoji (code, hors commentaires) src/**/*.{js,jsx}:',total,' dont .jsx:',totalJsx);
console.log('par fichier:');for(const [k,v] of Object.entries(per).sort((a,b)=>b[1]-a[1]).slice(0,25))console.log(' ',v,k);
console.log('par emoji (top 60):');console.log(Object.entries(tot).sort((a,b)=>b[1]-a[1]).slice(0,60).map(([e,n])=>n+' '+e).join(' | '));
console.log('nb emoji distincts', Object.keys(tot).length);
console.log('par contexte:',ctx);
for(const [c,s] of Object.entries(samples)){console.log('--',c);for(const x of s)console.log('   ',x)}
