select case when key ~ '^plan:week:' then 'plan:week:*' when key ~ '^state:[a-z0-9_-]+:' then 'state:' || split_part(key, ':', 2) || ':*'
            when key ~ '^(state|app):[a-z0-9_-]+$' then key else split_part(key, ':', 1) || ':*' end familie,
       count(*) n, pg_size_pretty(sum(octet_length(value))) text, max(updated_at)::date derniere
  from public.app_state where key !~ '^(file|foto):' group by 1 order by sum(octet_length(value)) desc nulls last limit 10