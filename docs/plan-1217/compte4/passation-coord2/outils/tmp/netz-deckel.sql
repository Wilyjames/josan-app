select 'konfig' as was, key as k, left(regexp_replace(value::text,'[A-Za-zÄÖÜäöüß]+@[^ "]+','…','g'),400) as v from public.app_config where key ilike '%netz%' or key ilike '%motor%' limit 12
