const a = await import(process.argv[2]); const b = await import(process.argv[3]);
const base = ["0171 1234567","(0171) 1234567","( 0171) 1234567","(-0171) 1234567","(/0171) 1234567","(.0171)1234567","( )0171 1234567","()0171 1234567","() 0171 1234567","(0049 171) 1234567","(+49 171) 1234567","+49 (0) 171 1234567","(0)171 1234567","(0) 171 1234567","((0171) 1234567","(0171)) 1234567","(  0171 ) 1234567","(\t0171) 1234567"];
// fuzz
const al = "0123456789 ()+-/.";
let diff = 0, n = 0; const ex = [];
for (const s of base) { const x = a.anrufHref(s), y = b.anrufHref(s); console.log(JSON.stringify(s), "|", x, "|", y, x===y?"":"  <== DIFF"); }
let seed = 7; const r = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
for (let i = 0; i < 300000; i++) { let s = "(" ; const L = 3 + Math.floor(r()*14); for (let j=0;j<L;j++) s += al[Math.floor(r()*al.length)]; s += r()<.5 ? ") 1234567" : "1234567"; n++; const x=a.anrufHref(s), y=b.anrufHref(s); if (x!==y){diff++; if(!(y==="" && /^\(\s*\)/.test(s))) ex.push([s,x,y]);} }
console.log("fuzz", n, "diff", diff); for (const e of ex) console.log(JSON.stringify(e));
