await sql(`select public.kv_spiegel_angleichen('fuelreq',true)`); await sql(`update public.app_config set value=value||'{"fuelreq":"an"}'::jsonb where key='kv_spiegel'`);
log(JSON.stringify(await sql(`select public.kraftstoff_lexoffice_name('w-b-3') n`)).replace(/"n":"(.).*"/,'"n":"$1…"'));
for(let i=0;i<12;i++) await sql(`insert into public.app_state(key,value) select 'file:w-'||$1||'-zuschnitt', value from public.app_state where key='file:w-9-zuschnitt' on conflict do nothing`,[String(i)]);
