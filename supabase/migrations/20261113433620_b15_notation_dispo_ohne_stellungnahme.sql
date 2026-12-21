-- =============================================================================
-- 20261113433620 · B15 (train 42) — NOTATION : la vue Dispo (profils SANS menu Notation) sans le texte de la
-- Stellungnahme ni la justification de faute (K26.7c), avec SON interrupteur, indépendant de K26.7d. SOUS AUS.
-- Réécriture de 20261031110500_k4_k26_notation_projektion (branche fix/cockpit-k4-k26-notation-projektion,
-- jamais posée) sur le corps posé par 20261113432970 (E7).
-- =============================================================================
-- CONSTAT : E7 (432970) a repris K26.7c, mais SOUS L'INTERRUPTEUR DE K26.7d
--   (read_from["notation:dispo_zusammenfassung"]) : on ne peut retirer le rapport (`text`) et la justification
--   (`schuldfrage.<ma>.begruendung`) qu'en retirant AUSSI le détail par personne des bewertungEreignisse
--   (coût nommé : Kandidatenvergleich « 0/N »). K26.7c seul n'a pas ce coût.
-- CE QUE CE FICHIER POSE (rejouable ; aucun droit ; aucune donnée métier ; aucun DELETE) :
--  ① table NEUVE b15_433620_zusatz (pfad, aktiv) : les chemins que CETTE porte a ajoutés (fermée : RLS,
--     REVOKE ; classe « system ») ;
--  ② fonctions NEUVES b15_notation_stellungnahme_schalten(bool) et b15_notation_stellungnahme_folgen()
--     (déclencheur trg_96_b15_notation_stellungnahme, AFTER sur app_config key = 'read_from', n'agit que si
--     CET interrupteur change) ; REVOKE public, anon, authenticated ;
--     AN : ajoute stellungnahmen.*.text et stellungnahmen.*.schuldfrage.*.begruendung à la règle « ohne »
--     simple de spec.dispo (même règle que 432970 / 110500), seulement s'ils manquent (notés aktiv) ;
--     AUS : retire exactement ceux qu'elle a ajoutés — sauf si K26.7d (E7) est AN : ils lui sont alors
--     confiés (inscrits dans e7_432970_zusatz) et partiront avec lui.
--  ③ GREFFE de e7_notation_dispo_schalten (corps de 432970), branche AUS seulement : si l'interrupteur B15 est
--     AN, les deux chemins K26.7c restent dans la spec et passent à B15 (aktiv). Motif unique (la requête de
--     retrait de la branche AUS) ; ≠ 1 → exception ; fonction absente → NOTICE ; marque « 433620 B15 ».
--     B15 AUS (clé absente) : la greffe ne fait rien, E7 se comporte octet pour octet comme avant.
-- INTERRUPTEUR : app_config.read_from["notation:dispo_ohne_stellungnahme"] = "an". Clé absente = aujourd'hui.
-- ROLLBACK : immédiat : update public.app_config set value = value - 'notation:dispo_ohne_stellungnahme' where key = 'read_from';
--   complet (après le retour AUS) : rejouer 20261113432970 (corps de e7_notation_dispo_schalten sans greffe) ;
--   drop trigger if exists trg_96_b15_notation_stellungnahme on public.app_config;
--   drop function if exists public.b15_notation_stellungnahme_folgen(), public.b15_notation_stellungnahme_schalten(boolean);
--   drop table if exists public.b15_433620_zusatz;
-- v2 (14.11, suit 432970 v3 SANS DELETE, M4 13:20Z) : ancre et lecteurs sur « aufgehoben_am is null » ; l'inscription
--   dans e7_432970_zusatz passe par l'index des lignes ouvertes.
-- Banc : src/__tests__/t42-sql/b15-notation-ohne-stellungnahme-pglite.test.js.
-- =============================================================================

create table if not exists public.b15_433620_zusatz (
  pfad jsonb primary key,
  aktiv boolean not null default true,
  gesetzt_am timestamptz not null default now()
);
alter table public.b15_433620_zusatz enable row level security;
revoke all on table public.b15_433620_zusatz from public, anon, authenticated;
comment on table public.b15_433620_zusatz is
  'B15 433620 : les chemins (aktiv) que la porte AN de notation:dispo_ohne_stellungnahme a AJOUTÉS à app_state_eigen_spec(state:notation).dispo.ohne ; AUS retire exactement ceux-là.';
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('b15_433620_zusatz', 'system',
        'B15 433620 (14.11.2026) : chemins ajoutés par la porte AN de notation:dispo_ohne_stellungnahme, pour que AUS retire exactement ceux-là ; fermée (RLS, REVOKE), lue et écrite seulement par b15_notation_stellungnahme_schalten et e7_notation_dispo_schalten.',
        null)
on conflict (tabelle) do nothing;

create or replace function public.b15_notation_stellungnahme_schalten(p_an boolean)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $fn$
declare
  v_neu  constant jsonb := '[["stellungnahmen", "*", "text"],
                             ["stellungnahmen", "*", "schuldfrage", "*", "begruendung"]]';
  v_e7an boolean := coalesce((select c.value ->> 'notation:dispo_zusammenfassung' from public.app_config c
                               where c.key = 'read_from'), '') = 'an'
                    and to_regclass('public.e7_432970_zusatz') is not null;
  v_ohne jsonb;
  v_i    int;
  p      jsonb;
begin
  if to_regclass('public.app_state_eigen_spec') is null then return; end if;
  select spec #> '{dispo,ohne}' into v_ohne from public.app_state_eigen_spec where grundschluessel = 'state:notation';
  if jsonb_typeof(v_ohne) is distinct from 'array' then return; end if;   -- pas de projection Dispo : rien
  select (t.n - 1)::int into v_i
    from jsonb_array_elements(v_ohne) with ordinality as t(r, n)
   where jsonb_typeof(t.r) = 'object' and not (t.r ? 'recht') and jsonb_typeof(t.r -> 'pfade') = 'array'
     and not (t.r ? 'entfernen') and not (t.r ? 'felder_ohne')
   order by t.n limit 1;
  if p_an then
    if v_i is null then
      v_ohne := v_ohne || jsonb_build_array(jsonb_build_object('pfade', '[]'::jsonb));
      v_i := jsonb_array_length(v_ohne) - 1;
    end if;
    for p in select x from jsonb_array_elements(v_neu) x loop
      if not exists (select 1 from jsonb_array_elements(v_ohne -> v_i -> 'pfade') y where y = p) then
        v_ohne := jsonb_set(v_ohne, array[v_i::text, 'pfade'], (v_ohne -> v_i -> 'pfade') || jsonb_build_array(p));
        insert into public.b15_433620_zusatz (pfad, aktiv) values (p, true)
          on conflict (pfad) do update set aktiv = true, gesetzt_am = now();
      end if;
    end loop;
  else
    if v_e7an then
      -- K26.7d est AN : les chemins restent, E7 les retirera à son retour AUS.
      insert into public.e7_432970_zusatz (pfad)
        select b.pfad from public.b15_433620_zusatz b where b.aktiv on conflict (pfad) where aufgehoben_am is null do nothing;   -- 432970 v3 : index des lignes ouvertes
    elsif v_i is not null then
      v_ohne := jsonb_set(v_ohne, array[v_i::text, 'pfade'], coalesce((
        select jsonb_agg(y order by n) from jsonb_array_elements(v_ohne -> v_i -> 'pfade') with ordinality as u(y, n)
         where not exists (select 1 from public.b15_433620_zusatz b where b.aktiv and b.pfad = u.y)), '[]'::jsonb));
    end if;
    update public.b15_433620_zusatz set aktiv = false where aktiv;
  end if;
  update public.app_state_eigen_spec
     set spec = jsonb_set(spec, '{dispo,ohne}', v_ohne)
   where grundschluessel = 'state:notation'
     and (spec #> '{dispo,ohne}') is distinct from v_ohne;
end $fn$;
revoke all on function public.b15_notation_stellungnahme_schalten(boolean) from public, anon, authenticated;

create or replace function public.b15_notation_stellungnahme_folgen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $fn$
declare
  v_neu boolean := coalesce(new.value ->> 'notation:dispo_ohne_stellungnahme', '') = 'an';
begin
  if tg_op = 'UPDATE' and (coalesce(old.value ->> 'notation:dispo_ohne_stellungnahme', '') = 'an') = v_neu then
    return null;
  end if;
  if tg_op = 'INSERT' and not v_neu then
    return null;
  end if;
  perform public.b15_notation_stellungnahme_schalten(v_neu);
  return null;
end $fn$;
revoke all on function public.b15_notation_stellungnahme_folgen() from public, anon, authenticated;

drop trigger if exists trg_96_b15_notation_stellungnahme on public.app_config;
create trigger trg_96_b15_notation_stellungnahme after insert or update on public.app_config
  for each row
  when (new.key = 'read_from')
  execute function public.b15_notation_stellungnahme_folgen();

-- ③ la greffe de E7 (branche AUS) ------------------------------------------------
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.e7_notation_dispo_schalten(boolean)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := $a$  else
    if v_i is not null then
      v_ohne := jsonb_set(v_ohne, array[v_i::text, 'pfade'], coalesce((
        select jsonb_agg(y order by n) from jsonb_array_elements(v_ohne -> v_i -> 'pfade') with ordinality as u(y, n)
         where not exists (select 1 from public.e7_432970_zusatz z where z.pfad = u.y and z.aufgehoben_am is null)), '[]'::jsonb));$a$;
  v_neu text := $n$  else
    -- 433620 B15 : read_from["notation:dispo_ohne_stellungnahme"] = "an" → les deux chemins K26.7c restent et passent à B15.
    if coalesce((select c.value ->> 'notation:dispo_ohne_stellungnahme' from public.app_config c where c.key = 'read_from'), '') = 'an'
       and to_regclass('public.b15_433620_zusatz') is not null then
      insert into public.b15_433620_zusatz (pfad, aktiv)
        select z.pfad, true from public.e7_432970_zusatz z
         where z.aufgehoben_am is null and z.pfad in ('["stellungnahmen", "*", "text"]'::jsonb, '["stellungnahmen", "*", "schuldfrage", "*", "begruendung"]'::jsonb)
        on conflict (pfad) do update set aktiv = true, gesetzt_am = now();
    end if;
    if v_i is not null then
      v_ohne := jsonb_set(v_ohne, array[v_i::text, 'pfade'], coalesce((
        select jsonb_agg(y order by n) from jsonb_array_elements(v_ohne -> v_i -> 'pfade') with ordinality as u(y, n)
         where not exists (select 1 from public.e7_432970_zusatz z where z.pfad = u.y and z.aufgehoben_am is null
                             and not (coalesce((select c.value ->> 'notation:dispo_ohne_stellungnahme' from public.app_config c where c.key = 'read_from'), '') = 'an'
                                      and u.y in ('["stellungnahmen", "*", "text"]'::jsonb, '["stellungnahmen", "*", "schuldfrage", "*", "begruendung"]'::jsonb)))), '[]'::jsonb));$n$;
  v_n int;
begin
  if v_def is null then raise notice '433620 : e7_notation_dispo_schalten absente — rien'; return; end if;
  if position('433620 B15' in v_def) > 0 then return; end if;            -- déjà greffée
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then raise exception '433620 : motif d''ancrage trouvé % fois dans e7_notation_dispo_schalten (attendu : 1)', v_n using errcode = 'P0001'; end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
revoke all on function public.e7_notation_dispo_schalten(boolean) from public, anon, authenticated;

-- À la pose : l'état courant de l'interrupteur, appliqué une fois (AUS : rien ne bouge).
do $b15$
begin
  if coalesce((select c.value ->> 'notation:dispo_ohne_stellungnahme' from public.app_config c
                where c.key = 'read_from'), '') = 'an' then
    perform public.b15_notation_stellungnahme_schalten(true);
  end if;
end $b15$;
