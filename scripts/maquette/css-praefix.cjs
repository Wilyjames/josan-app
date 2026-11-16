const postcss=require('/home/user/josan-app/node_modules/postcss');const fs=require('fs');
// OPTIONS (08.11.2026, B1 — ajout ; SANS option, la sortie est identique à l'octet) :
//   node scripts/maquette/css-praefix.cjs <maquette.html> <sortie.css> [--alle-styles] [--skip <regex>|--skip ""]
//        [--praefix <p->] [--scope <cls>] [--body-klassen a,b] [--quelle-name <texte>]
//   --alle-styles   toutes les balises <style> (team.html n'a pas le bloc « /* Josan ») ;
//   --skip          remplace la liste des sélecteurs écartés (« "" » = n'en écarter aucun) ;
//   --body-klassen  ces classes du <body> s'ACCROCHENT à la portée : body.embed X et .embed X → .<scope>.<p>embed X.
const [,,QUELLE,ZIEL,...REST]=process.argv;const OPT={};
for(let i=0;i<REST.length;i++){const k=REST[i];if(k==='--alle-styles'){OPT.alle=true;continue}
  if(!['--skip','--praefix','--scope','--body-klassen','--quelle-name'].includes(k)||REST[i+1]===undefined){console.error('option inconnue ou sans valeur : '+k);process.exit(2)}
  OPT[k.slice(2)]=REST[++i]}
const MIT=Object.keys(OPT).length>0;
const P=OPT.praefix||'md-',SC='.'+(OPT.scope||'mad');
const BODY=(OPT['body-klassen']||'').split(',').map(x=>x.trim()).filter(Boolean);
const html=fs.readFileSync(QUELLE,'utf8');
const css=OPT.alle?null:html.split('<style>\n/* Josan')[1].split('</style>')[0];
const root=OPT.alle?postcss.parse([...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join('\n')):postcss.parse('/* Josan'+css);
const SKIP=OPT.skip!==undefined?(OPT.skip===''?null:new RegExp(OPT.skip)):/\.(demo|stage|device|desktop|status|side|brand|dk|seg-demo)\b|^\.screen\b/;
function mitOptionen(s){
  s=s.replace(/\.([a-zA-Z_][\w-]*)/g,'.'+P+'$1');
  const m=s.match(/^(:root|html|body)(?![\w-])/);if(m)return SC+s.slice(m[1].length);
  const k=s.match(/^\.([\w-]+)(?![\w-])/);if(k&&BODY.some(b=>k[1]===P+b))return SC+s;
  if(s==='*')return SC+', '+SC+' *';
  return SC+' '+s;
}
root.walkRules(r=>{
  if(r.parent.type==='atrule'&&/keyframes/.test(r.parent.name))return;
  if(MIT){const out=r.selectors.map(x=>x.trim()).filter(x=>!(SKIP&&SKIP.test(x))).map(mitOptionen);if(!out.length)r.remove();else r.selectors=out;return}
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
if(MIT){fs.writeFileSync(ZIEL,'/* AUTO: '+(OPT['quelle-name']||require('path').basename(QUELLE))+' (coord/uebergabe), CSS copié tel quel, classes préfixées '+P+', portée '+SC+'\n   (scripts/maquette/css-praefix.cjs '+REST.join(' ')+'). Ne pas éditer à la main. */\n'+root.toString());process.exit(0)}
fs.writeFileSync(process.argv[3],'/* AUTO: maquettes/ma-mitarbeiter-app.html (coord/uebergabe), CSS copié tel quel,\n   classes préfixées md-, portée .mad. Régénérer : scratchpad conv.cjs. Ne pas éditer à la main. */\n'+root.toString());
