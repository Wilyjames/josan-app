const fs=require("fs");
const path=require("path");
const ROOT=path.resolve(__dirname,"..");
const SRC=path.join(ROOT,"src");
// I154j : la paie n'est ni lue ni réécrite (même liste que scripts/lib/paie-pfad.mjs).
const PAIE_PFAD=/(^|\/)lohn[^/]*$|(^|\/)src\/lib\/lohn[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)AbwesenheitenView\.jsx$|(^|\/)src\/lib\/woche\.js$|(^|\/)vertretungQuelle\.js$|(^|\/)lohnPruefung\.js$|(^|\/)maLohnSicht\.js$|(^|\/)docs\/schalter\/lohn-[^/]*$/i;
const istPaie=(p)=>PAIE_PFAD.test(p.split(path.sep).join("/"));
function files(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{const p=path.join(dir,e.name);if(istPaie(p))return[];return e.isDirectory()?files(p):/\.(js|jsx)$/.test(e.name)?[p]:[];});}
let changed=[];
for(const file of files(SRC)){
  if(file.endsWith(`${path.sep}i18n.js`))continue;
  let source=fs.readFileSync(file,"utf8");
  if(!/["']de-DE["']/.test(source))continue;
  source=source.replace(/["']de-DE["']/g,"activeLocale()");
  const existing=/^import\s*\{([^}]*)\}\s*from\s*(["'])([^"']*i18n\.js)\2;\s*$/m;
  const match=source.match(existing);
  if(match){
    if(!/\bactiveLocale\b/.test(match[1]))source=source.replace(existing,`import {${match[1].trimEnd()}, activeLocale } from ${match[2]}${match[3]}${match[2]};`);
  }else{
    const rel=path.relative(path.dirname(file),path.join(SRC,"i18n.js")).replace(/\\/g,"/");
    const spec=rel.startsWith(".")?rel:`./${rel}`;
    const imports=[...source.matchAll(/^import .*;\s*$/gm)];
    const at=imports.length?imports[imports.length-1].index+imports[imports.length-1][0].length:0;
    source=source.slice(0,at)+`\nimport { activeLocale } from ${JSON.stringify(spec)};`+source.slice(at);
  }
  fs.writeFileSync(file,source,"utf8");changed.push(path.relative(ROOT,file));
}
console.log(JSON.stringify({changed},null,2));
