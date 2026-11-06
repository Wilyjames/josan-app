import sys,re,pathlib
wt=pathlib.Path(sys.argv[1]); mid=sys.argv[2]
PS=wt/"src/modules/einsatzsteuerung/planSenden.js"; SQL=wt/"supabase/migrations/20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql"
EK=wt/"src/lib/echtzeitKarte.js"; M5=wt/"supabase/migrations/20261106150500_lauf4_wa_ohne_schluessel.sql"
M={
 "U1":(PS,'for (const [k, v] of Object.entries(ws || {})) if (!k.startsWith("ohne:")) out[k] = v;','for (const [k, v] of Object.entries(ws || {})) out[k] = v;'),
 "U2":(PS,'if (Object.keys(o).length && !(await setWaOhne((p) => ({ ...(p || {}), ...o })))) return false;','if (Object.keys(o).length) await setWaOhne((p) => ({ ...(p || {}), ...o }));'),
 "U3":(PS,'if (!ro.ok) throw new Error(','if (false) throw new Error('),
 "U4":(PS,'if (kand.length !== n) { veraltet = true; break; }','if (kand.length < n) { veraltet = true; break; }'),
 "U5":(PS,'const kand = zellen.filter((e) => `b${e.block}:t${e.tag}@${zellMaId(e)}` === g','const kand = zellen.filter((e) => `b${e.block}:t${e.tag}@` === g.replace(/@.*$/, "@")'),
 "U6":(PS,'return r.veraltet || r.gelistet.has(zellId(e)) ? null : t;','return r.gelistet.has(zellId(e)) ? null : t;'),
 "U7":(PS,'const zellEintrag = (e) => `${zellId(e)}@${zellMaId(e)}`;','const zellEintrag = (e) => `${zellId(e)}@`;'),
 "U8":(EK,'  "state:wa_ohne": [["einsatzsteuerung"]],\n',''),
 "U9":(PS,'const ws = waSicht(waState);\n  const t = new Date','const ws = waSicht(waState, {});\n  const t = new Date'),
 "Q1":(SQL,"and not exists (select 1 from veraltet v where v.wk = e.wk)","and true"),
 "Q2":(SQL,"and public.bestaetigung_trim(coalesce(c.ma_zelle, '')) = public.bestaetigung_trim(l.mid))",")"),
 "Q3":(SQL,"|| coalesce((select jsonb_object_agg('ohne:' || k, v) from jsonb_each(v_ohne) x(k, v) where jsonb_typeof(v) = 'string'), '{}'::jsonb);","|| '{}'::jsonb;"),
 "Q4":(SQL,"from jsonb_each(v_wa) x(k, v) where left(k, 5) <> 'ohne:')","from jsonb_each(v_wa) x(k, v))"),
 "Q5":(SQL,"|| '@' in ',' || coalesce(p_wa ->> ('ohne:' || e.wk), '') || ',') = 0","|| '' in ',' || coalesce(p_wa ->> ('ohne:' || e.wk), '') || ',') = 0"),
 "Q6":(SQL,"if v_ohne is not null and jsonb_typeof(v_ohne) <> 'object' then v_ohne := null; v_ohne_unlesbar := true; end if;","if v_ohne is not null and jsonb_typeof(v_ohne) <> 'object' then v_ohne := null; end if;"),
 "Q7":(M5,"('state:wa_ohne',","('state:wa_ohne_x',"),
}
f,a,b=M[mid]; s=f.read_text()
assert s.count(a)==1,(mid,s.count(a)); f.write_text(s.replace(a,b,1)); print("applied",mid)
