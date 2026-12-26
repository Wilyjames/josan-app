const S=process.env.S,fs=await import("fs");const m=(w,p)=>import(`${S}/${w}/src/modules/assistent/${p}`);
const V=[];for(const w of ["wt0","wt7"])V.push([await m(w,"notfall1225.js"),await m(w,"voll1224/gefahrLage1226.js").catch(()=>({gefahrHoeren:()=>null}))]);
const D=S+"/wt5/src/__tests__/wily-saetze-1225/";let n=0;
for(const f of fs.readdirSync(D).filter(x=>x.endsWith(".js")&&!x.includes(".test."))){const l=(await import(D+f)).default;if(!Array.isArray(l))continue;
for(const [d,s,z] of l){n++;const r=/^(ma|mitarbeiter|)$/.test(d||"")?null:d;const a=V.map(([A,G])=>A.notfallStufe(s)>0?"U":G.gefahrHoeren(s,{rolle:r})?"G":"0");if(a[0]!==a[1])console.log(f,a.join(">"),d,"|",s,"|",z)}}
console.log(n)
