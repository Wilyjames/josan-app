-- =============================================================================
-- AUDIT 3 (13.11.2026) · A3-a3-sql-01 — fahrzeuge.notiz et fahrzeuge.daten ne se
-- lisent plus en REST direct (INTERRUPTEUR, AUS par défaut).
--
-- La policy fahrzeuge_select vaut `using (true)` (20260717200000:299) : la LISTE des
-- véhicules est lisible par tout compte connecté (voulu : Kraftstoff-Anfrage). Depuis
-- le miroir kvs_fuhrpark_fahrzeuge, la table porte aussi la note libre (`notiz`) et
-- l'objet KV entier (`daten`), que le KV refuse aux comptes sans droit Fuhrpark
-- (state:fuhrpark). Mesuré : 8 des 19 comptes de la matrice RLS (droits de production)
-- lisent la note sans lire le KV ; prod : notiz remplie 46 fois sur 48.
--
-- Lecteurs réels (inchangés) : src/modules/kraftstoff/repository.js:2580 (colonnes
-- explicites, sans notiz) ; kvl_zeilen, kvl_quelle_sql, d5_schreib_zeile_gleich
-- (SECURITY DEFINER, droits du propriétaire) ; policies de fahrzeug_dokumente /
-- fahrzeug_versicherungen (aktueller_mitarbeiter_id, qui reste accordé).
--
-- INTERRUPTEUR read_from["fuhrpark:fahrzeug_notiz_eng"] (fiche
-- docs/schalter/fahrzeug-notiz-eng.md) :
--   'an'  → revoke select on fahrzeuge from public, anon, authenticated, puis
--           grant select (toutes les colonnes sauf notiz, daten) to authenticated ;
--   quitter 'an' → revoke select (table et colonnes) puis grant select on fahrzeuge
--           to authenticated (= le ROLLBACK : relacl ET attacl identiques à l'avant).
-- Un déclencheur AFTER sur app_config (clé read_from) n'agit que si CET interrupteur
-- change d'état. À la pose, l'état courant est appliqué une fois (AUS : rien).
-- Aucune donnée, aucune policy, aucune écriture touchée. Idempotente (pose x2).
-- Calquée sur 20261111111400_lot_l_med_maske_nicht_direkt.
-- ROLLBACK : retirer la clé (retour) ; puis drop trigger trg_95_a3_fahrzeug_notiz_schalter
--   on public.app_config ; drop function public.a3_fahrzeug_notiz_schalter_folgen(),
--   public.a3_fahrzeug_notiz_schalten(boolean).
-- =============================================================================
create or replace function public.a3_fahrzeug_notiz_schalten(p_an boolean)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $fn$
declare
  v_spalten text;
begin
  if to_regclass('public.fahrzeuge') is null then return; end if;
  if p_an then
    select string_agg(quote_ident(a.attname), ', ' order by a.attnum) into v_spalten
      from pg_attribute a
     where a.attrelid = 'public.fahrzeuge'::regclass and a.attnum > 0 and not a.attisdropped
       and a.attname not in ('notiz', 'daten');
    revoke select on public.fahrzeuge from public, anon, authenticated;
    execute format('grant select (%s) on public.fahrzeuge to authenticated', v_spalten);
  else
    -- retire aussi les droits de COLONNE posés à AN (pg_attribute.attacl), puis rend le droit de table
    revoke select on public.fahrzeuge from authenticated;
    grant select on public.fahrzeuge to authenticated;
  end if;
end $fn$;
revoke all on function public.a3_fahrzeug_notiz_schalten(boolean) from public, anon, authenticated;

create or replace function public.a3_fahrzeug_notiz_schalter_folgen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $fn$
declare
  v_neu boolean := coalesce(new.value ->> 'fuhrpark:fahrzeug_notiz_eng', '') = 'an';
begin
  if tg_op = 'UPDATE' and (coalesce(old.value ->> 'fuhrpark:fahrzeug_notiz_eng', '') = 'an') = v_neu then
    return null;
  end if;
  if tg_op = 'INSERT' and not v_neu then
    return null;
  end if;
  perform public.a3_fahrzeug_notiz_schalten(v_neu);
  return null;
end $fn$;
revoke all on function public.a3_fahrzeug_notiz_schalter_folgen() from public, anon, authenticated;

drop trigger if exists trg_95_a3_fahrzeug_notiz_schalter on public.app_config;
create trigger trg_95_a3_fahrzeug_notiz_schalter after insert or update on public.app_config
  for each row
  when (new.key = 'read_from')
  execute function public.a3_fahrzeug_notiz_schalter_folgen();

do $a3$
begin
  if coalesce((select c.value ->> 'fuhrpark:fahrzeug_notiz_eng' from public.app_config c
                where c.key = 'read_from'), '') = 'an' then
    perform public.a3_fahrzeug_notiz_schalten(true);
  end if;
end $a3$;
