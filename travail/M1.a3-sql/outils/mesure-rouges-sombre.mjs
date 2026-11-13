import { readFileSync } from "node:fs";
const R=process.cwd()+"/";
const FEUILLE=readFileSync(R+"src/styles.js","utf8");
const i=FEUILLE.indexOf("[data-theme=dark]{\n /* Les six surfaces sombres"); if(i<0) throw new Error("bloc sombre introuvable");
const SOMBRE=FEUILLE.slice(i,FEUILLE.indexOf("\n}",i));
const sombre=Object.fromEntries([...SOMBRE.matchAll(/(--[a-z0-9-]+):(#[0-9A-Fa-f]{6})/g)].map(m=>[m[1],m[2]]));
const { MQ2_CSS } = await import(R+"src/modules/maDesign2/stil.js");
const MAAPP=readFileSync(R+"src/styles/ma-app.js","utf8");
const dk=(MQ2_CSS.match(/html\[data-theme="dark"\] \.maapp\{([^}]*)\}/)||[])[1]||"";
console.log("surcharges sombres .maapp de --st-gefahr*:", (dk.match(/--st-gefahr[^;]*/g)||[]));
console.log("--st-gefahr sombre:", sombre["--st-gefahr"], " --st-gefahr-fl:", sombre["--st-gefahr-fl"]);
for (const k of ["--grund","--flaeche","--flaeche-hoch","--flaeche-tief"]) console.log(k, sombre[k]);
const rgb=c=>{let m=/^#([0-9a-f]{6})$/i.exec(c);if(m)return[0,2,4].map(k=>parseInt(m[1].slice(k,k+2),16));m=/^rgba?\((\d+),(\d+),(\d+)(?:,([\d.]+))?\)$/.exec(c.replace(/\s/g,""));if(m)return{rgb:[+m[1],+m[2],+m[3]],a:m[4]==null?1:+m[4]};throw new Error("couleur "+c)};
const plat=(c,f)=>{const r=rgb(c);return Array.isArray(r)?r:r.rgb.map((x,k)=>Math.round(r.a*x+(1-r.a)*f[k]))};
const lum=c=>{const[r,g,b]=c.map(x=>{x/=255;return x<=0.03928?x/12.92:((x+0.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
const K=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05)};
const regeln=[...(MAAPP+"\n"+MQ2_CSS).matchAll(/([^{}`]+)\{([^{}]+)\}/g)].map(m=>({sel:m[1].trim().split("\n").pop(),d:m[2]})).filter(r=>/color:var\(--st-gefahr\)/.test(r.d));
for(const r of regeln){const bg=/background:var\(--st-gefahr-fl\)/.test(r.d);for(const s of ["--grund","--flaeche","--flaeche-hoch","--flaeche-tief"]){const base=rgb(sombre[s]);const fond=bg?plat(sombre["--st-gefahr-fl"],base):base;console.log(K(plat(sombre["--st-gefahr"],fond),fond).toFixed(2), s, r.sel.slice(-60));}}
