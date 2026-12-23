G.W="21.12-27.12.26"; G.BH=w=>w.blocks.find(b=>(b.t||[]).includes("Beispielhausen Bf"));
G.woche=async()=>(await q("select wert from (select value wert from public.app_state where key=$1) x",["plan:week:"+G.W])).map(r=>typeof r.wert==="string"?JSON.parse(r.wert):r.wert)[0];
G.tab=async(tag=G.W)=>{const m=KONTEN.find(k=>k.drole==="master");return (await bank.als(m.id,"select public.plan_woche_lesen($1) r",[tag]))[0].r.woche;};
log("publiziert",bank.publiziert.length,bank.publiziert.join(" "));
log("Kanäle A",[...a.kanaele].map(([t,k])=>t+"("+k.pg.map(c=>c.table)+")")); log("Kanäle B",[...b.kanaele].map(([t,k])=>t+"("+k.pg.map(c=>c.table)+")"));
log("fremd",a.fremd,b.fremd,"4xx",a.http4.slice(0,4),b.http4.slice(0,4)); log("konsole",a.konsole.slice(0,5),b.konsole.slice(0,5)); log(bank.post.slice(-12));
