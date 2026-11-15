const r=require(process.argv[2]);
for(const ph of ["ouverture","wochenplan"]){const l=r.appels.filter(a=>a.phase===ph).sort((a,b)=>a.debut-b.debut);
 // plus longue chaîne d'appels sans chevauchement (= allers-retours en série sur le chemin)
 const dp=l.map(()=>1);for(let i=0;i<l.length;i++)for(let j=0;j<i;j++)if(l[j].debut+l[j].ms<=l[i].debut)dp[i]=Math.max(dp[i],dp[j]+1);
 let busy=0,end=-1;for(const a of l){const s=Math.max(a.debut,end),e=a.debut+a.ms;if(e>s){busy+=e-s;end=Math.max(end,e)}}
 console.log(`\n=== ${ph}: ${l.length} appels · chaîne série max ${Math.max(0,...dp)} allers · réseau occupé ${busy} ms`);
 for(const a of l)if(/app_state|kv_|plan_wochen/.test(a.was))console.log(String(a.debut).padStart(6),String(a.ms).padStart(5),a.m,a.was,a.cles.slice(0,110));
}
