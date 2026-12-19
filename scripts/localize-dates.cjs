const fs=require("fs");
const path=require("path");
const ROOT=path.resolve(__dirname,"..");
const SRC=path.join(ROOT,"src");
// I154j : la paie n'est ni lue ni réécrite (même liste que scripts/lib/paie-pfad.mjs).
const PAIE_PFAD=/(^|\/)lohn[^/]*$|(^|\/)src\/lib\/lohn[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)AbwesenheitenView\.jsx$|(^|\/)src\/lib\/woche\.js$|(^|\/)vertretungQuelle\.js$|(^|\/)lohnPruefung\.js$|(^|\/)maLohnSicht\.js$|(^|\/)docs\/schalter\/lohn-[^/]*$/i;
// C2 1219e : règle LARGE — « lohn » n'importe où dans le chemin (relatif à la racine), sauf les faux positifs « …lOhne… » par chemin exact (scripts/paie-garde.mjs#OHNE_AUSNAHMEN).
const OHNE_AUSNAHMEN=["src/modules/ln/digitalOhneDokument.js","src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"];
const istPaie=(p)=>{const n=p.split(path.sep).join("/");const r=path.relative(ROOT,p).split(path.sep).join("/");return PAIE_PFAD.test(n)||(/lohn/i.test(r)&&!OHNE_AUSNAHMEN.includes(r));};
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
