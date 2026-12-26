// nur Namen : ob die zwei Einträge der KI da sind, und ob die Funktion ausgerollt ist. Nie ein Wert.
const t=process.env.SUPABASE_ACCESS_TOKEN; for(const r of ["sbiwnyrmfroabvnbjslj","uvtruhrykxkvjutbzkup"]){const h={authorization:"Bearer "+t};
const s=await(await fetch(`https://api.supabase.com/v1/projects/${r}/secrets`,{headers:h})).json(); const f=await(await fetch(`https://api.supabase.com/v1/projects/${r}/functions`,{headers:h})).json();
console.log(r,"CLOUDFLARE_ACCOUNT_ID",Array.isArray(s)&&s.some(x=>x.name==="CLOUDFLARE_ACCOUNT_ID"),"CLOUDFLARE_AI_TOKEN",Array.isArray(s)&&s.some(x=>x.name==="CLOUDFLARE_AI_TOKEN"),"Funktion",Array.isArray(f)?f.filter(x=>x.slug==="assistent-ki").map(x=>x.status+" v"+x.version).join():JSON.stringify(f).slice(0,120));}
