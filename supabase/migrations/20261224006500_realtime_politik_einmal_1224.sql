-- =============================================================================
-- 20261224006500 · SRV2 (24.12.2026, compte 4), audit V6 — LES RÈGLES DU DIRECT (realtime.messages) DEMANDENT LE COMPTE UNE FOIS PAR LECTURE.
-- ÉCRITE SEULEMENT : COORD la pose. AUCUN DROIT NE CHANGE.
--
-- CONSTAT : six règles de realtime.messages appellent leur fonction (compte, droit sur le canal) pour chaque ligne lue, alors que la réponse ne dépend que
--   du compte et du canal, donc jamais de la ligne.
-- CORRECTIF : la même fonction, demandée une fois par lecture. Canal, sorte de message et droit restent ceux d'hier.
-- GARDE : si une règle n'est pas celle attendue, la migration s'arrête et rien ne change. Une règle ou une table absente est passée. Rejouable.
-- INVERSE : supabase/rollback/20261224006500_realtime_politik_einmal_1224_inverse.sql
-- BANC : src/__tests__/audit-serveur-1224/realtime-politik-einmal-pglite.test.js
-- =============================================================================
do $do$
declare
  r record; v_ist text;
begin
  if to_regclass('realtime.messages') is null then return; end if;
  for r in select * from (values
    ('dispo_praesenz_lesen', 'using', $q$((( SELECT realtime.topic() AS topic) = 'dispo-praesenz'::text) AND (extension = 'presence'::text) AND dispo_praesenz_kanal_darf())$q$,
     $q$(select realtime.topic()) = 'dispo-praesenz' and extension = 'presence' and (select public.dispo_praesenz_kanal_darf())$q$,
     $q$((( SELECT realtime.topic() AS topic) = 'dispo-praesenz'::text) AND (extension = 'presence'::text) AND ( SELECT dispo_praesenz_kanal_darf() AS dispo_praesenz_kanal_darf))$q$),
    ('dispo_praesenz_senden', 'with check', $q$((( SELECT realtime.topic() AS topic) = 'dispo-praesenz'::text) AND (extension = 'presence'::text) AND dispo_praesenz_kanal_darf())$q$,
     $q$(select realtime.topic()) = 'dispo-praesenz' and extension = 'presence' and (select public.dispo_praesenz_kanal_darf())$q$,
     $q$((( SELECT realtime.topic() AS topic) = 'dispo-praesenz'::text) AND (extension = 'presence'::text) AND ( SELECT dispo_praesenz_kanal_darf() AS dispo_praesenz_kanal_darf))$q$),
    ('dispo_praesenz_broadcast_lesen', 'using', $q$((( SELECT realtime.topic() AS topic) = 'dispo-praesenz'::text) AND (extension = 'broadcast'::text) AND dispo_praesenz_broadcast_darf())$q$,
     $q$(select realtime.topic()) = 'dispo-praesenz' and extension = 'broadcast' and (select public.dispo_praesenz_broadcast_darf())$q$,
     $q$((( SELECT realtime.topic() AS topic) = 'dispo-praesenz'::text) AND (extension = 'broadcast'::text) AND ( SELECT dispo_praesenz_broadcast_darf() AS dispo_praesenz_broadcast_darf))$q$),
    ('dispo_praesenz_broadcast_senden', 'with check', $q$((( SELECT realtime.topic() AS topic) = 'dispo-praesenz'::text) AND (extension = 'broadcast'::text) AND dispo_praesenz_broadcast_darf())$q$,
     $q$(select realtime.topic()) = 'dispo-praesenz' and extension = 'broadcast' and (select public.dispo_praesenz_broadcast_darf())$q$,
     $q$((( SELECT realtime.topic() AS topic) = 'dispo-praesenz'::text) AND (extension = 'broadcast'::text) AND ( SELECT dispo_praesenz_broadcast_darf() AS dispo_praesenz_broadcast_darf))$q$),
    ('zwilling_echtzeit_lesen', 'using', $q$((extension = 'broadcast'::text) AND (( SELECT realtime.topic() AS topic) = 'zwilling'::text) AND (auth.uid() IS NOT NULL))$q$,
     $q$extension = 'broadcast' and (select realtime.topic()) = 'zwilling' and (select auth.uid()) is not null$q$,
     $q$((extension = 'broadcast'::text) AND (( SELECT realtime.topic() AS topic) = 'zwilling'::text) AND (( SELECT auth.uid() AS uid) IS NOT NULL))$q$),
    ('ext04_kanal_lesen', 'using', $q$((extension = 'broadcast'::text) AND realtime_thema_lesbar(( SELECT realtime.topic() AS topic)))$q$,
     $q$extension = 'broadcast' and (select public.realtime_thema_lesbar((select realtime.topic())))$q$,
     $q$((extension = 'broadcast'::text) AND ( SELECT realtime_thema_lesbar(( SELECT realtime.topic() AS topic)) AS realtime_thema_lesbar))$q$)
  ) w(n, art, alt, neu, fertig) loop
    select replace(coalesce(pg_get_expr(p.polqual, p.polrelid), pg_get_expr(p.polwithcheck, p.polrelid)), 'public.', '') into v_ist
      from pg_catalog.pg_policy p where p.polrelid = to_regclass('realtime.messages') and p.polname = r.n and p.polpermissive;
    if v_ist is null or v_ist = r.fertig then continue; end if;   -- absente, ou déjà posée
    if v_ist <> r.alt then
      raise exception '20261224006500 : die Regel % von realtime.messages ist nicht die erwartete (%), nichts geändert', r.n, v_ist;
    end if;
    execute format('alter policy %I on realtime.messages %s (%s)', r.n, r.art, r.neu);
  end loop;
end
$do$;
