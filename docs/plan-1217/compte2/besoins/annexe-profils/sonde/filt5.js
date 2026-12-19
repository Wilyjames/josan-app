const g=require("./gegen5.json");const {out}=require("./stage5.json");const NOISE=/^(Neu|roh|stand|registrieren|an|Zeile)$/;
const prev=new Set(require("fs").readFileSync("i61.txt","utf8").split("\n").filter(Boolean));
const lines=[];for(const [k,v] of Object.entries(g)){const real=v.fremd.filter(x=>{const [f,s]=[x.replace(/\(.*$/,""),x.match(/\((\w+)\)/)[1]];return /planspiel/.test(f)||!(f==="src/legacy/App.jsx"||/Vorladen\.js$/.test(f)||NOISE.test(s))});
const r=out.find(x=>x.key==k);const e=r.endpunkte.find(e=>["view","garde","ma","dispo"].includes(e.art));
lines.push((v.gen||real.length?"B ":"A ")+k+" "+e.art+":"+(e.view||e.garde||"")+" "+e.beleg+(prev.has(k)?" [I61]":"")+" | "+(v.gen?"GEN ":"")+real.slice(0,3).join(" ").slice(0,200))}
require("fs").writeFileSync("filtre5.txt",lines.sort().join("\n"));
