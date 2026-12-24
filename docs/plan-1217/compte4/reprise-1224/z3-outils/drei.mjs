import fs from "node:fs";const c={};
for(const f of fs.readdirSync(".").filter(f=>/^ng-n2-.*json$/.test(f))){const w=f.slice(6,-5);const rd=l=>JSON.parse(fs.readFileSync(`ng-${l}-${w}.json`)).filter(x=>!/^(assistent|lage|mein_zwilling)$/.test(x.v)&&!/^menue-ordnung/.test(x.anker));
 const key=x=>x.v+"|"+x.anker+"|"+x.t.replace(/[\d.,:]+/g,"#");const n={};for(const x of rd("n2"))n[key(x)]=(n[key(x)]||0)+1;
 for(const x of rd("vor")){const k=key(x);if(n[k]){n[k]--;continue;}const g=x.anker.split("|")[0]+" | "+x.t.replace(/[\d.,:]+/g,"#").slice(0,90);(c[g]=c[g]||{n:0,v:new Set,w:new Set});c[g].n++;c[g].v.add(x.v);c[g].w.add(w);}}
let s=0;for(const[k,o]of Object.entries(c).sort((a,b)=>b[1].n-a[1].n)){s+=o.n;console.log(o.n,k,"·",[...o.v].slice(0,4).join(","),"·",o.w.size,"p");}console.log(s);
