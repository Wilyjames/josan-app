// rapport serré : hors menu latéral fermé, hors « couverts » ; node rap2.js mesures.json [K]
const a=JSON.parse(require("fs").readFileSync(process.argv[2]));const seen=new Set();const K=process.argv[3]==="K";
for(const [k,v] of Object.entries(a)){ const L=[];
 for(const t of ["light","dark"]){ const m=v[t]; if(!m)continue;
  if(m.hScroll>0) L.push(`  H ${t} hScroll=${m.hScroll}`);
  if(!K){
  for(const p of m.dehors){if(p.clip||p.r<=0||/side|wm-inhalt-liste/.test(p.s))continue;const key="D"+p.s+p.n; if(seen.has(key))continue; seen.add(key); L.push(`  D ${t} ${p.l}..${p.r} ${p.s.slice(0,60)} «${p.n}»`);}
  for(const p of m.petits){ if(p.w>=43.5&&p.h>=43.5)continue; const key="P"+p.s+p.n; if(seen.has(key))continue; seen.add(key); L.push(`  P ${p.w}x${p.h} ${p.s.slice(0,70)} «${p.n}»`);}
  for(const p of (m.ecrases||[])){const key='E'+p.s+p.n; if(seen.has(key))continue; seen.add(key); L.push(`  E ${p.w}x${p.h} ${p.s.slice(0,60)} «${p.n}»`);}
  for(const p of m.coupes){const key="C"+p.s+p.n; if(seen.has(key))continue; seen.add(key); L.push(`  C ${p.s.slice(0,50)} «${p.n}» ${p.sw?("w "+p.sw+">"+p.cw):("h "+p.sh+">"+p.ch)}`);}
  } else for(const p of m.contraste){ if(p.dis)continue; const key="K"+t+p.s; if(seen.has(key))continue; seen.add(key); L.push(`  K ${t} pix=${p.pix} calc=${p.ratio} ${p.px}px/${p.fw} ${p.pfg} / ${p.pbg} ${p.s.slice(0,50)} «${p.n}»`);}
 }
 if(L.length){console.log("==",k,(v.nom||"").slice(0,30));console.log(L.join("\n"));}}
