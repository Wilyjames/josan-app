// usage: node perf-cmp.cjs etiq1 etiq2 ... (lit out/<etiq>-b/mesures.json)
const fs=require("fs"),S=__dirname;const med=a=>{a=[...a].sort((x,y)=>x-y);return a.length?a[Math.floor(a.length/2)]:null};
const et=process.argv.slice(2);const D={};for(const e of et){try{D[e]=JSON.parse(fs.readFileSync(`${S}/out/${e}-b/mesures.json`,"utf8")).perf}catch(x){D[e]=null}}
const rows=[];const add=(k,f)=>rows.push([k,...et.map(e=>D[e]?f(D[e]):"—")]);
for(const r of ["einsatzleiter","mitarbeiter"]){const g=(d)=>d.filter(x=>x.rolle===r);
 add(r+" login→prêt ms",d=>med(g(d).map(x=>x.loginBisFertig)));
 add(r+" ouverture→formulaire ms",d=>med(g(d).map(x=>x.gotoBisForm)));
 add(r+" login→réseau calme ms",d=>med(g(d).map(x=>x.loginBisRuhe)));
 add(r+" REST jusqu'à prêt",d=>med(g(d).map(x=>x.restBisFertig)));
 add(r+" REST jusqu'à calme (5 s)",d=>med(g(d).map(x=>x.restBisRuhe)));
 add(r+" tas JS Mo",d=>med(g(d).map(x=>x.start.heapMB)));
 add(r+" JS fichiers démarrage",d=>med(g(d).map(x=>x.start.jsAnzahl)));
 add(r+" JS Ko démarrage",d=>med(g(d).map(x=>x.start.jsKB)));
 add(r+" CSS Ko",d=>med(g(d).map(x=>x.start.cssKB)));
 add(r+" tâches>200 démarrage",d=>med(g(d).map(x=>x.start.lt200)));
 add(r+" tâche max ms démarrage",d=>med(g(d).map(x=>x.start.ltMax)));
 add(r+" somme tâches ms démarrage",d=>med(g(d).map(x=>x.start.ltSumme)));
 const vs=[...new Set(et.flatMap(e=>D[e]?g(D[e]).flatMap(x=>x.views.map(v=>v.v)):[]))];
 for(const v of vs){const gv=d=>g(d).map(x=>x.views.find(y=>y.v===v)).filter(Boolean);
  add(`${r} → ${v} REST`,d=>med(gv(d).map(x=>x.rest)));add(`${r} → ${v} réseau calme ms`,d=>med(gv(d).map(x=>x.restRuheMs)));add(`${r} → ${v} JS fichiers cumulés`,d=>med(gv(d).map(x=>x.jsAnzahl)));add(`${r} → ${v} JS Ko cumulé`,d=>med(gv(d).map(x=>x.jsKB)));
  add(`${r} → ${v} tâches>200`,d=>med(gv(d).map(x=>x.lt200)));add(`${r} → ${v} tâche max ms`,d=>med(gv(d).map(x=>x.ltMax)));add(`${r} → ${v} somme tâches ms`,d=>med(gv(d).map(x=>x.ltSumme)));
  add(`${r} → ${v} navigation`,d=>(gv(d)[0]||{}).ok);}}
console.log("| mesure (médiane de 3) | "+et.join(" | ")+" |\n|---|"+et.map(()=>"---").join("|")+"|");for(const r of rows)console.log("| "+r.join(" | ")+" |");
for(const e of et)if(D[e]){const t=D[e].filter(x=>x.lauf===0);for(const x of t)console.log(`\n${e} ${x.rolle} lectures démarrage (tour 0) : `+x.restTabellen.slice(0,15).map(([k,n])=>`${k}×${n}`).join(", "))}
