const schalte=async(k,v)=>{await sql(v===null?"update public.app_config set value = value - $1::text where key='read_from'":"update public.app_config set value = value || jsonb_build_object($1::text,$2::text) where key='read_from'",v===null?[k]:[k,v])};
const text=(p,q=".content")=>p.evaluate((q)=>(document.querySelector(q)||document.body).innerText,q);
const bild=(p,n)=>p.screenshot({path:"/tmp/claude-0/s/394410623593/scratchpad/jagd/k-"+n+".png"});
