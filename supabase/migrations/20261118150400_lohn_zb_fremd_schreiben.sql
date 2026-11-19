-- =============================================================================
-- LOHN 18.11.2026 (HOTFIX M6, constat M3.paie dfga) — state:zeitbefunde : SUR L'ENTRÉE D'UN COLLÈGUE, LE COMPTE
-- MITARBEITER N'ÉCRIT QUE LA MELDUNG. Ni person.name, ni person.maId, ni ort, ni la clé de l'entrée.
-- =============================================================================
-- CAUSE : la règle MA de state:zeitbefunde ({"form":"karte","eigen":"ort_team"}, 20261027035900) laisse un MA
--  changer TOUTE entrée de son Block-Tag (ort weekTag/bi/d), pourvu qu'elle y reste. L'attribution de la paie passe
--  par la clé, SAUF le repli sans sid (zeitbefund:abrechnung_ohne_sid = an en prod) qui apparie par nom + jour + case :
--  un MA qui renomme l'entrée d'un collègue à son nom fait perdre son décompte au collègue ; dans la même case, le
--  décompte (minutes décidées par le Lohn) peut aller sur SA paie. Un maId posé à la main voyage aussi.
-- WAS : déclencheur BEFORE INSERT OR UPDATE trg_15zb_lohn_zb_fremd sur public.app_state (state:zeitbefunde,
--  demo:state:zeitbefunde), fonction lohn_zb_fremd_garde(). Sessions MITARBEITER seulement (app_state_ma_sitzung :
--  claims, ≠ service_role, aucun rôle Dispo) — le bureau n'est pas jugé. Il tire APRÈS trg_15_app_state_ma_eigene
--  (un refus d'aujourd'hui garde son code) et AVANT la Listen-Wache (trg_19).
--  Une entrée est LA SIENNE quand son person.name, replié (app_state_ma_namensschluessel), est le nom de son akte ;
--  sans person.name, la part « |p: » de la clé décide (même identité que la vue Sakra, 150000/150200 R-z2 ; jamais
--  par maId). Ses entrées : la règle d'aujourd'hui, rien de plus. Une entrée NOUVELLE : la règle d'aujourd'hui.
--  Une entrée EXISTANTE qui n'est pas la sienne :
--   · retirée (sa clé disparaît, donc aussi une clé renommée) → 42501 ;
--   · modifiée : seuls les champs de la MELDUNG du Sakra (melden et istSetzen, zeitbefund/repository.js) peuvent
--       changer — ts, quellen.praesenz, quellen.ist (décision M6 19.11 00:52 Berlin : le Sakra de la Schicht saisit
--       l'Ist d'un collègue ; quellen n'est lu par aucun calcul de paie, c'est la provenance) ;
--     tout le reste (person.name, person.maId, ort, sid, tag, korrekturen, klaerungRef, les autres quellen…) doit
--     rester tel quel → sinon 42501. Comparaison : null JSON = absent ; à la racine, "" / [] / {} = absent
--     (le squelette leeresZusatz pose klaerungRef: null, korrekturen: [], person.maId: null) ; person.name
--     comparé après repli des espaces (clean), casse gardée.
-- INTERRUPTEUR NEUF : app_config.read_from["lohn:zb_fremd_schreiben_1118"] = "an" ; absent / autre = AUS = aujourd'hui,
--  au caractère près (la fonction rend `new` avant toute lecture).
-- AUCUN DELETE, aucune donnée touchée, aucune règle ni spec réécrite, 150000–150300 intactes. REJOUABLE.
-- ROLLBACK : drop trigger if exists trg_15zb_lohn_zb_fremd on public.app_state ;
--            drop function if exists public.lohn_zb_fremd_garde(), public.lohn_zb_fremd_rest(jsonb),
--              public.lohn_zb_fremd_an() ; puis dokumente_probe_wachen_angleichen().
-- Banc : src/__tests__/lohn-1118/zb-fremd-schreiben-pglite.test.js
-- =============================================================================

create or replace function public.lohn_zb_fremd_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'lohn:zb_fremd_schreiben_1118' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.lohn_zb_fremd_an() from public, anon;
grant execute on function public.lohn_zb_fremd_an() to authenticated, service_role;
comment on function public.lohn_zb_fremd_an() is
  'LOHN 20261118150400 : interrupteur read_from["lohn:zb_fremd_schreiben_1118"] = "an" (AUS par défaut) — sur le Zeitbefund d''un collègue, le MA n''écrit que la Meldung.';

-- Ce qui doit rester tel quel sur l'entrée d'un collègue : l'entrée moins les champs de la Meldung (ts, quellen.praesenz, quellen.ist).
create or replace function public.lohn_zb_fremd_rest(p jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce((
    select jsonb_object_agg(x.k, x.v)
      from (select e.key k,
                   case when e.key = 'quellen' and jsonb_typeof(e.value) = 'object' then e.value - 'praesenz' - 'ist'
                        when e.key = 'person' and jsonb_typeof(e.value) = 'object' and jsonb_typeof(e.value -> 'name') = 'string'
                          then e.value || jsonb_build_object('name', regexp_replace(btrim(e.value ->> 'name'), '\s+', ' ', 'g'))
                        else e.value end v
              from jsonb_each(jsonb_strip_nulls(p) - 'ts') e) x
     where not (x.v in ('""'::jsonb, '[]'::jsonb, '{}'::jsonb))), '{}'::jsonb);
$$;
revoke all on function public.lohn_zb_fremd_rest(jsonb) from public, anon, authenticated;

create or replace function public.lohn_zb_fremd_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt  jsonb;
  v_neu  jsonb;
  v_name text;
  r      record;
begin
  if not public.lohn_zb_fremd_an() then return new; end if;
  if not public.app_state_ma_sitzung() then return new; end if;
  begin
    v_neu := new.value::jsonb;
    v_alt := case when tg_op = 'UPDATE' then old.value::jsonb
                  else (select s.value::jsonb from public.app_state s where s.key = new.key) end;
  exception when others then return new;   -- illisible : les autres gardes en jugent
  end;
  if coalesce(jsonb_typeof(v_alt), '') <> 'object' then return new; end if;   -- rien d'existant à protéger
  if coalesce(jsonb_typeof(v_neu), '') <> 'object' then v_neu := '{}'::jsonb; end if;
  select a.ma_name into v_name from public.app_state_ma_akte() a;
  for r in
    select a.key k, a.value ae, v_neu -> a.key ne
      from jsonb_each(v_alt) a
     where jsonb_typeof(a.value) = 'object'
       and (v_neu -> a.key) is distinct from a.value
       -- la sienne : person.name ; sans person.name, la clé (150200 R-z2) — jamais par maId
       and not (v_name is not null and v_name = coalesce(case
             when coalesce(btrim(a.value #>> '{person,name}'), '') <> ''
               then public.app_state_ma_namensschluessel(a.value #>> '{person,name}')
             else public.app_state_ma_namensschluessel(nullif(split_part(a.key, '|p:', 2), '')) end, ''))
  loop
    if r.ne is null or jsonb_typeof(r.ne) <> 'object'
       or public.lohn_zb_fremd_rest(r.ae) is distinct from public.lohn_zb_fremd_rest(r.ne) then
      raise exception 'Keine Berechtigung — am Zeitbefund eines Kollegen trägt das Mitarbeiterkonto nur die Meldung ein (%)', r.k
        using errcode = '42501',
              detail  = 'lohn:zb_fremd_schreiben_1118 — Name, maId, Ort und Schlüssel bleiben';
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function public.lohn_zb_fremd_garde() from public, anon, authenticated;

drop trigger if exists trg_15zb_lohn_zb_fremd on public.app_state;
create trigger trg_15zb_lohn_zb_fremd
  before insert or update on public.app_state
  for each row when (new.key in ('state:zeitbefunde', 'demo:state:zeitbefunde'))
  execute function public.lohn_zb_fremd_garde();

do $angleichen$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$angleichen$;
