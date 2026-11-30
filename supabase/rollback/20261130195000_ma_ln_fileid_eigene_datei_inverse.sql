-- =============================================================================
-- JAMAIS JOUÉ D'OFFICE.
-- INVERSE de 20261130195000_ma_ln_fileid_eigene_datei.sql — M3, 30.11.2026 : seulement sur décision, après la pose.
-- Le défaut revient alors : un Mitarbeiter qui écrit dans state:ln, sur une cellule de sa Schicht, le fileId d'un
-- collègue (ou « wer » = son nom sur l'entrée d'un collègue) obtient la lecture (et la réécriture) de ce fichier par
-- app_state_ma_datei ; et, sur state:antraege, l'exemption « citation inchangée » ne regarde plus « name ».
-- Rend À L'IDENTIQUE les corps posés par 20261130190000 (recopiés octet pour octet de ce fichier) :
--   public.app_state_ma_zitierte_datei (sans la condition « name ») et public.app_state_ma_eigene_garde() (sans le
--   bloc state:ln) ; puis retire public.app_state_ma_ln_zitierte_datei. Droits inchangés. Aucune donnée touchée.
-- Contrôle : select md5(prosrc) from pg_proc where proname = 'app_state_ma_eigene_garde';
--   → 6ea1a1247090e40ff23c0dd7819b7792 (le corps de 190000).
-- =============================================================================

create or replace function public.app_state_ma_zitierte_datei(p_key text, p_alt jsonb, p_neu jsonb)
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
begin
  if jsonb_typeof(p_neu) is distinct from 'array' then return null; end if;
  for v_fid in
    select distinct n.e ->> 'fileId'
      from jsonb_array_elements(p_neu) n(e)
     where jsonb_typeof(n.e) = 'object'
       and coalesce(n.e ->> 'fileId', '') <> ''
       and not exists (
         select 1
           from jsonb_array_elements(case when jsonb_typeof(p_alt) = 'array' then p_alt else '[]'::jsonb end) a(e)
          where jsonb_typeof(a.e) = 'object'
            and a.e ->> 'fileId' = n.e ->> 'fileId'
            and (a.e = n.e
                 or (n.e ? 'id' and a.e -> 'id' = n.e -> 'id'
                     and (a.e -> 'maId') is not distinct from (n.e -> 'maId'))))
  loop
    v_k := v_pf || 'file:' || v_fid;
    -- son propre dépôt
    if exists (select 1 from public.app_state_ma_dateiautor d where d.key = v_k and d.profil = auth.uid()) then
      continue;
    end if;
    -- pas encore arrivé (file hors ligne : la liste peut précéder le binaire)
    v_da := exists (select 1 from public.app_state_ma_dateiautor d where d.key = v_k)
         or exists (select 1 from public.app_state s where s.key = v_k);
    if not v_da and to_regclass('storage.objects') is not null then
      execute 'select exists (select 1 from storage.objects o where o.name = $1)' into v_da using v_k;
    end if;
    if not coalesce(v_da, false) then
      continue;
    end if;
    return 'fremde Datei';
  end loop;
  return null;
end
$fn$;
revoke all on function public.app_state_ma_zitierte_datei(text, jsonb, jsonb) from public, anon, authenticated;
comment on function public.app_state_ma_zitierte_datei(text, jsonb, jsonb) is
  '20261130190000 (M3) : state:qualis, state:antraege — un fileId cité à neuf par le Mitarbeiter est son propre dépôt (app_state_ma_dateiautor) ou un fichier pas encore arrivé ; sinon ''fremde Datei''. Appelée par app_state_ma_eigene_garde (trg_15).';

CREATE OR REPLACE FUNCTION public.app_state_ma_eigene_garde()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $fn$
declare
  v_schalter record;
  v_gk       text;
  v_regel    record;
  v_alt_text text;
  v_alt      jsonb;
  v_neu      jsonb;
  v_akte     record;
  v_grund    text;
  v_form     text;
  v_proj     jsonb;
  v_teil     text;    -- EXT-17
  v_dok      text;    -- EXT-17
begin
  if not public.app_state_ma_sitzung() and not public.app_state_stunden_fiche_eigen(new.key) then return new; end if;   -- 428600 : le Disponent sur sa fiche (heures, EIN) est jugé comme un Mitarbeiter
  select s.scharf, s.unbekannt_sperren into v_schalter from public.app_state_ma_schalter s limit 1;
  if not coalesce(v_schalter.scharf, false) then return new; end if;

  if tg_op = 'UPDATE' and new.key is distinct from old.key then
    raise exception 'Keine Berechtigung — das Mitarbeiterkonto benennt keinen Speicher um'
      using errcode = '42501';
  end if;
  -- La version est le verrou du compare-and-swap de tous les postes : seuls
  -- « inchangée » et « +1 » sont une réponse (même règle que trg_20).
  if (tg_op = 'UPDATE' and new.version is distinct from old.version
      and new.version is distinct from old.version + 1)
     or (tg_op = 'INSERT' and coalesce(new.version, 0) > 1) then
    raise exception 'Keine Berechtigung — das Mitarbeiterkonto verstellt die Version nicht'
      using errcode = '42501';
  end if;

  v_gk := public.app_state_grundschluessel(new.key);
  select r.muster, r.regel, r.scharf into v_regel
    from public.app_state_ma_schreibregel r
   where r.muster = v_gk
      or (right(r.muster, 1) = '*' and left(v_gk, length(r.muster) - 1) = left(r.muster, length(r.muster) - 1))
   order by (r.muster = v_gk) desc, length(r.muster) desc
   limit 1;
  if v_regel.muster is null then
    if coalesce(v_schalter.unbekannt_sperren, true) then
      raise exception 'Keine Berechtigung — diesen Speicher schreibt das Mitarbeiterkonto nicht (%)', v_gk
        using errcode = '42501';
    end if;
    return new;
  end if;
  if not v_regel.scharf then return new; end if;

  -- UPSERT : en INSERT, `old` est vide alors que la ligne existe peut-être
  -- (piège mesuré au banc de S35) : on relit la ligne.
  v_alt_text := case when tg_op = 'UPDATE' then old.value
                     else (select s.value from public.app_state s where s.key = new.key) end;
  begin
    v_alt := v_alt_text::jsonb;
    v_neu := new.value::jsonb;
  exception when others then
    raise exception 'Keine Berechtigung — der Speicher ist nicht lesbar, es wird nichts geschrieben'
      using errcode = '42501';
  end;
  if v_alt = 'null'::jsonb then v_alt := null; end if;
  if v_neu = 'null'::jsonb then v_neu := null; end if;

  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  v_form := v_regel.regel ->> 'form';

  if v_form = 'ganz' then
    if not public.app_state_ma_schluessel_eigen(v_regel.regel ->> 'schluessel', v_gk, v_akte.ma_id, v_akte.ma_name, null) then
      v_grund := 'fremder Speicher';
    end if;
  elsif v_form = 'datei' then
    v_grund := public.app_state_ma_datei(new.key, v_alt_text is null, v_akte.ma_id, v_akte.ma_name);
  elsif v_form in ('stammdaten', 'plan_woche', 'dokumente', 'register', 'register_zeiger') then
    v_proj := case v_form
      when 'stammdaten' then public.app_state_ma_stammdaten(v_alt, v_neu, v_akte.ma_id, v_akte.ma_name)
      when 'plan_woche' then public.app_state_ma_plan_woche(v_gk, v_alt, v_neu, v_akte.ma_id, v_akte.ma_name)
      -- 27.10.2026 (R3.1) : le registre du Datencenter, ses propres pièces seulement.
      when 'register' then public.app_state_ma_register(v_alt, v_neu)
      when 'register_zeiger' then public.app_state_ma_register_zeiger(v_alt, v_neu, new.key)
      else public.app_state_ma_dokumente(v_alt, v_neu, v_akte.ma_id, v_akte.ma_name) end;
    v_grund := v_proj ->> 'grund';
    -- EXT-17 (28.10.2026) : la seule fiche que dokument_setzen nomme, telle que la
    -- garde la rend, pour le stand des têtes (trg_97) — seulement si la ligne
    -- reçue est exactement celle que la porte a cousue (empreinte). Le jugement
    -- et la valeur écrite ne changent pas.
    perform set_config('josan.dokument_ma_teil', '', true);
    if v_grund is null and v_form = 'dokumente' and tg_op = 'UPDATE' then
      v_teil := nullif(current_setting('josan.dokument_teil', true), '');
      if v_teil is not null and current_setting('josan.dokument_teil_hat_alt', true) = 't'
         and md5(new.value) = current_setting('josan.dokument_teil_md5', true) then
        begin   -- un indice seulement : rien ici ne peut changer le jugement
          v_dok := jsonb_path_query_first(v_proj, '$.wert[*] ? (@.id == $i)', jsonb_build_object('i', v_teil))::text;
        exception when others then
          v_dok := null;
        end;
      end if;
    end if;
    if v_grund is null then new.value := (v_proj -> 'wert')::text; end if;
    if v_dok is not null then
      perform set_config('josan.dokument_ma_dok', v_dok, true);
      perform set_config('josan.dokument_ma_hash', hashtextextended(new.value, 0)::text, true);
      perform set_config('josan.dokument_ma_teil', v_teil, true);
    end if;
  else
    v_grund := public.app_state_ma_pruefen(v_regel.regel, v_alt, v_neu, v_akte.ma_id, v_akte.ma_name,
                 jsonb_build_object('key', v_gk, 'neu', v_neu));
  end if;
  -- 20261130190000 (M3, 30.11.2026) · state:qualis, state:antraege : un fileId qu'une entrée cite À NEUF (entrée
  -- neuve, ou fileId changé) est un fichier que CE compte a déposé (app_state_ma_dateiautor), ou un fichier pas
  -- encore arrivé (file hors ligne). Sinon app_state_ma_datei / app_state_ma_lese_datei / app_state_datei_gesundheit
  -- ouvraient à ce compte le fichier d'autrui (lecture et réécriture).
  if v_grund is null and v_gk in ('state:qualis', 'state:antraege') then
    v_grund := public.app_state_ma_zitierte_datei(new.key, v_alt, v_neu);
  end if;
  if v_grund is not null then
    raise exception 'Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (%: %)', v_gk, v_grund
      using errcode = '42501';
  end if;
  return new;
end $fn$;

drop function if exists public.app_state_ma_ln_zitierte_datei(text, jsonb, jsonb);
