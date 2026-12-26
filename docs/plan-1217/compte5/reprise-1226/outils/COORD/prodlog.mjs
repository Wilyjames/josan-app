const [ref,sql,min='40']=process.argv.slice(2);
const e=new Date(),s=new Date(e-60000*+min);
const u=`https://api.supabase.com/v1/projects/${ref}/analytics/endpoints/logs?sql=${encodeURIComponent(sql)}&iso_timestamp_start=${s.toISOString()}&iso_timestamp_end=${e.toISOString()}`;
const r=await fetch(u,{headers:{Authorization:`Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`}});
const t=await r.text();try{const j=JSON.parse(t);if(j.error)console.log(r.status,JSON.stringify(j.error).slice(0,400));if(!(j.result||[]).length)console.log(r.status,t.slice(0,400));for(const x of j.result||[])console.log(JSON.stringify(x))}catch{console.log(r.status,t.slice(0,400))}
