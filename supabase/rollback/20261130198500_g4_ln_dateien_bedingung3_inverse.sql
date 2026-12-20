-- =============================================================================
-- INVERSE de 20261130198500_g4_ln_dateien_bedingung3.sql — M3 vague 4 G4, 30.11.2026. JAMAIS JOUÉ D'OFFICE.
-- Rend le corps de PRODUCTION d'avant (md5 prosrc c6da53d0dd3249f3c13a4ccbc33b452d = 20261130196000), son commentaire,
-- ses droits. Aucune donnée touchée, aucun DELETE.
-- =============================================================================
create or replace function public.app_state_ma_ln_zitierte_datei(p_key text, p_alt jsonb, p_neu jsonb)
returns text
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $fn$
declare
  v_pf  text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_fid text;
  v_k   text;
  v_da  boolean;
  v_nm  text;
  v_nm_gelesen boolean := false;
begin
  if jsonb_typeof(p_neu) is distinct from 'object' then return null; end if;
  for v_fid in
    select distinct n.v ->> 'fileId'
      from jsonb_each(p_neu) n(k, v)
     where jsonb_typeof(n.v) = 'object'
       and coalesce(n.v ->> 'fileId', '') <> ''
       -- le couple (fileId, wer) de la MÊME cellule, inchangé : rien de neuf n'est cité
       and not (jsonb_typeof(p_alt) = 'object'
                and jsonb_typeof(p_alt -> n.k) = 'object'
                and (p_alt -> n.k -> 'fileId') is not distinct from (n.v -> 'fileId')
                and (p_alt -> n.k -> 'wer') is not distinct from (n.v -> 'wer'))
  loop
    v_k := v_pf || 'file:' || v_fid;
    -- 1. son propre dépôt
    if exists (select 1 from public.app_state_ma_dateiautor d where d.key = v_k and d.profil = auth.uid()) then
      continue;
    end if;
    -- 2. pas encore arrivé (file hors ligne : la liste peut précéder le binaire)…
    v_da := exists (select 1 from public.app_state_ma_dateiautor d where d.key = v_k)
         or exists (select 1 from public.app_state s where s.key = v_k);
    if not v_da and to_regclass('storage.objects') is not null then
      execute 'select exists (select 1 from storage.objects o where o.name = $1)' into v_da using v_k;
    end if;
    if not coalesce(v_da, false) then
      -- relecture (M3, 30.11) : … sauf s'il est DÉJÀ cité (avant l'écriture) par une entrée d'un AUTRE nom (ou sans nom) —
      -- le fichier en attente d'autrui, que app_state_ma_ln_sicht montre au collègue de la Schicht : le citer à son nom
      -- avant l'arrivée du binaire lui ouvrirait ce binaire dès qu'il arrive (dépôt hors session, non jugé par trg_15).
      -- Pas de repli sur 3. : app_state_ma_lese_datei dit « oui » à toute pièce encore absente.
      if not v_nm_gelesen then
        select a.ma_name into v_nm from public.app_state_ma_akte() a;
        v_nm_gelesen := true;
      end if;
      if not exists (select 1 from jsonb_each(case when jsonb_typeof(p_alt) = 'object' then p_alt else '{}'::jsonb end) a(k, v)
                      where jsonb_typeof(a.v) = 'object' and a.v ->> 'fileId' = v_fid
                        and (v_nm is null or public.app_state_ma_namensschluessel(a.v ->> 'wer') is distinct from v_nm)) then
        continue;
      end if;
      return 'fremde Datei';
    end if;
    -- 3. déjà ouvert à ce compte, avant l'écriture (reprise par empreinte du dépôt LN) — 20261130196000 : ET déjà
    --    cité par l'ancienne valeur de state:ln (le « fileId » d'une entrée), comme le filtre nurIn:"state:ln" du client
    --    (lib/files.js vorhandeneMitSha) : un fichier que le compte lit par un AUTRE chemin (fiche de paie, Personalakte,
    --    dokp, document médical, Quali, Antrag) ne devient pas une pièce LN — sa citation lui en donnerait la réécriture.
    if exists (select 1 from jsonb_each(case when jsonb_typeof(p_alt) = 'object' then p_alt else '{}'::jsonb end) a(k, v)
                where jsonb_typeof(a.v) = 'object' and a.v ->> 'fileId' = v_fid)
       and coalesce(public.app_state_ma_lese_datei(v_k), false) then
      continue;
    end if;
    return 'fremde Datei';
  end loop;
  return null;
end
$fn$;
revoke all on function public.app_state_ma_ln_zitierte_datei(text, jsonb, jsonb) from public, anon, authenticated;
comment on function public.app_state_ma_ln_zitierte_datei(text, jsonb, jsonb) is
  '20261130195000 + 20261130196000 (M3) : state:ln — un couple (fileId, wer) neuf ou changé par le Mitarbeiter cite son propre dépôt, un fichier pas encore arrivé que nul autre nom ne cite déjà, ou un fichier que l''ancienne valeur de state:ln cite déjà ET que app_state_ma_lese_datei lui ouvre déjà ; sinon ''fremde Datei''. Appelée par app_state_ma_eigene_garde (trg_15).';
