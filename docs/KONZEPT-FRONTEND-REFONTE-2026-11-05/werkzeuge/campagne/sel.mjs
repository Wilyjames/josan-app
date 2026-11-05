import fs from 'fs';
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,'');
const s=strip(fs.readFileSync('src/styles.js','utf8'));
const rules=[];let re=/([^{};]+)\{([^{}]*)\}/g,m;while((m=re.exec(s))){rules.push([m[1].trim().split('\n').pop().trim(),m[2]])}
console.log('règles simples parsées',rules.length);
const up=rules.filter(r=>/text-transform:\s*uppercase/.test(r[1]));
console.log('UPPERCASE: règles',up.length,'; sélecteurs distincts',new Set(up.map(r=>r[0])).size);
const upsel=up.map(r=>r[0].replace(/\s+/g,' ').slice(0,70));console.log(upsel.slice(0,120).join(' || '));
const w9=rules.filter(r=>/font-weight:\s*900/.test(r[1]));
console.log('\n900: règles',w9.length);console.log(w9.map(r=>r[0].replace(/\s+/g,' ').slice(0,60)).join(' || '));
const w8=rules.filter(r=>/font-weight:\s*(800|var\(--fw-stark\))/.test(r[1]));console.log('\n800/stark: règles',w8.length);
// dark vs light hex
let dh=0,lh=0,dr=0,lr=0,dn=0,ln=0;for(const [sel,body] of rules){const d=/data-theme=dark/.test(sel);const h=(body.match(/#[0-9a-fA-F]{3,8}\b/g)||[]).length;const r=(body.match(/rgba?\(/g)||[]).length;if(d){dh+=h;dr+=r;dn++}else{lh+=h;lr+=r;ln++}}
console.log('\nrègles dark',dn,'hex dans règles dark',dh,'rgba dark',dr,'| règles clair',ln,'hex clair',lh,'rgba clair',lr);
// dark rules using tokens vs literals
let dTok=0,dLit=0;for(const [sel,body] of rules){if(!/data-theme=dark/.test(sel))continue;const lit=(body.match(/#[0-9a-fA-F]{3,8}\b|rgba?\(/g)||[]).length;const tok=(body.match(/var\(--/g)||[]).length;if(lit&&!tok)dLit++;else if(tok&&!lit)dTok++;}
console.log('règles dark 100% littérales',dLit,'100% jetons',dTok);
// media queries
const mq={};for(const x of s.match(/@media[^{]+/g)||[]){const k=x.replace(/\s+/g,' ').trim();mq[k]=(mq[k]||0)+1}
console.log('\n@media distinctes',Object.keys(mq).length,'total',Object.values(mq).reduce((a,b)=>a+b,0));
console.log(Object.entries(mq).sort((a,b)=>b[1]-a[1]).slice(0,25).map(([k,v])=>v+' '+k).join(' | '));
