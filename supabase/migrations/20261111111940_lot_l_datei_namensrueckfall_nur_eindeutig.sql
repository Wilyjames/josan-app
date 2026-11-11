-- =============================================================================
-- LOT L (sécurité, 11.11.2026) · 14 — une pièce jugée « la mienne » par le NOM
-- ne l'est plus quand deux fiches portent ce nom. DERRIÈRE INTERRUPTEUR (AUS).
--
-- app_state_ma_datei (state:ln « wer », state:antraege « name »),
-- app_state_ma_lese_datei (state:antraege « name ») et
-- app_state_datei_gesundheit (AU sans maId) replient sur le nom quand l'entrée
-- ne porte pas de maId. Deux Mitarbeiter homonymes lisent alors — et, pour
-- app_state_ma_datei, écrasent — les pièces LN / Antrag / AU l'un de l'autre
-- (banc l13, rouge sans cette migration).
--
-- Correction : le repli par nom ne vaut que si le nom est UNIQUE parmi les
-- fiches mitarbeiter non supprimées (app_state_ma_name_eindeutig). Les trois
-- corps sont repris MOT POUR MOT de leur dernière définition (ma_datei,
-- ma_lese_datei : pg_get_functiondef de la base reconstruite ;
-- datei_gesundheit : 20261111111900), une condition ajoutée à chaque repli ;
-- signatures, attributs et grants inchangés. Les voies par identifiant (maId,
-- auteur du dépôt app_state_ma_dateiautor) ne changent pas.
-- INTERRUPTEUR read_from.datei_name_eindeutig = 'ein' (absent = AUS = avant).
-- EIN retire à un homonyme la lecture de SA pièce ancienne sans maId : décision
-- du propriétaire, après mesure (requête au runbook
-- docs/schalter/lot-l-sicherheit.md) et réparation r7IstMaId.
-- Idempotente. Aucune donnée touchée.
-- =============================================================================
create or replace function public.app_state_ma_name_eindeutig(p_name text)
returns boolean
language sql
stable
set search_path = public, pg_temp
as $fn$
  select coalesce((select c.value ->> 'datei_name_eindeutig' from public.app_config c
                    where c.key = 'read_from'), '') <> 'ein'
      or (select count(*) from public.mitarbeiter m
           where m.deleted_at is null
             and public.app_state_ma_namensschluessel(m.name) = public.app_state_ma_namensschluessel(p_name)) <= 1;
$fn$;
revoke all on function public.app_state_ma_name_eindeutig(text) from public, anon, authenticated;

create or replace function public.app_state_ma_datei(p_key text, p_neu_zeile boolean, p_id text, p_name text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $fn$
declare
  v_fid text := substr(p_key, length('file:') + 1);
  v_j   jsonb;
begin
  if p_neu_zeile then
    insert into public.app_state_ma_dateiautor (key, profil) values (p_key, auth.uid())
    on conflict (key) do nothing;
    return null;
  end if;
  if exists (select 1 from public.app_state_ma_dateiautor d where d.key = p_key and d.profil = auth.uid()) then
    return null;
  end if;
  begin
    select s.value::jsonb into v_j from public.app_state s where s.key = 'state:ln';
    if jsonb_typeof(v_j) = 'object' and exists (select 1 from jsonb_each(v_j) e(k, v)
         where v ->> 'fileId' = v_fid and public.app_state_ma_namensschluessel(v ->> 'wer') = p_name and public.app_state_ma_name_eindeutig(p_name)) then
      return null;
    end if;
    select s.value::jsonb into v_j from public.app_state s where s.key = 'state:qualis';
    if jsonb_typeof(v_j) = 'array' and exists (select 1 from jsonb_array_elements(v_j) e
         where e ->> 'fileId' = v_fid and btrim(coalesce(e ->> 'maId', '')) = p_id) then
      return null;
    end if;
    select s.value::jsonb into v_j from public.app_state s where s.key = 'state:antraege';
    if jsonb_typeof(v_j) = 'array' and exists (select 1 from jsonb_array_elements(v_j) e
         where e ->> 'fileId' = v_fid and public.app_state_ma_namensschluessel(e ->> 'name') = p_name and public.app_state_ma_name_eindeutig(p_name)) then
      return null;
    end if;
  exception when others then null;
  end;
  return 'fremde Datei';
end $fn$;

create or replace function public.app_state_ma_lese_datei(p_key text)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $fn$
declare
  v_gk   text := public.app_state_grundschluessel(p_key);
  v_akte record;
  v_neu  boolean;
  v_vor  text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_id   text;
  v_j    jsonb;
  v_doc  text;
begin
  if v_gk not like 'file:%' then return false; end if;
  if exists (select 1 from public.app_state_ma_dateiautor d where d.key = p_key and d.profil = auth.uid()) then
    return true;
  end if;
  if v_gk like 'file:dokp-%' and public.c15_e16_dokp_beteiligt(p_key) then return true; end if;
  -- une pièce NEUVE (ni ligne KV, ni objet du bucket) : rien à lire, et son dépôt doit passer
  -- (WITH CHECK du bucket kv-dateien, qui juge avant que la garde n'inscrive l'auteur).
  if not exists (select 1 from public.app_state a where a.key = p_key) then
    if to_regclass('storage.objects') is null then return true; end if;
    execute 'select not exists (select 1 from storage.objects o where o.name = $1)' into v_neu using p_key;
    if v_neu then return true; end if;
  end if;
  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  -- ses LN, ses Qualis, ses Anträge : la même règle que l'écriture (sans rien écrire : p_neu_zeile = false).
  if (v_akte.ma_id is not null or v_akte.ma_name is not null)
     and public.app_state_ma_datei(p_key, false, v_akte.ma_id, v_akte.ma_name) is null then
    return true;
  end if;
  -- son Antrag (AU, Urlaub…) au nom de son compte ; ses pièces de Personalakte (tous types).
  v_id := substr(v_gk, length('file:') + 1);
  begin
    select a.value::jsonb into v_j from public.app_state a where a.key = v_vor || 'state:antraege';
    if jsonb_typeof(v_j) = 'array' and exists (select 1 from jsonb_array_elements(v_j) e
         where jsonb_typeof(e) = 'object' and e ->> 'fileId' = v_id
           and ((nullif(e ->> 'maId', '') is not null and e ->> 'maId' = any(public.app_state_eigene_ids()))
                or (public.app_state_ma_namensschluessel(e ->> 'name') = public.app_state_ma_namensschluessel(public.app_state_eigener_name())
                    and public.app_state_ma_name_eindeutig(e ->> 'name')))) then
      return true;
    end if;
    select a.value::jsonb into v_j from public.app_state a where a.key = v_vor || 'state:personalakte';
    if jsonb_typeof(v_j -> 'dokumente') = 'object' then
      select d.key into v_doc from jsonb_each(v_j -> 'dokumente') d
       where jsonb_typeof(d.value) = 'object' and d.value ->> 'dateiId' = v_id limit 1;
      if v_doc is not null then
        select a.value::jsonb into v_j from public.app_state a where a.key = v_vor || 'state:verwaltung';
        if jsonb_typeof(v_j -> 'maDokumente') = 'array' and exists (select 1 from jsonb_array_elements(v_j -> 'maDokumente') x
             where jsonb_typeof(x) = 'object' and x ->> 'id' = v_doc
               and x ->> 'mitarbeiterId' = any(public.app_state_eigene_ids())) then
          return true;
        end if;
      end if;
    end if;
  exception when others then null;
  end;
  -- sa fiche de paie (state:lohn, maId = lui) / son document médical : les juges des fichiers.
  return coalesce(public.app_state_datei_urteil(p_key), false) or coalesce(public.app_state_datei_gesundheit(p_key), false);
end;
$fn$;

create or replace function public.app_state_datei_gesundheit(p_key text)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $fn$
declare
  v_vor  text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_id   text;
  v_perm text;
  v_an   boolean;
  v_text text;
  v_wert jsonb;
  v_e    jsonb;
  v_doc  text;
  v_vw   jsonb;
  v_d    jsonb;
  v_kat  text;
begin
  if public.app_state_grundschluessel(p_key) not like 'file:%' then return null; end if;
  select m.permission, m.scharf into v_perm, v_an from public.app_state_lesematrix m
   where m.grundschluessel = '#gesundheitsdateien';
  if not coalesce(v_an, false) then return null; end if;
  v_id := substring(public.app_state_grundschluessel(p_key) from 6);

  -- AU / Attest
  select a.value into v_text from public.app_state a where a.key = v_vor || 'state:antraege';
  if strpos(coalesce(v_text, ''), '"' || v_id || '"') > 0 then
    begin v_wert := v_text::jsonb; exception when others then v_wert := null; end;
    if jsonb_typeof(v_wert) = 'array' then
      select e into v_e from jsonb_array_elements(v_wert) e
       where jsonb_typeof(e) = 'object' and e ->> 'fileId' = v_id and e ->> 'typ' = 'krank' limit 1;
      if v_e is not null then
        -- coalesce : un NULL (compte sans nom) retomberait sur « else true ».
        return coalesce(public.app_state_lese_recht(v_perm)
            or (nullif(v_e ->> 'maId', '') is not null and v_e ->> 'maId' = any(public.app_state_eigene_ids()))
            or (nullif(v_e ->> 'maId', '') is null
                and public.app_state_ma_namensschluessel(v_e ->> 'name')
                    = public.app_state_ma_namensschluessel(public.app_state_eigener_name())
                and public.app_state_ma_name_eindeutig(v_e ->> 'name')), false);
      end if;
    end if;
  end if;

  -- Verwaltung : document médical
  select a.value into v_text from public.app_state a where a.key = v_vor || 'state:personalakte';
  if strpos(coalesce(v_text, ''), '"' || v_id || '"') > 0 then
    begin v_wert := v_text::jsonb; exception when others then v_wert := null; end;
    if jsonb_typeof(v_wert -> 'dokumente') = 'object' then
      select d.key into v_doc from jsonb_each(v_wert -> 'dokumente') d
       where jsonb_typeof(d.value) = 'object' and d.value ->> 'dateiId' = v_id limit 1;
      if v_doc is not null then
        begin
          select a.value::jsonb into v_vw from public.app_state a where a.key = v_vor || 'state:verwaltung';
        exception when others then v_vw := null; end;
        select x into v_d from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'maDokumente') = 'array'
                                                          then v_vw -> 'maDokumente' else '[]' end) x
         where jsonb_typeof(x) = 'object' and x ->> 'id' = v_doc limit 1;
        select t ->> 'kategorie' into v_kat from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'dokumentTypen') = 'array'
                                                                         then v_vw -> 'dokumentTypen' else '[]' end) t
         where jsonb_typeof(t) = 'object' and t ->> 'id' = v_d ->> 'typId' limit 1;
        if v_kat is null or v_kat = 'medizinisch' then
          return coalesce((public.app_state_lese_recht(v_perm) and public.authorize('personal.select'))
              or (nullif(v_d ->> 'mitarbeiterId', '') is not null
                  and v_d ->> 'mitarbeiterId' = any(public.app_state_eigene_ids())), false);
        end if;
        -- LOT L (11.11.2026) — une pièce NON médicale de la Personalakte suit la ligne qui la
        -- désigne : qui lit state:personalakte lit le fichier ; le salarié lit le sien.
        -- Interrupteur read_from.personalakte_datei_folgt = 'ein' (absent = AUS = avant).
        if coalesce((select c.value ->> 'personalakte_datei_folgt' from public.app_config c
                      where c.key = 'read_from'), '') = 'ein' then
          return coalesce(public.app_state_lesbar(v_vor || 'state:personalakte')
              or (nullif(v_d ->> 'mitarbeiterId', '') is not null
                  and v_d ->> 'mitarbeiterId' = any(public.app_state_eigene_ids())), false);
        end if;
      end if;
    end if;
  end if;
  return null;
end;
$fn$;
