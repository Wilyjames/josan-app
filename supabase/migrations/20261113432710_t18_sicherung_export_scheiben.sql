-- =============================================================================
-- T18 (C) · L'EXPORT PAR TABLE ET PAR TRANCHES (M2.t-serveur, 12.11.2026)
-- NUMÉRO 20261112401820 CONFIRMÉ par A.mig (15:04Z). À poser APRÈS 401810 (le grant au robot l'exige).
-- =============================================================================
-- Mesure M2 (14:44Z) : en prod, les tables exportées font 193 Mo (app_state 70,8 Mo à lui seul). La borne
-- de 24 Mo du paquet entier (sicherung_export_buendel) est dépassée : le Worker lit désormais l'export PAR
-- TABLE et PAR TRANCHES bornées en octets, toutes dans UNE transaction REPEATABLE READ READ ONLY (le même
-- instantané pour le plan et pour chaque tranche : une copie cohérente, comme un seul SELECT).
--
-- ① sicherung_export_plan() : erstellt_am (now() de la transaction), schema, et par table exportée (la même
--   liste que sicherung_export_tabellen) : anzahl et md5 (le MÊME calcul que sicherung_tabelle_fingerabdruck,
--   la restauration les relit), bytes (somme des lignes en texte) et groesste (la plus grosse ligne). Le Worker
--   refuse la nuit AVANT tout envoi si une ligne seule dépasse sa borne.
-- ② sicherung_export_scheibe(p_tabelle, p_nach, p_grenze) : les lignes de la table qui suivent le ctid p_nach
--   (ordre des ctid : stable dans l'instantané), en texte to_jsonb(t)::text, UNE ligne par ligne de texte
--   (un jsonb en texte ne contient jamais de saut de ligne brut), tant que la somme reste sous p_grenze octets
--   (au moins une ligne). Rend zeilen, n, bytes, letzter (le ctid où reprendre) et fertig.
--   La table doit être dans sicherung_export_tabellen() (jamais sicherungen ni sicherung_tabellen) : sinon refus.
-- ③ EXECUTE des deux à service_role et à sicherung_robot. Aucun droit retiré (sicherung_export_buendel reste).
-- ④ les délais du robot (décision M2 15:10Z) : statement_timeout 5 min (une tranche, le plan), et
--   idle_in_transaction_session_timeout 20 min (la transaction reste ouverte pendant l'envoi R2). Ils
--   REMPLACENT le 10 min de 401810, qui n'est pas réécrite (md5 définitif chez A.mig).
-- Lecture SEULE : aucune écriture, aucune table touchée, aucun secret.
-- ROLLBACK : alter role sicherung_robot set statement_timeout = '10min' ; alter role sicherung_robot reset
--   idle_in_transaction_session_timeout ;
--   revoke execute … from sicherung_robot ; drop function des deux (le Worker v3 s'arrête alors
--   à la première requête, sans rien envoyer).
-- =============================================================================

create or replace function public.sicherung_export_plan()
returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp
as $$
declare t text; f jsonb; res jsonb := '[]'::jsonb; v_schema text;
begin
  select max(version) into v_schema from supabase_migrations.schema_migrations;
  for t in select * from public.sicherung_export_tabellen() loop
    execute format(
      'select jsonb_build_object(''tabelle'', %L, ''anzahl'', count(*),
              ''md5'', md5(coalesce(string_agg(x, chr(10) order by x), '''')),
              ''bytes'', coalesce(sum(octet_length(x)), 0), ''groesste'', coalesce(max(octet_length(x)), 0))
         from (select to_jsonb(t)::text x from public.%I t) q', t, t) into f;
    res := res || jsonb_build_array(f);
  end loop;
  return jsonb_build_object('format', 'josan-sicherung-plan', 'version', 1,
                            'erstellt_am', now(), 'schema', v_schema, 'tabellen', res);
end $$;

create or replace function public.sicherung_export_scheibe(p_tabelle text, p_nach tid, p_grenze int)
returns table (zeilen text, n int, bytes bigint, letzter tid, fertig boolean)
language plpgsql stable security definer set search_path = public, pg_temp
as $$
declare c tid; x text; teile text[] := '{}'; b bigint := 0;
begin
  if p_tabelle is null or not exists (select 1 from public.sicherung_export_tabellen() e where e = p_tabelle) then
    raise exception 'T18: Tabelle nicht im Export' using errcode = '42501';
  end if;
  if p_nach is null or p_grenze is null or p_grenze < 1 then
    raise exception 'T18: Scheibe ungültig (nach, grenze)' using errcode = '22023';
  end if;
  letzter := p_nach; fertig := true;
  for c in execute format('select t.ctid from public.%I t where t.ctid > $1 order by t.ctid', p_tabelle) using p_nach loop
    execute format('select to_jsonb(t)::text from public.%I t where t.ctid = $1', p_tabelle) into x using c;
    if cardinality(teile) > 0 and b + octet_length(x) + 1 > p_grenze then
      fertig := false;
      exit;
    end if;
    teile := teile || x;
    b := b + octet_length(x) + case when cardinality(teile) > 1 then 1 else 0 end;
    letzter := c;
  end loop;
  zeilen := array_to_string(teile, chr(10)); n := cardinality(teile); bytes := b;
  return next;
end $$;

revoke all on function public.sicherung_export_plan() from public, anon, authenticated;
revoke all on function public.sicherung_export_scheibe(text, tid, int) from public, anon, authenticated;
grant execute on function public.sicherung_export_plan() to service_role;
grant execute on function public.sicherung_export_scheibe(text, tid, int) to service_role;
grant execute on function public.sicherung_export_plan() to sicherung_robot;
grant execute on function public.sicherung_export_scheibe(text, tid, int) to sicherung_robot;

alter role sicherung_robot set statement_timeout = '5min';
alter role sicherung_robot set idle_in_transaction_session_timeout = '20min';
