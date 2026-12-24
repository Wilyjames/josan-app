import fs from "fs";const X="/tmp/claude-0/s/329157805499/scratchpad/v/aus/";const n=process.argv[2];const [a,b]=["alt","neu"].map(w=>JSON.parse(fs.readFileSync(X+n+"-"+w+".json")));
const N=(t)=>t.replace(/\d\d:\d\d/g,"hh:mm").replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f-]{22}/g,"UUID").replace(/[\p{Extended_Pictographic}\uFE0F]/gu,"").replace(/(\d\d\.\d\d)\.(20)?26/g,"$1.JJ").replace(/\s+/g," ").trim();
const M=(d)=>{const m=new Map();for(const [tag,y,x,t] of d.elemente){const k=N(t);if(k&&!m.has(k))m.set(k,[tag,y,x])}return m};const A=M(a),B=M(b);
const T=new Set(b.text.map(N)),TA=new Set(a.text.map(N)),TT=[...T].join(" ¦ ");
console.log("=====",n,"höhe",a.hoehe,"→",b.hoehe);
for(const [k,[t,y]] of A)if(!B.has(k))console.log("  WEG  ",t,y,k,T.has(k)?"(Text noch da)":TT.includes(k)?"(im Text)":"");
for(const [k,[t,y]] of B)if(!A.has(k))console.log("  NEU  ",t,y,k);
for(const [k,[t,y]] of A)if(B.has(k)&&Math.abs(B.get(k)[1]-y)>60&&t!=="label")console.log("  ZIEHT",t,y,"→",B.get(k)[1],k);
const w=a.text.map(N).filter(x=>!T.has(x)),z=b.text.map(N).filter(x=>!TA.has(x));console.log("  Text weg:",[...new Set(w)].join(" | ").slice(0,+process.env.L||1500));console.log("  Text neu:",[...new Set(z)].join(" | ").slice(0,+process.env.L||1500));
