const [ref, sql] = process.argv.slice(2);
const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {method:'POST', headers:{Authorization:`Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`,'Content-Type':'application/json'}, body: JSON.stringify({query: sql})});
console.log(r.status, (await r.text()).slice(0,3000));
