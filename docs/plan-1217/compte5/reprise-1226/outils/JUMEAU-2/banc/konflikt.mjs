import fs from "fs";
const f1="src/lib/assistent/wissen/fragen/leser/index.js", f2="src/modules/assistent/unterwegs.js";
const re=/<<<<<<< HEAD\n([\s\S]*?)=======\n([\s\S]*?)>>>>>>> [^\n]*\n/;
let a=fs.readFileSync(f1,"utf8"); a=a.replace(re,(_,h,t)=>t.replace("...SMART, ","...SMART, ...ZWILLING, ")); fs.writeFileSync(f1,a);
let b=fs.readFileSync(f2,"utf8"); b=b.replace(re,(_,h,t)=>t.replace("q.length > 400) return null","q.length > 400 || SACHE_FRAGE.test(q)) return null")); fs.writeFileSync(f2,b);
