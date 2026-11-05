import fs from 'fs'; import path from 'path';
const files=['src/legacy/App.jsx'];
const walk=d=>{for(const f of fs.readdirSync(d)){const p=path.join(d,f);if(/__tests__/.test(p))continue;const st=fs.statSync(p);if(st.isDirectory())walk(p);else if(/\.jsx$/.test(f))files.push(p)}};
walk('src/modules');
let all=[],caps=0,mixed=[];const ncls={emoji:0,chiffre:0,lettres:0,signe:0,aucun:0};
const emo=/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
for(const f of files){const s=fs.readFileSync(f,'utf8');
 for(const m of s.matchAll(/<Sec\b([^>]*?)>/g)){const a=m[1];const t=(a.match(/\bt="([^"]*)"/)||a.match(/\bt=\{tt\("([^"]*)"/)||[])[1];
  const n=(a.match(/\bn="([^"]*)"/)||[])[1];
  if(n==null)ncls.aucun++;else if(emo.test(n))ncls.emoji++;else if(/^\d+$/.test(n))ncls.chiffre++;else if(/^[A-ZÄÖÜa-z€]+$/.test(n))ncls.lettres++;else ncls.signe++;
  if(t!=null){all.push(t);if(t===t.toUpperCase()&&/[A-ZÄÖÜ]/.test(t))caps++;else mixed.push(f.replace('src/','')+' › '+t)}
 }}
console.log('<Sec> avec t littéral:',all.length,'en CAPITALES:',caps,'mixtes:',mixed.length);
console.log('n= classes:',ncls);
console.log('exemples mixtes:',mixed.slice(0,15).join(' | '));
