import fs from "node:fs";import {gzipSync} from "node:zlib";const S="/tmp/claude-0/s/687637655732/scratchpad/",D=S+"bank/roh/assets/";
const r=JSON.parse(fs.readFileSync(S+"decke-"+process.argv[2]+".json"));const mods=[];
for(const s of r){const n=s.url.split("/").pop();if(!/\/assets\/.*\.js$/.test(s.url)||!fs.existsSync(D+n))continue;const t=fs.readFileSync(D+n,"utf8");
 const re=/^\/\/#region (.*)$|^\/\/#endregion$/gm;let m,o=null;const reg=[];while((m=re.exec(t))){if(m[1])o={n:m[1],a:m.index};else if(o){reg.push({...o,b:m.index});o=null}}
 const min=(x)=>gzipSync(x).length;
 // peinture : fonctions exécutées
 const f=[];for(const fn of s.functions){const g=fn.ranges[0];if(g.startOffset===0&&g.endOffset>=t.length-2)continue;f.push([g.startOffset,g.endOffset,g.count,fn.functionName])}
 const roh=t.length;const gzAlle=min(t);
 for(const x of reg){const inn=f.filter(y=>y[0]>=x.a&&y[1]<=x.b),lief=inn.filter(y=>y[2]>0);
  // octets morts : fonctions au plus haut niveau jamais appelées
  let tot=0,bis=0;for(const y of inn.filter(y=>!y[2]).sort((p,q)=>p[0]-q[0]||q[1]-p[1])){if(y[0]>=bis){tot+=y[1]-y[0];bis=y[1]}}
  mods.push({c:n.replace(/-[\w-]{8}\.js$/,""),n:x.n.replace(/^src\//,""),k:x.b-x.a,z:min(t.slice(x.a,x.b)),tot,lief:lief.length,all:inn.length,ln:lief.slice(0,40).map(y=>y[3]||"?")})}
}
fs.writeFileSync(S+"mods-"+process.argv[2]+".json",JSON.stringify(mods));
const by={};for(const m of mods){const b=by[m.c]??={z:0,nie:0,nn:0,tot:0,k:0,n:0};b.n++;b.z+=m.z;b.k+=m.k;b.tot+=m.tot;if(!m.lief&&m.all){b.nie+=m.z;b.nn++}}
for(const [k,b] of Object.entries(by).sort((a,b)=>b[1].z-a[1].z).slice(0,20))console.log(k,"mod",b.n,"gz",b.z>>10,"KB · Module ohne einen Aufruf",b.nn,b.nie>>10,"KB · tote Bytes",Math.round(100*b.tot/b.k)+"%");
