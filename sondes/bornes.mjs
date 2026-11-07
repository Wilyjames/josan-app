import { demoSchichtenDev } from "./src/lib/demoSchichtenDev.js";
const min=s=>{const[h,m]=s.split(":").map(Number);return h*60+m};
for (const hm of ["00:05","00:20","00:45","01:10","01:40","02:10","21:50","22:20","22:40","23:10","23:50"]) {
  const j=new Date(`2026-11-07T${hm}:00+01:00`); const n=min(hm);
  const r=demoSchichtenDev(new Date(),j).map(x=>{const u=Object.values(x.acts)[0].u;const[a,b]=u.split("-");const s=min(a);let e=min(b);if(e<=s)e+=1440;const z=n<s?"vor":n<e?"waehrend":"nach";return `${x.zustand}:${u}${z===x.zustand?"":"  ✗("+z+")"}`});
  console.log(hm, r.join(" | "));
}
