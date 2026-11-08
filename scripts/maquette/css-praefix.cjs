const postcss=require('/home/user/josan-app/node_modules/postcss');const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');
const css=html.split('<style>\n/* Josan')[1].split('</style>')[0];
const root=postcss.parse('/* Josan'+css);
const SKIP=/\.(demo|stage|device|desktop|status|side|brand|dk|seg-demo)\b|^\.screen\b/;
root.walkRules(r=>{
  if(r.parent.type==='atrule'&&/keyframes/.test(r.parent.name))return;
  const out=[];
  for(let s of r.selectors){
    s=s.trim();
    if(SKIP.test(s))continue;
    if(/^\.ph(\s|$)/.test(s)){s=s.replace(/^\.ph\s*/,'');if(!s){continue}}
    s=s.replace(/\.([a-zA-Z_][\w-]*)/g,'.md-$1');
    if(s===':root'||s==='body'||s==='html'){out.push('.mad');continue}
    if(s==='*'){out.push('.mad','.mad *');continue}
    if(s.startsWith(':root'))s=s.replace(':root','');
    if(s.startsWith(':focus-visible')){out.push('.mad '+s);continue}
    out.push('.mad '+s);
  }
  if(!out.length)r.remove();else r.selectors=out;
});
root.walkAtRules(a=>{if(a.name==='media'&&!a.nodes.length)a.remove()});
root.walkComments(c=>{});
fs.writeFileSync(process.argv[3],'/* AUTO: maquettes/ma-mitarbeiter-app.html (coord/uebergabe), CSS copié tel quel,\n   classes préfixées md-, portée .mad. Régénérer : scratchpad conv.cjs. Ne pas éditer à la main. */\n'+root.toString());
