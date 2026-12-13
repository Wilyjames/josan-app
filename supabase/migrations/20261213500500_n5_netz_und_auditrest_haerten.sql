-- =============================================================================
-- N5 · 20261213500500 · DURCISSEMENT : pg_net FERMÉ À anon / authenticated ; LE RESTE D'AUDIT DE STAGING SOUS RLS
-- (Z1, lot N5, 13.12.2026 — serveur-1213.md §3)
-- =============================================================================
-- CONSTAT (§3, base réelle) :
--  · `net` (pg_net, réglage par défaut de Supabase) : anon et authenticated ont USAGE sur le schéma, SELECT sur
--    net.http_request_queue et net._http_response, EXECUTE sur net.http_post/get/delete. Injoignable tant que `net`
--    n'est pas un schéma exposé de l'API, mais une seule case du tableau de bord suffirait à ouvrir des requêtes
--    HTTP sortantes à tout visiteur.
--  · staging seulement : public.audit_gs_glocke_gelesen sans RLS (aucun grant) : un reste d'audit.
-- POURQUOI C'EST SANS RISQUE POUR L'APPLICATION : les six fonctions du dépôt qui appellent net.http_* sont toutes
--  SECURITY DEFINER (kraftstoff_lexoffice_abgleichen, kraftstoff_lexoffice_ticken, ln_mail_ticken,
--  push_probe_anfordern, push_uhr_ticken, tagesbericht_netz_ticken) : elles agissent avec les droits de leur
--  propriétaire, pas avec ceux d'anon ou d'authenticated. Aucune fonction INVOKER ne touche `net` (banc ①).
--  Les fonctions Edge passent par service_role (non touché). Aucun écran ne lit `net`.
-- CE QUE FAIT LE FICHIER (aucune donnée lue ni écrite) :
--  ① REVOKE de anon et authenticated : EXECUTE sur chaque fonction net.http_*, SELECT/INSERT/UPDATE/DELETE sur
--    chaque table de `net`, USAGE sur le schéma. Les objets de `net` appartiennent à supabase_admin en prod : si
--    le rôle de migration n'a pas l'option de grant, REVOKE ne retire rien (avertissement de Postgres, pas une
--    erreur). Le fichier le DIT ensuite : un NOTICE nomme chaque droit resté ouvert (à retirer alors depuis le
--    tableau de bord, ou en vérifiant que `net` n'est pas dans les schémas exposés).
--  ② public.audit_gs_glocke_gelesen, si elle existe (staging) : RLS activée, rien pour anon / authenticated.
-- LIMITE DITE (docs/AUTOPILOT/PG-NET-LE-TROU-QUI-NE-SE-REFERME-PAS.md, mesuré en staging) : en prod, les droits de
--  `net` sont accordés à PUBLIC (=U, =X) par supabase_admin, et postgres n'est ni propriétaire ni porteur de l'option
--  de grant. Ce fichier ne retire donc RIEN en prod (Postgres l'avertit, le NOTICE ci-dessous nomme ce qui reste),
--  et il ne touche JAMAIS à PUBLIC : retirer PUBLIC couperait aussi postgres, donc push_uhr_ticken (SECURITY DEFINER
--  de postgres, qui atteint net.http_post par PUBLIC) — la chaîne du push s'arrêterait sans un rouge. Il ferme la
--  porte là où les droits sont nominatifs (base neuve, PGlite) et rend l'écart visible. La vraie barrière en prod :
--  `net` absent des schémas exposés de l'API (réglage du tableau de bord, scripts/v10/balayage/push-uhr-stellen.mjs
--  le contrôle).
-- REJOUABLE : oui. Sans pg_net, sans la table : rien à faire.
-- RÜCKWEG : supabase/rollback/20261213500500_n5_netz_und_auditrest_haerten_inverse.sql (les droits d'avant ; RLS
--  désactivée sur le reste d'audit). N'efface rien.
-- BANC : src/__tests__/n5-serveur-1213/sicherheit-1213-pglite.test.js
-- =============================================================================
do $n5$
declare r record; v_rest text := '';
begin
  if to_regnamespace('net') is null then
    raise notice 'N5 20261213500500 : pas de schéma net — rien à faire';
  else
    for r in select p.oid::regprocedure::text as sig from pg_proc p where p.pronamespace = 'net'::regnamespace and p.proname like 'http\_%' loop
      execute format('revoke execute on function %s from anon, authenticated', r.sig);
    end loop;
    for r in select format('%I.%I', n.nspname, c.relname) as t from pg_class c join pg_namespace n on n.oid = c.relnamespace
              where n.nspname = 'net' and c.relkind in ('r', 'p', 'v', 'm') loop
      execute format('revoke select, insert, update, delete on %s from anon, authenticated', r.t);
    end loop;
    execute 'revoke usage on schema net from anon, authenticated';
    -- ce qui reste ouvert (propriétaire supabase_admin sans option de grant) : dit, pas caché
    select string_agg(x, ', ') into v_rest from (
      select ro || ' EXECUTE ' || p.oid::regprocedure::text as x
        from pg_proc p, unnest(array['anon', 'authenticated']) ro
       where p.pronamespace = 'net'::regnamespace and p.proname like 'http\_%' and has_function_privilege(ro, p.oid, 'execute')
      union all
      select ro || ' USAGE net' from unnest(array['anon', 'authenticated']) ro where has_schema_privilege(ro, 'net', 'usage')) z;
    if v_rest is not null then
      raise notice 'N5 20261213500500 : droits pg_net restés ouverts (propriétaire sans option de grant) : %', v_rest;
    end if;
  end if;

  if to_regclass('public.audit_gs_glocke_gelesen') is not null then
    execute 'alter table public.audit_gs_glocke_gelesen enable row level security';
    execute 'revoke all on public.audit_gs_glocke_gelesen from anon, authenticated';
  end if;
end
$n5$;
