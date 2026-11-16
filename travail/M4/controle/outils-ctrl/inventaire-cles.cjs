// node inventaire.cjs <worktree>  → TSV : clé \t type \t fichier:ligne (premier) \t nb
const fs=require('fs'),path=require('path');const W=process.argv[2];
const espree=require(path.join(W,'node_modules/espree'));
const opt={ecmaVersion:'latest',sourceType:'module',ecmaFeatures:{jsx:true},loc:true};
const files=[];(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);
 if(e.isDirectory()){if(/__tests__|node_modules/.test(e.name))continue;walk(p)}else if(/\.(m?js|jsx)$/.test(e.name)&&!/\.test\./.test(e.name))files.push(p)}})(path.join(W,'src'));
const KEY=/^[a-z][a-z0-9_]*([:.][a-z0-9_]+)+$|^[a-z][a-z0-9]*_[a-z0-9_]+$/;
const consts={},dicts={},alias={},constAlias={},lists={},tpl={},namedK=[];const asts=[];
const walk=(n,f,parent)=>{if(!n||typeof n.type!=='string')return;f(n,parent);for(const k in n){if(k==='loc'||k==='range')continue;const v=n[k];if(Array.isArray(v))v.forEach(c=>walk(c,f,n));else if(v&&typeof v.type==='string')walk(v,f,n);}};
for(const f of files){let a;try{a=espree.parse(fs.readFileSync(f,'utf8'),opt)}catch(e){continue}asts.push([f,a]);
 walk(a,n=>{if(n.type==='ImportDeclaration'){for(const sp of n.specifiers)if(sp.imported&&sp.imported.name!==sp.local.name)constAlias[sp.local.name]=sp.imported.name;}
 if(n.type==='ImportDeclaration'&&/backendFlag|schalterKarte|entscheidungen|smart\/schalter/.test(n.source.value)){for(const sp of n.specifiers)if(sp.imported)alias[sp.local.name]=sp.imported.name+'@'+n.source.value.replace(/.*\//,'');}
 if((n.type==='FunctionDeclaration'&&n.id)||(n.type==='VariableDeclarator'&&n.id.type==='Identifier'&&n.init&&/Function/.test(n.init.type))){const fn=n.id.name;if(!/schalter|Schalter|Sicht|An$|Zeile/.test(fn))return;const body=n.type==='FunctionDeclaration'?n:n.init;walk(body,m=>{if(m.type==='BinaryExpression'&&m.operator==='+'&&m.left.type==='Literal'&&typeof m.left.value==='string'&&/^[a-z][a-z0-9_]*[.:]$/.test(m.left.value)&&m.right.type==='Identifier')tpl[fn]=m.left.value;if(m.type==='TemplateLiteral'&&m.quasis.length===2&&m.quasis[1].value.cooked===''&&/^[a-z][a-z0-9_]*[.:]$/.test(m.quasis[0].value.cooked)&&m.expressions[0].type==='Identifier')tpl[fn]=m.quasis[0].value.cooked;});}
 if(n.type==='VariableDeclarator'&&n.id.type==='Identifier'&&n.init){
   if(n.init.type==='Literal'&&typeof n.init.value==='string')consts[n.id.name]=n.init.value;
   if(n.init.type==='Literal'&&typeof n.init.value==='string'&&/SCHALTER|SWITCH/.test(n.id.name)&&KEY.test(n.init.value))namedK.push([n.init.value,n.id.name,f,n.loc.start.line]);
   let o=n.init; if(o.type==='CallExpression'&&o.arguments[0])o=o.arguments[0];
   if(o.type==='NewExpression'&&o.arguments[0])o=o.arguments[0];
   if(o.type==='ArrayExpression'&&/SCHALTER|LESER|MINEURS|SWITCH|GEMERKT/i.test(n.id.name)){lists[n.id.name]=o.elements.filter(e=>e&&e.type==='Literal'&&typeof e.value==='string').map(e=>e.value);}
   if(o.type==='ObjectExpression'&&/SCHALTER|MINEURS|_1114|SWITCH/i.test(n.id.name)){dicts[n.id.name]={};for(const p of o.properties)if(p.value&&p.value.type==='Literal'&&typeof p.value.value==='string'&&p.key)dicts[n.id.name][p.key.name||p.key.value]=p.value.value;}}});}
const READER=/^(backendFuer|modusFuer|kvAus|dateienModus|casJeEintrag|verlaufKvAus|istVerdrahtet|tablesWeicheVeraltet)$|schalter|Schalter|^luAn$|lohnMineurAn|lohnEntscheidAn|readFrom|getReadFrom|Gemerkt|schreibZeile|liesZeile|flagAn|FlagAn|zeileAn|ZeileAn|domainMode|lesenAn|An$/;
const OBJ=/konfig|karte|Karte|readFrom|read_from|rf$|cfg|flags|schalterMap/;
const isKarte=o=>{if(o.type==='CallExpression'&&o.callee.type==='Identifier')return /^(readFromKarte|getReadFrom|readFrom)$/.test(o.callee.name);if(o.type==='Identifier')return /^(read_from|readFrom|konfig|karte|rf)$/.test(o.name);if(o.type==='MemberExpression'&&!o.computed)return o.property.name==='read_from';if(o.type==='LogicalExpression')return isKarte(o.left)||isKarte(o.right);return false;};
const res={};const add=(k,t,f,l)=>{if(typeof k!=='string')return;if(t.startsWith('dict:')?!KEY.test(k):!/^[a-z][a-z0-9_]*([.:][a-z0-9_]+)*$/.test(k))return;const r=res[k]??={t:new Set(),w:`${path.relative(W,f)}:${l}`,n:0};r.t.add(t);r.n++;};
const val=(x)=>{if(!x)return null;if(x.type==='Literal')return x.value;if(x.type==='Identifier')return consts[x.name]??consts[constAlias[x.name]]??null;
 if(x.type==='MemberExpression'&&x.object.type==='Identifier'&&dicts[x.object.name]){const p=x.computed?(x.property.value):x.property.name;return dicts[x.object.name][p]??null;}return null;};
for(const [f,a] of asts)walk(a,n=>{
 if(n.type==='BinaryExpression'&&/^[!=]==?$/.test(n.operator)){for(const [x,y] of [[n.left,n.right],[n.right,n.left]]){
  if(x.type==='MemberExpression'&&x.computed&&y.type==='Literal'&&['an','ein','tables','dual','aus',true,false].includes(y.value)){const v=val(x.property);if(v)add(v,'cmp:'+y.value,f,n.loc.start.line);}
  if(x.type==='MemberExpression'&&!x.computed&&y.type==='Literal'&&['an','ein','tables','dual','aus',true,false].includes(y.value)&&(isKarte(x.object)||(x.object.type==='MemberExpression'&&!x.object.computed&&x.object.property.name==='value'))){add(x.property.name,'prop-cmp:'+y.value,f,n.loc.start.line);}}}
 if(n.type==='CallExpression'){const c=n.callee;const nm=c.type==='Identifier'?c.name:(c.type==='MemberExpression'&&!c.computed?c.property.name:'');
  if(READER.test(nm)&&n.arguments[0]){const v=val(n.arguments[0]);if(v)add(v,'appel:'+nm+(alias[nm]?'='+alias[nm]:''),f,n.loc.start.line);}}
 if(n.type==='MemberExpression'&&!n.computed&&isKarte(n.object)&&/^[a-z][a-z0-9_]*$/.test(n.property.name)&&!/^(then|catch|get|set|has|value|length)$/.test(n.property.name))add(n.property.name,'prop:'+(n.object.callee?n.object.callee.name+'()':(n.object.name||'read_from')),f,n.loc.start.line);
 if(n.type==='CallExpression'&&n.callee.type==='Identifier'&&tpl[n.callee.name]&&n.arguments[0]){const v=val(n.arguments[0]);if(typeof v==='string')add(tpl[n.callee.name]+v,'construit:'+n.callee.name,f,n.loc.start.line);}
 if(n.type==='MemberExpression'&&n.computed){const o=n.object;const on=o.type==='Identifier'?o.name:(o.type==='CallExpression'&&o.callee.type==='Identifier'?o.callee.name+'()':(o.type==='LogicalExpression'?('('+[o.left,o.right].map(z=>z.type==='Identifier'?z.name:(z.type==='CallExpression'&&z.callee.type==='Identifier'?z.callee.name+'()':'')).join('||')+')'):''));
  if(OBJ.test(on)||/readFrom|Karte|konfig/.test(on)){const v=val(n.property);if(v)add(v,'index:'+on,f,n.loc.start.line);}}});
for(const [k,nm,f,l] of namedK)add(k,'const:'+nm,f,l);
for(const d in lists)for(const k of lists[d])if(KEY.test(k))add(k,'liste:'+d,'src/(liste)',0);
for(const d in dicts)for(const k in dicts[d])add(dicts[d][k],'dict:'+d,'src/(dict)',0);
for(const k of Object.keys(res).sort())console.log([k,[...res[k].t].join(','),res[k].w,res[k].n].join('\t'));
