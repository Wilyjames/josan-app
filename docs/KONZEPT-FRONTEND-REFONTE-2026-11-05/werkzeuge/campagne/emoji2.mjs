import fs from 'fs'; import path from 'path';
const re=/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/gu;
const files=['src/legacy/App.jsx'];
const walk=d=>{for(const f of fs.readdirSync(d)){const p=path.join(d,f);if(/__tests__|\.test\./.test(p))continue;const st=fs.statSync(p);if(st.isDirectory())walk(p);else if(/\.jsx$/.test(f))files.push(p)}};
walk('src/modules');
const stripC=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|[^:"'])\/\/.*$/gm,'$1');
const tot={},ctx={},per={};let total=0;const secN=[];const btn=[];
for(const f of files){const s=stripC(fs.readFileSync(f,'utf8'));let n=0;
 s.split('\n').forEach((ln,i)=>{const m=ln.match(re);if(!m)return;n+=m.length;
  for(const e of m){tot[e]=(tot[e]||0)+1;let c='autre';
   if(/DROLE_IC/.test(ln))c='DROLE_IC';
   else if(/<Sec\b/.test(ln)&&/\bn=["{]/.test(ln))c='Sec n= (pastille de titre)';
   else if(/<Sec\b/.test(ln))c='Sec (autre attr)';
   else if(/<button|<Btn\b|className=\{?"[^"]*\bbtn/.test(ln))c='bouton';
   else if(/toast\(|alert\(|setMsg|setFehler|setErr/.test(ln))c='toast/alerte';
   else if(/<option/.test(ln))c='option';
   else if(/<h[1-4]/.test(ln))c='h1-h4';
   else if(/<th\b|<td\b/.test(ln))c='tableau';
   else if(/title=/.test(ln))c='title= (infobulle)';
   else if(/label:|lbl:|\bt:|text:|name:/.test(ln))c='objet (menu/libellé/données)';
   else if(/<span|<small|<b>|<div|<em/.test(ln))c='span/small/div';
   ctx[c]=(ctx[c]||0)+1;}
 });
 if(n){per[f]=n;total+=n;}
}
console.log('TOTAL emoji UI (App.jsx + src/modules/**/*.jsx hors tests, hors commentaires):',total,'distincts',Object.keys(tot).length);
console.log('top 60:',Object.entries(tot).sort((a,b)=>b[1]-a[1]).slice(0,60).map(([e,n])=>n+' '+e).join(' | '));
console.log('contexte:',ctx);
console.log('fichiers top 15:');for(const [k,v] of Object.entries(per).sort((a,b)=>b[1]-a[1]).slice(0,15))console.log(' ',v,k);
console.log('nb fichiers avec emoji',Object.keys(per).length,'/',files.length);
