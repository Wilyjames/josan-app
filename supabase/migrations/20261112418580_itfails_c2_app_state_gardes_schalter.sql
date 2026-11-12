-- =============================================================================
-- M1.ba-04 · 12.11.2026 — it.fails C · DEUX GARDES DE public.app_state, TOUTES DEUX AUS
--   ② uk-02  : le serveur tient la version (read_from["app_state:version_halten"])
--   ③ pd-03A : une lignée de l'archive ne porte pas deux fois la même version
--              (read_from["chantier:doku_linie_einmal"])
-- Constats : docs/m2-s-chantier-notizen/notes-uk.md (uk-02), notes-pd.md (pd-03).
-- (① uk-01 n'est PAS ici : une ligne app_state_listen_wache en scharf = false n'est pas
--  « éteinte », c'est l'étage Papierkorb de 20261030300000, qui DÉPOSE les retraits non
--  annoncés. Poser les 5 lignes changerait donc le comportement d'aujourd'hui. Le geste
--  attend une décision : M1 / A.mig, 12.11.)
-- =============================================================================
-- DROITS : rien ne change tant que les interrupteurs sont AUS (STANDARD).
--  ② change la version écrite (jamais la valeur, jamais un refus).
--  ③ AJOUTE un refus (PT409).
--  Fiches : docs/schalter/app-state-version-halten.md, chantier-doku-linie-einmal.md.
-- ② KV ENTIER quand il est AN : si la valeur change et que la version ne monte pas
--  (ou recule), version := ancienne + 1. Tous les écrivains serveur qui montent
--  déjà la version (relevé 12.11 : 30 « update public.app_state … version = … + 1 »)
--  ne sont pas touchés. Aucun écrivain ne fait reculer la version exprès.
--  WHEN (A.mig 12.11) : seule une écriture qui change la valeur SANS monter la version
--  appelle la fonction. L'écrivain conforme ne paie rien, même sous AN.
--  Le trigger s'appelle trg_98_… : il passe après toutes les gardes (trg_0x…trg_95k)
--  et AVANT trg_99_dokumente_blob_nachzug et trg_99z_app_state_stempel, qui doivent
--  rester les derniers. Les miroirs (AFTER) lisent la version tenue.
-- ③ WHEN (A.mig 12.11) : clés state:dokumentationen / demo: seulement.
--  Ne refuse que les doublons NOUVEAUX : une paire (schluesselLinie, version) ou
--  un id que l'écriture double alors qu'il n'était pas doublé avant. Un doublon
--  hérité ne bloque donc aucune écriture.
-- VERROU : create function / trigger, bref. Aucune donnée réécrite.
-- PROBE : deux nouveaux BEFORE sur app_state, donc dokumente_probe_wachen_angleichen()
--  à la fin (règle de 20261103171100). Sans cela, la Probe de la porte directe ne les porte pas.
-- REJOUABLE : oui (create or replace, drop trigger if exists).
-- ROLLBACK ganz :
--   drop trigger if exists trg_98_version_halten on public.app_state;
--   drop trigger if exists trg_98_doku_linie_einmal on public.app_state;
--   drop function if exists public.app_state_version_halten();
--   drop function if exists public.app_state_doku_linie_einmal();
--   drop function if exists public.app_state_schalter_an(text);
--   select public.dokumente_probe_wachen_angleichen();   -- la Probe suit
-- =============================================================================

-- ⓪ un interrupteur read_from est-il « an » ? -----------------------------------
create or replace function public.app_state_schalter_an(p_name text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> p_name = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.app_state_schalter_an(text) from public, anon;
grant execute on function public.app_state_schalter_an(text) to authenticated, service_role;

-- ② uk-02 -----------------------------------------------------------------------
create or replace function public.app_state_version_halten()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if not public.app_state_schalter_an('app_state:version_halten') then return new; end if;
  if new.value is distinct from old.value and coalesce(new.version, 0) <= coalesce(old.version, 0) then
    new.version := coalesce(old.version, 0) + 1;
  end if;
  return new;
end $$;
revoke all on function public.app_state_version_halten() from public, anon, authenticated;
drop trigger if exists trg_98_version_halten on public.app_state;
create trigger trg_98_version_halten before update on public.app_state
  for each row
  when (new.value is distinct from old.value and coalesce(new.version, 0) <= coalesce(old.version, 0))   -- A.mig 12.11 : l'écrivain conforme (version + 1) n'appelle même pas la fonction
  execute function public.app_state_version_halten();

-- ③ pd-03A ----------------------------------------------------------------------
create or replace function public.app_state_doku_linie_einmal()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_alt jsonb; v_neu jsonb; v_doppelt text;
begin
  if public.app_state_grundschluessel(new.key) <> 'state:dokumentationen' then return new; end if;
  if not public.app_state_schalter_an('chantier:doku_linie_einmal') then return new; end if;
  begin v_neu := new.value::jsonb -> 'eintraege'; exception when others then return new; end;
  if jsonb_typeof(v_neu) is distinct from 'array' then return new; end if;
  v_alt := '[]'::jsonb;
  if tg_op = 'UPDATE' then
    begin v_alt := coalesce(old.value::jsonb -> 'eintraege', '[]'::jsonb); exception when others then v_alt := '[]'::jsonb; end;
    if jsonb_typeof(v_alt) is distinct from 'array' then v_alt := '[]'::jsonb; end if;
  end if;
  with n as (select k, count(*) c from (
               select 'linie:' || (e ->> 'schluesselLinie') || '|v' || (e ->> 'version') k from jsonb_array_elements(v_neu) e
                where jsonb_typeof(e) = 'object' and e ? 'schluesselLinie' and e ? 'version'
               union all
               select 'id:' || (e ->> 'id') from jsonb_array_elements(v_neu) e where jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> '') x
             group by k having count(*) > 1),
       a as (select k, count(*) c from (
               select 'linie:' || (e ->> 'schluesselLinie') || '|v' || (e ->> 'version') k from jsonb_array_elements(v_alt) e
                where jsonb_typeof(e) = 'object' and e ? 'schluesselLinie' and e ? 'version'
               union all
               select 'id:' || (e ->> 'id') from jsonb_array_elements(v_alt) e where jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> '') x
             group by k)
  select n.k into v_doppelt from n left join a on a.k = n.k where n.c > coalesce(a.c, 1) limit 1;
  if v_doppelt is not null then
    raise exception 'Archiv: diese Fassung gibt es auf ihrer Linie schon (%) — bitte neu laden', v_doppelt
      using errcode = 'PT409', hint = 'chantier:doku_linie_einmal';
  end if;
  return new;
end $$;
revoke all on function public.app_state_doku_linie_einmal() from public, anon, authenticated;
drop trigger if exists trg_98_doku_linie_einmal on public.app_state;
create trigger trg_98_doku_linie_einmal before insert or update on public.app_state
  for each row
  when (new.key in ('state:dokumentationen', 'demo:state:dokumentationen'))   -- A.mig 12.11 : limité à sa clé, comme trg_14
  execute function public.app_state_doku_linie_einmal();

-- ④ la Probe de la porte directe porte les mêmes BEFORE que app_state (règle de 20261103171100) ---
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then   -- monde sans 20261103171100 : pas de Probe
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
