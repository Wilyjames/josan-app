const v=await kv("state:ist");const j=typeof v==="string"?JSON.parse(v):v;const ks=Object.keys(j).filter(k=>k.startsWith("21.12-27.12.26"));for(const k of ks)delete j[k];
if(typeof v==="string")await sql("update public.app_state set value=to_jsonb($1::text) where key='state:ist'",[JSON.stringify(j)]);else await sql("update public.app_state set value=$1::jsonb where key='state:ist'",[JSON.stringify(j)]);const w=await kv("state:ist");
return ks.length+" weg "+typeof w+" "+(typeof w==="string"?w.length:Object.keys(w).length)+" "+JSON.stringify(ks.slice(0,8));
