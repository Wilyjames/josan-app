const fs=require("fs");
const all=fs.readFileSync(process.env.S+"/funcs.sql","utf8");
const a=all.indexOf("CREATE OR REPLACE FUNCTION public.app_state_feld_projizieren(");
let def=all.slice(a, all.indexOf("\n-- ######", a)).trimEnd();
function flicken(def){const i=def.indexOf("if v_p = 'karte' then");let kopf=def.slice(0,i),karte=def.slice(i);
const ers=(s,x,y)=>{if(!s.includes(x))throw new Error(x);return s.split(x).join(y)};
kopf=ers(kopf,"  v_cur    int;\n","  v_cur    int;\n  v_ks     text[] := '{}';\n  v_vs     jsonb[] := '{}';\n");
karte=ers(karte,"v_out := v_out || jsonb_build_object(v_k, p_neu -> v_k);","v_ks := array_append(v_ks, v_k); v_vs := array_append(v_vs, p_neu -> v_k);");
karte=ers(karte,"v_out := v_out || jsonb_build_object(v_k, p_alt -> v_k);","v_ks := array_append(v_ks, v_k); v_vs := array_append(v_vs, p_alt -> v_k);");
karte=ers(karte,"if v_r is not null then v_out := v_out || jsonb_build_object(v_k, v_r); end if;","if v_r is not null then v_ks := array_append(v_ks, v_k); v_vs := array_append(v_vs, v_r); end if;");
karte=ers(karte,"    if p_neu is null and v_out = '{}'::jsonb then return null; end if;","    v_out := coalesce((select jsonb_object_agg(t.k, t.v) from unnest(v_ks, v_vs) as t(k, v)), '{}'::jsonb);\n    if p_neu is null and v_out = '{}'::jsonb then return null; end if;");
return kopf+karte;}
const head=fs.readFileSync(process.env.S+"/head421200.sql","utf8");
fs.writeFileSync("supabase/migrations/20261111421200_s_chantier_feldprojektion_karte_linear.sql", head+flicken(def)+";\n");
