select e.aktion, count(*) as nombre from public.event_log e
 where e.am > now() - interval '30 days' and e.akteur is not null and coalesce(e.demo, false) is false and e.aktion ~ '^[a-z0-9_:.-]{2,60}$' and e.aktion !~ '(lohn|gehalt|stundensatz)'
 group by 1 order by 2 desc, 1 limit 40