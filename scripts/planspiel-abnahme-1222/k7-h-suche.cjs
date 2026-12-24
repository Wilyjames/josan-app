const {parse}=require('/home/user/josan-app/node_modules/@babel/parser');const fs=require('fs'),path=require('path');
const root=process.argv[2];const skip=/__tests__|\.test\.|\.gen\.|[lL]ohn|AbwesenheitenView|lib\/woche\.js|vertretungQuelle/;
const out=[];const walk=d=>{for(const n of fs.readdirSync(d)){const p=path.join(d,n);if(fs.statSync(p).isDirectory()){walk(p);continue}if(!/\.(jsx?|mjs)$/.test(n)||skip.test(p))continue;scan(p)}};
const re=/(^|[\d})\s\u00a0\u202f(])h(?=$|[\s\u00a0,.;:)·\/!?])/;
function scan(p){const t=fs.readFileSync(p,'utf8');if(t.length>3e6)return;let a;try{a=parse(t,{sourceType:'module',plugins:['jsx'],errorRecovery:true})}catch(e){console.error('ERR',p,e.message);return}
 const v=(n,par)=>{if(!n||typeof n!=='object')return;if(Array.isArray(n)){n.forEach((x,i)=>v(x,par));return}if(!n.type)return;let s=null;if(n.type==='StringLiteral')s=n.value;else if(n.type==='TemplateElement')s=n.value.cooked;else if(n.type==='JSXText')s=n.value;
  if(s&&re.test(s)&&!(par&&(par.type==='ImportDeclaration'))){const trimmed=s.trim();if(trimmed!=='h'||/\s/.test(s)||n.type!=='StringLiteral'||par.type==='BinaryExpression'&&par.operator==='+')out.push([p,n.loc.start.line,n.type,s.replace(/\s+/g,' ').slice(0,110),par&&par.type])}
  for(const k in n){if(/loc|start|end|Comments|extra|tokens/.test(k))continue;v(n[k],n)}};v(a.program,null)}
process.chdir(root);walk('src');let q='';for(const o of out){if(o[0]!==q){q=o[0];console.log('\n'+q)}console.log('  ',o[1],o[2][0],JSON.stringify(o[3]),o[4])}console.log(out.length);
