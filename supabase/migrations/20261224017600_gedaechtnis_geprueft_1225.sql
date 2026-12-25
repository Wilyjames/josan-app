-- =============================================================================
-- WAS GEPRÜFT IST, STEHT AUCH MORGEN NOCH DA (ZWILLING-SMART-3, 25.12.2026 ; Dossier 1225, essai 10).
-- La mémoire de Josan sur le compte (20261112431320) reçoit une cinquième liste, « geprueft » : ce qu'un bouton a réglé et que la source relue a confirmé.
-- Une ligne = { id: cause¦chose, am: heure de la relecture } : la chose par son numéro, jamais un nom, un texte ou un montant.
-- Les mêmes portes, les mêmes droits : le titulaire du compte seul. Les quatre autres listes ne changent pas (corps repris à l'identique de 20261224017300).
-- Interrupteurs : read_from["josan.gedaechtnis"] (serveur) et read_from["zwilling:dossier_1225"] (app). Sans cette migration, l'app garde ces lignes sur l'appareil.
-- Inverse : supabase/rollback/20261224017600_gedaechtnis_geprueft_1225_inverse.sql
-- =============================================================================
alter table public.josan_gedaechtnis drop constraint if exists josan_gedaechtnis_art_check;
alter table public.josan_gedaechtnis add constraint josan_gedaechtnis_art_check check (art in ('verlauf', 'favoriten', 'wachen', 'loesungen', 'geprueft'));

create or replace function public.josan_gedaechtnis_garde(p_art text)
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if not public.josan_gedaechtnis_an() then
    raise exception 'josan.gedaechtnis ist aus' using errcode = '42501';
  end if;
  if ich is null or not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, false)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if coalesce(p_art, '') not in ('verlauf', 'favoriten', 'wachen', 'loesungen', 'geprueft') then
    raise exception 'Unbekannte Liste' using errcode = '22023';
  end if;
  return ich;
end
$$;
revoke all on function public.josan_gedaechtnis_garde(text) from public, anon, authenticated;

create or replace function public.josan_gedaechtnis_schreiben(p_art text, p_wert jsonb, p_stand integer, p_leeren boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.josan_gedaechtnis_garde(p_art);
  plafond integer := case p_art when 'verlauf' then 50 when 'favoriten' then 20 when 'loesungen' then 200 when 'geprueft' then 200 else 40 end;
  jetzt integer;
  geleert timestamptz;
begin
  if p_wert is null or jsonb_typeof(p_wert) <> 'array' or jsonb_array_length(p_wert) > plafond
     or octet_length(p_wert::text) > 65536 then
    raise exception 'Ungültige Liste' using errcode = '22023';
  end if;
  if p_art = 'verlauf' and exists (
       select 1 from jsonb_array_elements(p_wert) e
        where jsonb_typeof(e) <> 'object'
           or e ? 'saetze'
           or jsonb_typeof(e -> 'text') is distinct from 'string'
           or char_length(e ->> 'text') not between 1 and 500
           or coalesce(e ->> 'zeit', '') !~ '^\d{4}-\d{2}-\d{2}T') then
    raise exception 'Ungültiger Verlauf' using errcode = '22023';
  end if;
  if p_art = 'favoriten' and exists (
       select 1 from jsonb_array_elements(p_wert) e
        where jsonb_typeof(e) <> 'string' or char_length(e #>> '{}') not between 1 and 500) then
    raise exception 'Ungültige Favoriten' using errcode = '22023';
  end if;
  if p_art = 'wachen' and exists (
       select 1 from jsonb_array_elements(p_wert) e
        where jsonb_typeof(e) <> 'object'
           or coalesce(e ->> 'id', '') = '' or coalesce(e ->> 'art', '') = ''
           or coalesce(e ->> 'stand', '') not in ('offen', 'eingetreten', 'zurueckgezogen')) then
    raise exception 'Ungültige Wachen' using errcode = '22023';
  end if;
  if p_art = 'loesungen' and exists (
       select 1 from jsonb_array_elements(p_wert) e
        where jsonb_typeof(e) <> 'object'
           or coalesce(e ->> 'id', '') !~ '^[A-Za-z0-9_:.~-]{3,200}$'
           or coalesce(e ->> 'n', '') !~ '^[1-9][0-9]{0,8}$'
           or (e - 'id' - 'n' - 'am') <> '{}'::jsonb) then
    raise exception 'Ungültige Lösungen' using errcode = '22023';
  end if;
  if p_art = 'geprueft' and exists (
       select 1 from jsonb_array_elements(p_wert) e
        where jsonb_typeof(e) <> 'object'
           or coalesce(e ->> 'id', '') !~ '^[a-z_]{2,40}¦[^[:cntrl:]]+$'
           or char_length(e ->> 'id') > 340
           or coalesce(e ->> 'am', '') !~ '^\d{4}-\d{2}-\d{2}T[0-9:.]{5,15}Z$'
           or (e - 'id' - 'am') <> '{}'::jsonb) then
    raise exception 'Ungültige Prüfungen' using errcode = '22023';
  end if;
  insert into public.josan_gedaechtnis (konto, art) values (ich, p_art) on conflict (konto, art) do nothing;
  select g.stand, g.geleert_am into jetzt, geleert from public.josan_gedaechtnis g where g.konto = ich and g.art = p_art for update;
  if p_stand is distinct from jetzt then
    raise exception 'Stand veraltet' using errcode = 'PT409';
  end if;
  if p_art = 'verlauf' and coalesce(p_leeren, false) then geleert := now(); end if;
  update public.josan_gedaechtnis g
     set wert = public.josan_gedaechtnis_sichtbar(p_art, p_wert, geleert), stand = jetzt + 1,
         geleert_am = geleert, geaendert_am = now()
   where g.konto = ich and g.art = p_art;
  return jsonb_build_object('stand', jetzt + 1);
end
$$;
revoke all on function public.josan_gedaechtnis_schreiben(text, jsonb, integer, boolean) from public, anon;
grant execute on function public.josan_gedaechtnis_schreiben(text, jsonb, integer, boolean) to authenticated;
