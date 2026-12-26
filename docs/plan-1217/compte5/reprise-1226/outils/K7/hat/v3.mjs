import fs from "node:fs";import {oeffnen,K} from "./frisch.mjs";const [,,drole="chefin",br="390",weg="/lage"]=process.argv;const {p,zahl,regeln}=await oeffnen({drole,breite:+br,weg});
// der ganze Verbund links von :has, ohne Klammern : benannte Rahmen
const hoch=/(^|[\s,(>])(html|body|:root|\.app-bg|\.shell|\.main|\.content|\.maapp|\.macontent|:is\(\.content, \.macontent\))((\.[\w-]+|\[[^\]]*\]|:not\([^)]*\)|:not\(:has\((?:[^()]|\([^()]*\))*\)\)|:has\((?:[^()]|\([^()]*\))*\)))*?(:not\()?:has\(/;
const H=regeln.map((t,i)=>hoch.test(t)?i:-1).filter(i=>i>=0);const z=async(n,l)=>{const r=await zahl(l);console.log(n,l.length,r.n,JSON.stringify(r.wer).slice(0,260));return r;};
await z("nichts",[]);const r0=await z("alle",regeln.map((_,i)=>i));const r1=await z("rahmen",H);
// wer noch ? Rest halbieren : welche bleiben teuer
const ziel=r0.n+60;let weg_=[...H];const rest=regeln.map((_,i)=>i).filter(i=>!H.includes(i));
let gut=regeln.map((_,i)=>i);const schuld=[];// gut = stumm ; wir schalten rest zurück
const gib=async(l)=>{const S=new Set(l),pr=gut.filter(i=>!S.has(i));const n=(await zahl(pr)).n;if(n<=ziel){gut=pr;return;}if(l.length===1){schuld.push([n,l[0]]);return;}const h=l.length>>1;await gib(l.slice(0,h));await gib(l.slice(h));};
if(r1.n>ziel)await gib(rest);schuld.forEach(([n,i])=>console.log("SCHULD",n,regeln[i].replace(/\s+/g," ").slice(0,300)));if(schuld.length)await z("rahmen+schuld",[...H,...schuld.map(x=>x[1])]);
fs.writeFileSync(`${K}/has/v3-${drole}-${br}.json`,JSON.stringify({H:H.map(i=>regeln[i]),schuld:schuld.map(x=>regeln[x[1]])}));process.exit(0);
