import fs from 'fs';
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'');
const files={ 'styles.js':fs.readFileSync('src/styles.js','utf8') };
let layers='';for(const f of fs.readdirSync('src/styles')) layers+=fs.readFileSync('src/styles/'+f,'utf8')+'\n';
files['couches']=layers;
const cnt=(s,re)=>{const m=s.match(re);return m?m.length:0};
const dist=(s,re,n=60)=>{const m=s.match(re)||[];const c={};for(const x of m){const k=x.replace(/\s+/g,'');c[k]=(c[k]||0)+1}return Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,n)};
for(const [name,raw] of Object.entries(files)){
  const s=strip(raw);
  console.log(`\n######## ${name} (sans commentaires: ${s.length} chars, brut ${raw.length})`);
  console.log('hex total', cnt(s,/#[0-9a-fA-F]{3,8}\b/g), 'distinct', new Set((s.match(/#[0-9a-fA-F]{3,8}\b/g)||[]).map(x=>x.toUpperCase())).size);
  console.log('rgba( total', cnt(s,/rgba?\(/g), 'distinct', new Set((s.match(/rgba?\([^)]*\)/g)||[]).map(x=>x.replace(/\s/g,''))).size);
  console.log('color-mix(', cnt(s,/color-mix\(/g));
  console.log('${C.x}', cnt(s,/\$\{C\.[a-zA-Z0-9]+\}/g));
  console.log('var(--...) total', cnt(s,/var\(--/g));
  console.log('linear-gradient', cnt(s,/linear-gradient\(/g),'radial-gradient',cnt(s,/radial-gradient\(/g),'conic',cnt(s,/conic-gradient\(/g));
  console.log('!important', cnt(s,/!important/g));
  console.log('text-transform:uppercase', cnt(s,/text-transform:\s*uppercase/g));
  console.log('font-weight dist', JSON.stringify(dist(s,/font-weight:\s*[^;}]+/g)));
  console.log('border-radius dist', JSON.stringify(dist(s,/border-radius:\s*[^;}]+/g,40)));
  console.log('border-radius distinct', new Set((s.match(/border-radius:\s*[^;}]+/g)||[]).map(x=>x.replace(/\s/g,''))).size, 'total', cnt(s,/border-radius:/g));
  const sh=(s.match(/box-shadow:\s*[^;}]+/g)||[]).map(x=>x.replace(/\s+/g,' ').trim());
  console.log('box-shadow total', sh.length, 'distinct', new Set(sh).size, 'none', sh.filter(x=>/none/.test(x)).length, 'via var', sh.filter(x=>/var\(--(sch|schatten|shadow|sh)/.test(x)).length);
  console.log('box-shadow top', JSON.stringify(dist(s,/box-shadow:\s*[^;}]+/g,25)));
  console.log('text-shadow', cnt(s,/text-shadow:/g), 'backdrop-filter', cnt(s,/backdrop-filter:/g), 'filter:blur', cnt(s,/filter:\s*blur/g));
  console.log('transition', cnt(s,/transition:/g), 'animation', cnt(s,/animation:/g), '@keyframes', cnt(s,/@keyframes/g));
  // spacing
  const pad=(s.match(/(?:^|[;{\s])(padding|gap|margin)(-[a-z]+)?:\s*[^;}]+/g)||[]).map(x=>x.replace(/^[;{\s]/,''));
  const px=pad.filter(x=>/\d+px/.test(x)&&!/var\(--sp/.test(x)).length, sp=pad.filter(x=>/var\(--sp-/.test(x)).length, oth=pad.length-px-sp;
  console.log('padding/gap/margin total',pad.length,'avec px dur',px,'avec var(--sp-*)',sp,'autres',oth);
  console.log('var(--sp-*) dist', JSON.stringify(dist(s,/var\(--sp-[0-9a-z]+\)/g,20)));
  console.log('max-width dist', JSON.stringify(dist(s,/max-width:\s*[^;}]+/g,40)));
  console.log('font-family', JSON.stringify(dist(s,/font-family:\s*[^;}]+/g,20)));
  console.log('var(--fs|--t-) count', cnt(s,/var\(--fs-/g), cnt(s,/var\(--t-/g));
  console.log('color vars dist', JSON.stringify(dist(s,/var\(--(grund|flaeche|tinte|akzent|st-|tx-|linie|nacht|coque|gold|navy|or|elfenbein|ivoire|c-|farbe)[a-z0-9-]*/g,60)));
}
