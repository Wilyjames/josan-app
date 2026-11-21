// contrastes plausibles : calculé ET pixel sous le seuil (ou calcul impossible), regroupés par sélecteur. node rap3.js mesures.json
const a=JSON.parse(require("fs").readFileSync(process.argv[2]));const o={};
for(const [k,v] of Object.entries(a))for(const t of ["light","dark"])for(const p of ((v[t]||{}).contraste||[])){ if(p.dis||p.pix<=1.05||/side|av$|empty-ic/.test(p.s))continue; const gros=p.px>=24||(p.px>=18.66&&p.fw>=700), seuil=gros?3:4.5; if(p.ratio!=null&&p.ratio>=seuil)continue; if(p.ratio==null&&process.argv[3]!=="tout")continue;
  const key=t+" "+p.s.slice(0,46); const e=(o[key]=o[key]||{n:0,st:new Set(),pix:p.pix,calc:p.ratio,fg:p.fg,bg:p.bg,px:p.px,fw:p.fw,txt:p.n}); e.n++; e.st.add(k); }
for(const [k,v] of Object.entries(o).sort((x,y)=>x[1].pix-y[1].pix))console.log(k,`pix=${v.pix} calc=${v.calc} ${v.px}/${v.fw} ${v.fg} sur ${v.bg} ×${v.n} «${v.txt.slice(0,22)}»`,[...v.st].slice(0,3).join(","));
