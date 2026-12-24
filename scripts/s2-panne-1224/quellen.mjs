process.env.BANK_TMP="/tmp/claude-0/s/329157805499/scratchpad/bank-panne";process.env.TZ="Europe/Berlin";
const {bankStarten}=await import("/tmp/claude-0/s/329157805499/scratchpad/neu/scripts/planspiel-abnahme-1222/bank.mjs");const bank=await bankStarten({karte:"/tmp/claude-0/s/329157805499/scratchpad/v/neuk.tsv",dist:"/tmp/claude-0/s/329157805499/scratchpad/bank-panne/dist"});
const m=new Map();let wo="start";
const s=await bank.sitzung({drole:"chefin",breite:1440,planspiel:false,stoerung:(p,me,u)=>{const q=u.slice(u.indexOf(p)+p.length).slice(0,260);const k=me+" "+p+" "+q;if(!m.has(k))m.set(k,wo);return false}});
for(const o of ["unterkunft","fahrgemeinschaft","dokumente","medizinisch","schulungen","urlaubverw","abwesenheiten","notation","stamm"]){wo=o;await s.geh("/"+o);await s.ruhig(9000,1200)}
for(const [k,v] of m)console.log(v,"|",k.replace(/\s+/g," ").slice(0,330));
await bank.zu();process.exit(0)
