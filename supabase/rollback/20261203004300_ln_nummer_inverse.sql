-- =============================================================================
-- INVERSE de 20261203004300_ln_nummer.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que ln:projekt_buero_1203 est « an » (éteindre D'ABORD).
-- Retire la garde de la lettre (trg_18e_ln_buchstabe + sa fonction, Probe réalignée) et les fonctions
-- ln_nummer_ziehen / ln_nummer_an. La table public.ln_nummer_zaehler et ses compteurs RESTENT : un numéro de LN
-- déjà donné ne doit jamais revenir (la retirer = retirer des données : décision humaine à part, hors de l'inverse).
-- Remet le corps de public.app_state_ln_projekt_buero_felder() de 20261203000700 À L'IDENTIQUE (sans nachtragModell) ;
-- le déclencheur trg_18d reste. Les lettres ln_buchstabe / nachtragModell posées dans state:projekte restent telles
-- quelles. Aucune donnée touchée.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'ln:projekt_buero_1203' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261203004300 refusé : ln:projekt_buero_1203 est an' using errcode = '55000';
  end if;
end
$inv$;

drop trigger if exists trg_18e_ln_buchstabe on public.app_state;
-- la Probe d'abord (son probe_trg_18e dépend de la fonction), puis les fonctions
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
drop function if exists public.app_state_ln_buchstabe();
drop function if exists public.ln_nummer_ziehen(text, integer);
drop function if exists public.ln_nummer_an();

-- la garde Leitung de 20261203000700, corps d'origine (copié de 20261203000700, à l'identique)
create or replace function public.app_state_ln_projekt_buero_felder()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_alt_text text;
  v_rolle    text;
  v_alt      jsonb;
  v_neu      jsonb;
  v_id       text;
begin
  if tg_op = 'UPDATE' then
    if new.value is not distinct from old.value then return new; end if;
    v_alt_text := old.value::text;
  else
    select s.value::text into v_alt_text from public.app_state s where s.key = new.key;
  end if;
  -- chemin rapide : ni avant ni après ne nomme les deux champs → l'écriture d'aujourd'hui, rien n'est parsé
  if strpos(coalesce(new.value::text, ''), 'ln_modus') = 0
     and strpos(coalesce(new.value::text, ''), 'unterschrift_vor_freigabe') = 0
     and strpos(coalesce(v_alt_text, ''), 'ln_modus') = 0
     and strpos(coalesce(v_alt_text, ''), 'unterschrift_vor_freigabe') = 0 then
    return new;
  end if;
  v_rolle := coalesce(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'role', '');
  if v_rolle not in ('authenticated', 'anon') then return new; end if;   -- le service n'est pas jugé
  if coalesce(public.hat_recht('sonder.vollzugriff'), false) then return new; end if;   -- la Leitung
  begin
    v_neu := new.value::jsonb;
  exception when others then
    return new;                                   -- illisible : jugé par les autres gardes
  end;
  if v_neu is null or jsonb_typeof(v_neu) <> 'array' then return new; end if;
  begin
    v_alt := v_alt_text::jsonb;
  exception when others then
    v_alt := null;
  end;
  if v_alt is null or jsonb_typeof(v_alt) <> 'array' then v_alt := '[]'::jsonb; end if;
  with alt as (
    select a.e ->> 'id' as id,
           coalesce(a.e -> 'ln_modus', 'null'::jsonb) as m,
           coalesce(a.e -> 'unterschrift_vor_freigabe', 'null'::jsonb) as u
      from jsonb_array_elements(v_alt) a(e)
     where jsonb_typeof(a.e) = 'object' and coalesce(a.e ->> 'id', '') <> '')
  select coalesce(nullif(n.e ->> 'id', ''), '(ohne id)') into v_id
    from jsonb_array_elements(v_neu) n(e)
    left join lateral (select x.m, x.u from alt x where x.id = n.e ->> 'id' limit 1) a on true
   where jsonb_typeof(n.e) = 'object'
     and (coalesce(n.e -> 'ln_modus', 'null'::jsonb) is distinct from coalesce(a.m, 'null'::jsonb)
       or coalesce(n.e -> 'unterschrift_vor_freigabe', 'null'::jsonb) is distinct from coalesce(a.u, 'null'::jsonb))
   limit 1;
  if v_id is not null then
    raise exception 'ln_projekt_buero_verweigert: Nur die Leitung stellt den LN-Modus eines Projekts ein (%)', v_id
      using errcode = '42501', hint = 'ln:projekt_buero_1203';
  end if;
  return new;
end
$function$;
revoke all on function public.app_state_ln_projekt_buero_felder() from public, anon, authenticated;
comment on function public.app_state_ln_projekt_buero_felder() is
  'OF-1 (03.12.2026) : sur state:projekte / demo:state:projekte, seule la Leitung (hat_recht sonder.vollzugriff) change ln_modus ou unterschrift_vor_freigabe d''un projet (42501 sinon). Tout le reste passe comme avant.';
