-- =============================================================================
-- JAMAIS JOUÉ D'OFFICE.
-- INVERSE de 20261130190000_ma_qualis_fileid_eigene_datei.sql — M3, 30.11.2026 : seulement sur décision, après
-- la pose. Le défaut revient alors : un Mitarbeiter qui cite dans SA part de state:qualis (ou une demande neuve de
-- state:antraege) le fileId d'un fichier
-- d'autrui obtient la lecture (et la réécriture) de ce fichier par app_state_ma_datei.
-- Rend public.app_state_ma_eigene_garde() À L'IDENTIQUE du corps de PROD relevé le 30.11.2026 (lecture seule)
-- avant la pose (20261107100000 + greffe 20261113433300 : corps recopié octet pour octet ; droits inchangés),
-- puis retire la fonction d'aide public.app_state_ma_zitierte_datei. Aucune donnée touchée.
-- Contrôle : select md5(prosrc) from pg_proc where proname = 'app_state_ma_eigene_garde';
--   → 4a76e604f9b5a778997649406a97ddad.
-- =============================================================================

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
  if v_grund is not null then
    raise exception 'Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (%: %)', v_gk, v_grund
      using errcode = '42501';
  end if;
  return new;
end $fn$;

drop function if exists public.app_state_ma_zitierte_datei(text, jsonb, jsonb);
