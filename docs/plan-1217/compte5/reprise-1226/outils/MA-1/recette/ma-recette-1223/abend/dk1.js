const O="/tmp/claude-0/s/053264261257/scratchpad/of-dok/";
for(const [w,b] of [['nacht',360],['schicht',360],['sakra',1440]]){ const n="r"+w; const s=await neu(n,w,b),p=s.page; const sag=async(x)=>{ await p.waitForTimeout(14000); const t=await p.evaluate(()=>{const z=document.body.innerText.split("\n").map(x=>x.trim()).filter(Boolean); const o=[]; z.forEach((x,i)=>{ if(/^Dokumente/.test(x)) o.push(x+" · "+z[i+1]); }); return {o, ueber:document.documentElement.scrollWidth-innerWidth, als:z[z.indexOf("ALS NÄCHSTES")+1]}; }); log(w,b,x,JSON.stringify(t)); };
 let treffer=0; s.stoerung=(x,m,g)=>{ const f=/verwaltung/i.test(g||"")&&/lesen|GET/.test(x+m); if(f) treffer++; return f; };
 await p.reload(); await p.waitForTimeout(3000); await s.geh("/ma/heute"); await sag("refusé"); log("  coupées",treffer);
 const e=p.getByText("Deine Dokumente sind gerade nicht zu sehen.").filter({visible:true}).first(); if(await e.count()){ await e.scrollIntoViewIfNeeded(); await p.screenshot({path:O+w+".png"}); }
 s.stoerung=null; await p.reload(); await p.waitForTimeout(3000); await s.geh("/ma/heute"); await sag("revenu"); await s.zu(); delete S[n]; }
