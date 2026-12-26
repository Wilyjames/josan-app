// alle Satzlisten des Repos und alle Zeichenketten der Wily-Prüfstände: 67 (wt0) gegen neu
const S=process.env.S,fs=await import("fs"),cp=await import("child_process");const [T,N]=(process.env.TEIL||"0/1").split("/").map(Number);const m=(w,p)=>import(`${S}/${w}/src/modules/assistent/${p}`);
const V=[];for(const w of ["wt0",process.env.B||"wt7"])V.push([await m(w,"notfall1225.js"),await m(w,"voll1224/gefahrLage1226.js")]);
const F=cp.execSync(`find ${S}/wt0/src/__tests__ ${S}/wt0/src/modules/assistent ${S}/wt0/src/lib/assistent -name "*.tsv" -o -name "*.test.js" -o -path "*wily-saetze*" -name "*.js"`).toString().trim().split("\n");
const seen=new Map;for(const f of F){const t=fs.readFileSync(f,"utf8"),k=f.split("__tests__/").pop();if(f.endsWith(".tsv")){for(const l of t.split("\n")){const z=l.split("\t").filter(x=>/\s/.test(x)).pop();if(z)seen.has(z)||seen.set(z,k)}}else for(const x of t.matchAll(/"([^"\\\n]{8,220})"/g))if(/\p{L}\s+\p{L}/u.test(x[1])&&!/[{}=;<>]/.test(x[1]))seen.has(x[1])||seen.set(x[1],k)}
const L=[...seen].filter((_,i)=>i%N===T);const c={};for(const[s,k]of L)for(const r of [null,"chefin"]){const a=V.map(([A,G])=>A.notfallStufe(s)>0?"U":G.gefahrHoeren(s,{rolle:r})?"G":"0");if(a[0]!==a[1]&&(a[0]==="0"||a[1]==="0"))console.log(a.join(">"),r?"buero":"ma",k,"|",s.slice(0,140))}
console.error(L.length);
