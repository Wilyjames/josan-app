import fs from "node:fs";
process.env.VITEST ??= "true";
const R=process.env.ARBRE||"/home/user/josan-app";
const m=await import(R+"/vite.config.js"); let c=m.default; if(typeof c==="function") c=await c({mode:"test",command:"serve"});
const weg=new Set([...JSON.parse(fs.readFileSync(R+"/scripts/pglite-ausschluss-1219.json")).pfade,...JSON.parse(fs.readFileSync(R+"/scripts/serveur-ausschluss-1219.json")).pfade]);
const f=(l)=>(l||[]).filter((x)=>!weg.has(x));
c.root=R; c.test.exclude=f(c.test.exclude); c.test.projects=undefined;
export default c;
