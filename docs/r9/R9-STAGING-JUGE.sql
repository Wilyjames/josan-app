-- =============================================================================
--  R9 · HF5 — JUGE SERVEUR DE « PLAN SENDEN » AU STAGING (17.11.2026, M6.DIAG)
--  Pour M6, qui le lance lui-même. Aucune fenêtre n'ouvre le staging.
--
--  CE QUE CE SCRIPT FAIT : tout tient dans UNE transaction terminée par
--  ROLLBACK. Rien ne reste. NE REMPLACE PAS LE ROLLBACK PAR UN COMMIT.
--   A. Lecture de la carte (en propriétaire) : read_from (les 3 clés),
--      kv_spiegel.wa, les lignes app_state_lese_rest des clés de l'envoi,
--      le profil (role, drole — aucun nom) du compte choisi.
--   B. Sous les claims du compte Disposition (role authenticated) : pour
--      chaque clé que « Plan senden » lit ou écrit (relevé du banc
--      r9-plan-senden-mae-hf5-pglite) : app_state_lesbar / app_state_schreibbar,
--      puis l'ÉCRITURE elle-même, avec le verbe du client (UPDATE sous RLS,
--      INSERT si la ligne manque), et un écart réaliste :
--        state:wa_ohne : + « <semaine>_r9 sonde » (comme la liste des orphelines)
--        state:wa      : + « <semaine>_r9 sonde » = maintenant (heure d'envoi)
--        state:msgs    : + une Mitteilung « r9-sonde »
--        state:notifv2, plan:week:<semaine> : réécrits à l'identique
--      Chaque écriture est jugée dans son propre sous-bloc : un refus est
--      noté (code SQLSTATE + message), il n'arrête pas les autres.
--   C. Le tableau des verdicts, PUIS rollback.
--
--  DEUX LIGNES À REMPLIR (et rien d'autre) :
--    r9.sub   = l'UUID du compte Disposition qui envoie le plan (auth.users.id)
--    r9.woche = une semaine qui existe au staging, forme « 23.11-29.11.26 »
--
--  LECTURE DU RÉSULTAT : tout est « ok » → le serveur laisse passer l'envoi
--  sous cette carte. Un « REFUS » sur state:wa_ohne ou state:wa = la cause du
--  « Versand unvollständig » (planSenden.js:891/905 sur hf/1117).
--  Ce script est rejoué sur PGlite par le banc (vert avec 20261116140100,
--  rouge sans) : src/__tests__/r9-hf5/r9-plan-senden-mae-hf5-pglite.test.js.
-- =============================================================================
begin;

select set_config('r9.sub',   '00000000-0000-0000-0000-000000000000', true);   -- ← UUID du compte Disposition
select set_config('r9.woche', '23.11-29.11.26', true);                         -- ← semaine existante

create temp table r9_urteil (n serial, teil text, key text, ergebnis text, detail text) on commit drop;
grant all on r9_urteil to authenticated;
grant usage, select on sequence r9_urteil_n_seq to authenticated;

-- A. la carte (propriétaire)
insert into r9_urteil (teil, key, ergebnis, detail)
select 'A carte', k, coalesce((select value ->> k from public.app_config where key = 'read_from'), '(absente = AUS)'), 'read_from'
  from unnest(array['app_state.lesbar_ohne_else', 'mae:client', 'plan:nicht_gesendet_plan_am']) k;
insert into r9_urteil (teil, key, ergebnis, detail)
select 'A carte', 'kv_spiegel.wa', coalesce((select value ->> 'wa' from public.app_config where key = 'kv_spiegel'), '(absente)'), 'kv_spiegel';
insert into r9_urteil (teil, key, ergebnis, detail)
select 'A lese_rest', k, coalesce((select permission from public.app_state_lese_rest where muster = k), '(pas de ligne)'),
       case when to_regclass('public.app_state_lese_rest') is null then 'table absente' else 'app_state_lese_rest' end
  from unnest(array['state:wa', 'state:wa_ohne', 'state:msgs', 'state:notifv2', 'plan:week:*', 'state:eventlog']) k;
insert into r9_urteil (teil, key, ergebnis, detail)
select 'A profil', current_setting('r9.sub'), coalesce((select p.role || ' / ' || coalesce(p.drole, '-') from public.profiles p
       where p.id = current_setting('r9.sub')::uuid), '(compte introuvable)'), 'role / drole';

-- B. sous les claims du compte Disposition
select set_config('request.jwt.claims', json_build_object('sub', current_setting('r9.sub'), 'role', 'authenticated')::text, true);
set local role authenticated;

insert into r9_urteil (teil, key, ergebnis, detail)
select 'B juge', k,
       (case when public.app_state_lesbar(k) then 'L' else '-' end) || (case when public.app_state_schreibbar(k) then 'S' else '-' end),
       'app_state_lesbar / app_state_schreibbar'
  from unnest(array['state:wa', 'state:wa_ohne', 'state:msgs', 'state:notifv2', 'plan:week:' || current_setting('r9.woche'),
                    'state:eventlog', 'state:antraege', 'state:verwaltung', 'state:conf']) k;

do $r9$
declare
  w text := current_setting('r9.woche');
  sonde text := w || '_r9 sonde';
  k text; neu jsonb; n int;
  typ text := (select format_type(a.atttypid, a.atttypmod) from pg_attribute a
               where a.attrelid = 'public.app_state'::regclass and a.attname = 'value');   -- text ou jsonb selon la base
begin
  foreach k in array array['state:wa_ohne', 'state:wa', 'state:msgs', 'state:notifv2', 'plan:week:' || w] loop
    begin
      select case k
        when 'state:wa_ohne' then coalesce(a.value::jsonb, '{}'::jsonb) || jsonb_build_object(sonde, '')
        when 'state:wa'      then coalesce(a.value::jsonb, '{}'::jsonb) || jsonb_build_object(sonde, to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))
        when 'state:msgs'    then coalesce(a.value::jsonb, '[]'::jsonb) || jsonb_build_array(jsonb_build_object('id', 'r9-sonde', 'maId', 'r9-sonde',
                                   'name', 'R9 Sonde', 'from', 'dispo', 'topic', 'allgemein', 'text', 'R9', 'ts', now(), 'rd', true, 'rm', false))
        else a.value::jsonb end
        into neu from public.app_state a where a.key = k;
      if not found then
        if k like 'plan:week:%' or k = 'state:notifv2' then
          insert into r9_urteil (teil, key, ergebnis, detail) values ('B écriture', k, 'ligne absente ou illisible', 'rien écrit (réécriture à l''identique impossible)');
          continue;
        end if;
        neu := case k when 'state:msgs' then '[]'::jsonb else jsonb_build_object(sonde, '') end;
        execute format('insert into public.app_state (key, value) values ($1, $2::text::%s)', typ) using k, neu;
        insert into r9_urteil (teil, key, ergebnis, detail) values ('B écriture', k, 'ok', 'INSERT (ligne absente ou illisible)');
      else
        execute format('update public.app_state set value = $1::text::%s where key = $2', typ) using neu, k;
        get diagnostics n = row_count;
        insert into r9_urteil (teil, key, ergebnis, detail)
        values ('B écriture', k, case when n = 1 then 'ok' else 'REFUS' end, case when n = 1 then 'UPDATE 1 ligne' else 'UPDATE 0 ligne (RLS)' end);
      end if;
    exception when others then
      insert into r9_urteil (teil, key, ergebnis, detail) values ('B écriture', k, 'REFUS', sqlstate || ' ' || left(sqlerrm, 200));
    end;
  end loop;
end
$r9$;

reset role;

-- C. le verdict, puis RIEN ne reste
select teil, key, ergebnis, detail from r9_urteil order by n;
rollback;
