-- n°1011 (d) — périodes où planung:vertrag_kontingent_sperre_1119 a changé dans read_from (heures seules, rôle seul).
begin transaction read only;
select to_char(am at time zone 'UTC', 'YYYY-MM-DD HH24:MI"Z"') quand, rolle,
       payload->'alt'->'value'->>'planung:vertrag_kontingent_sperre_1119' avant,
       payload->'neu'->'value'->>'planung:vertrag_kontingent_sperre_1119' apres
from public.event_log
where tabelle = 'app_config' and am > now() - interval '30 days'
  and payload->'alt'->>'key' = 'read_from'
  and coalesce(payload->'alt'->'value'->>'planung:vertrag_kontingent_sperre_1119','∅')
      is distinct from coalesce(payload->'neu'->'value'->>'planung:vertrag_kontingent_sperre_1119','∅')
order by am;
rollback;
