-- =============================================================================
-- TRAIN 37 · PT409 au lieu de 40001 pour smart_konto_schreiben et
-- josan_gedaechtnis_schreiben (règle CPU du 21.10, banc wortlaut-532 ⑪).
--
-- 40001 = serialization_failure : PostgREST 14 REJOUE la transaction tant qu'elle
-- lève 40001. Une collision de « stand » levée en 40001 fait donc tourner le
-- serveur sans fin (incident CPU du 21.10). Les autres écrivains de la maison
-- portent PT409 (HTTP 409, rendu tel quel au client).
--
-- CREATE OR REPLACE des deux fonctions, corps À L'IDENTIQUE de leurs dernières
-- définitions (20261112420100:108, 20261112431320:134), SAUF le code d'erreur de
-- la collision : errcode '40001' → 'PT409'. Les grants sont reposés tels quels.
-- Ordre dur : APRÈS 20261112431320 (josan_gedaechtnis_schreiben y naît).
-- Le client relit et fusionne sur PT409 comme sur 40001 (smart/auftragRepository.js,
-- smart/gedaechtnisRepository.js) : il peut partir avant ou avec cette migration.
-- ROLLBACK : rejouer les deux blocs d'origine (même fichiers, mêmes lignes).
-- =============================================================================

create or replace function public.smart_konto_schreiben(p_art text, p_wert jsonb, p_stand integer)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.smart_konto_garde(p_art);
  jetzt integer;
begin
  if p_wert is null or jsonb_typeof(p_wert) <> 'array' or jsonb_array_length(p_wert) > 200
     or octet_length(p_wert::text) > 262144
     or exists (select 1 from jsonb_array_elements(p_wert) e where jsonb_typeof(e) <> 'object') then
    raise exception 'Ungültige Liste' using errcode = '22023';
  end if;
  insert into public.smart_konto_ablage (profil, art) values (ich, p_art) on conflict (profil, art) do nothing;
  select a.stand into jetzt from public.smart_konto_ablage a where a.profil = ich and a.art = p_art for update;
  if p_stand is distinct from jetzt then
    raise exception 'Stand veraltet' using errcode = 'PT409';
  end if;
  update public.smart_konto_ablage a set wert = p_wert, stand = jetzt + 1, geaendert_am = now()
   where a.profil = ich and a.art = p_art;
  return jsonb_build_object('stand', jetzt + 1);
end
$$;
revoke all on function public.smart_konto_schreiben(text, jsonb, integer) from public, anon;
grant execute on function public.smart_konto_schreiben(text, jsonb, integer) to authenticated;

create or replace function public.josan_gedaechtnis_schreiben(p_art text, p_wert jsonb, p_stand integer, p_leeren boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.josan_gedaechtnis_garde(p_art);
  plafond integer := case p_art when 'verlauf' then 50 when 'favoriten' then 20 else 40 end;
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
