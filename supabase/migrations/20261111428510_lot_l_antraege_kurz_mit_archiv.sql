-- =============================================================================
-- LOT L · ZÉRO EIN (11.11.2026) — 20261111428510 : sous l'interrupteur
-- read_from.antraege_daten_nur_ansicht = 'ein', la liste courte de
-- state:antraege porte aussi « deletedAt » (l'archivage d'une absence).
--
-- CONSTAT (banc src/__tests__/zero-preuve-ein-1111, ④, les neuf profils sans
-- vue Anträge) : la liste blanche « !id,name,maId,typ,art,von,bis,status »
-- (spec 20261027040770:359) perd deletedAt. Une absence archivée au départ d'un
-- Mitarbeiter (src/modules/verwaltung/repository.js:171, deletedAt +
-- archiviertGrund) redevient « en vigueur » (abwesenheitInKraft,
-- src/modules/abwesenheit/regeln.js:32) : Plan, Bilanz, Abwesenheiten-Übersicht
-- la montrent. AUS : ces profils lisaient la liste entière, deletedAt compris —
-- une divergence d'écran NEUVE le jour de EIN.
--
-- CHOIX : la liste courte PORTE deletedAt (plutôt que retirer les entrées
-- d'autrui archivées). Pourquoi :
--  · écriture : le juge (app_state_eigen_ohne, p_alt) remet depuis l'ancienne
--    valeur ce qui est HORS liste blanche, pour chaque entrée vue ; il ne
--    réinsère pas une ENTRÉE entière retirée par un chemin « !… » (seule la
--    règle « entfernen » sait le faire). Retirer les archivées ferait renvoyer
--    au profil qui écrit une liste SANS elles : réécriture qui les perd, ou
--    refus de liste rétrécie (Listen-Wache) — erreur neuve. En les gardant
--    avec deletedAt, le profil renvoie ce qu'il a lu, deletedAt inchangé ;
--  · écran : chaque lecteur filtre déjà deletedAt (abwesenheitInKraft,
--    buildAbsences, abwesenheitUnentschieden && !a.deletedAt…) — même rendu
--    qu'en AUS ;
--  · deletedAt est un horodatage d'archivage : il ne dit ni motif, ni santé,
--    ni montant (archiviertGrund reste hors liste).
--  · droits : un profil qui a un Schreibbereich sur state:antraege pouvait
--    en AUS écrire l'entrée entière ; il peut en EIN écrire deletedAt comme
--    status — aucun droit de plus qu'en AUS.
--
-- CORRECTION : app_state_spec_pfade(règle) rend les chemins de la règle ; pour
-- « antraege.daten_lesen » ET interrupteur EIN, le chemin exact
-- ["*fremd", "!id,name,maId,typ,art,von,bis,status"] devient
-- ["*fremd", "!id,name,maId,typ,art,von,bis,status,deletedAt"]. Les deux juges
-- de la règle « ohne » (app_state_eigen_lesen_ohne, app_state_eigen_ohne) sont
-- repris MOT POUR MOT de 20261111111970, coalesce(r -> 'pfade', '[]') devenant
-- app_state_spec_pfade(r).
--
-- CE QUI NE CHANGE PAS : interrupteur AUS (absent) → app_state_spec_pfade rend
-- coalesce(r -> 'pfade', '[]'), mot pour mot l'expression d'avant : toute
-- lecture et toute écriture, Mitarbeiter compris, restent identiques. Toute
-- autre règle, toute autre clé : inchangées. Un chemin d'une autre forme
-- (spec réécrite plus tard) n'est pas touché. SECURITY DEFINER, search_path,
-- attributs et revokes des juges : identiques à 111970. La spec
-- (app_state_eigen_spec) n'est PAS modifiée. Aucune donnée touchée. Idempotente.
--
-- ROLLBACK : rejouer les blocs app_state_eigen_lesen_ohne et app_state_eigen_ohne
-- de 20261111111970_lot_l_antraege_daten_nur_mit_ansicht.sql tels quels, puis
-- drop function public.app_state_spec_pfade(jsonb);
-- BANCS : src/__tests__/zero-preuve-ein-1111/antraege-liste-kurz-ein-pglite.test.js
-- (④ les neuf : l'archivée reste hors Plan ; ③ aucune écriture n'écrase),
-- src/__tests__/lot-l-sicherheit/l15-antraege-daten-nur-mit-ansicht-pglite.test.js.
-- =============================================================================
create or replace function public.app_state_spec_pfade(p_regel jsonb)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $fn$
  select case
    when p_regel ->> 'recht' = 'antraege.daten_lesen'
     and coalesce((select c.value ->> 'antraege_daten_nur_ansicht' from public.app_config c
                    where c.key = 'read_from'), '') = 'ein'
    then coalesce((select jsonb_agg(case when p = '["*fremd", "!id,name,maId,typ,art,von,bis,status"]'::jsonb
                                         then '["*fremd", "!id,name,maId,typ,art,von,bis,status,deletedAt"]'::jsonb
                                         else p end order by n)
                     from jsonb_array_elements(coalesce(p_regel -> 'pfade', '[]')) with ordinality t(p, n)), '[]')
    else coalesce(p_regel -> 'pfade', '[]')
  end;
$fn$;
revoke all on function public.app_state_spec_pfade(jsonb) from public, anon, authenticated;

create or replace function public.app_state_eigen_lesen_ohne(p_spec jsonb, p_wert jsonb, p_roh jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $fn$
declare
  r  jsonb;
  pf jsonb;
  v  jsonb := p_wert;
  v_ids text[] := public.app_state_eigene_ids()
    || coalesce((select array['email:' || lower(btrim(p.email))] from public.profiles p
                  where p.id = auth.uid() and coalesce(btrim(p.email), '') <> ''), '{}');
  v_name text := nullif(lower(btrim(regexp_replace(coalesce(public.app_state_eigener_name(), ''), '\s+', ' ', 'g'))), '');
  v_med  text[];
begin
  -- = app_state_eigen_ohne(p_spec, p_wert, null, true), Regel für Regel
  for r in select x from jsonb_array_elements(coalesce(p_spec -> 'ohne', '[]')) x loop
    if public.app_state_spec_recht(r ->> 'recht') then continue; end if;   -- LOT L (11.11.2026, P085-3)
    if r ? 'entfernen' then
      v := public.app_state_eintraege_ohne(v, null, r -> 'entfernen',
             case when r -> 'entfernen' ->> 'ids_quelle' = 'akte_medizinisch'
                  then public.app_state_akte_medizinisch(coalesce(p_spec ->> '_schluessel', ''))
                  else '{}'::text[] end);
    end if;
    if r ? 'felder_ohne' then
      if r -> 'felder_ohne' ->> 'ids_quelle' = 'verwaltung_medizinisch' then
        -- app_state_verwaltung_medizinisch(_schluessel) liest GENAU diese Zeile (derselbe
        -- Schnappschuss) : dieselbe Regel auf den schon gewandelten Rohwert
        v_med := case when jsonb_typeof(p_roh -> 'maDokumente') <> 'array' then '{}'::text[] else coalesce((
          select array_agg(x ->> 'id')
            from jsonb_array_elements(p_roh -> 'maDokumente') x
           where jsonb_typeof(x) = 'object' and x ? 'id'
             and not exists (
               select 1 from jsonb_array_elements(case when jsonb_typeof(p_roh -> 'dokumentTypen') = 'array' then p_roh -> 'dokumentTypen' else '[]' end) t
                where jsonb_typeof(t) = 'object' and t ->> 'id' = x ->> 'typId'
                  and nullif(t ->> 'kategorie', '') is not null and t ->> 'kategorie' <> 'medizinisch')), '{}') end;
        if p_roh is null then v_med := public.app_state_verwaltung_medizinisch(coalesce(p_spec ->> '_schluessel', '')); end if;
      else
        v_med := '{}'::text[];
      end if;
      v := public.app_state_felder_ohne(v, r -> 'felder_ohne', v_med);
    end if;
    -- die Pfade der Regel in EINEM Gang (app_state_eigen_lesen_pfade = einer nach dem anderen)
    v := public.app_state_eigen_lesen_pfade(v, public.app_state_spec_pfade(r), v_ids,   -- 428510 (11.11.2026)
           (r - 'pfade' - 'recht') || jsonb_build_object('lesen', true)
             || case when v_name is null then '{}'::jsonb else jsonb_build_object('name', v_name) end);
  end loop;
  return v;
end;
$fn$;

create or replace function public.app_state_eigen_ohne(p_spec jsonb, p_wert jsonb, p_alt jsonb, p_lesen boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $fn$
declare
  r  jsonb;
  pf jsonb;
  v  jsonb := p_wert;
  v_ids text[] := public.app_state_eigene_ids()
    || coalesce((select array['email:' || lower(btrim(p.email))] from public.profiles p
                  where p.id = auth.uid() and coalesce(btrim(p.email), '') <> ''), '{}');
  -- 27.10.2026 : le nom, replié comme les Anträge l'écrivent (« Anna  Muster »).
  v_name text := nullif(lower(btrim(regexp_replace(coalesce(public.app_state_eigener_name(), ''), '\s+', ' ', 'g'))), '');
begin
  for r in select x from jsonb_array_elements(coalesce(p_spec -> 'ohne', '[]')) x loop
    if public.app_state_spec_recht(r ->> 'recht') then continue; end if;   -- LOT L (11.11.2026, P085-3)
    -- 27.10.2026 (R3.2) : « entfernen » — des entrées ENTIÈRES (Personalakte : documents médicaux).
    if r ? 'entfernen' then
      v := public.app_state_eintraege_ohne(v, p_alt, r -> 'entfernen',
             case when r -> 'entfernen' ->> 'ids_quelle' = 'akte_medizinisch'
                  then public.app_state_akte_medizinisch(coalesce(p_spec ->> '_schluessel', ''))
                  else '{}'::text[] end);
    end if;
    -- r35 : « felder_ohne » — des CHAMPS d'entrées nommées (maDokumente médicaux : fichier, note).
    if r ? 'felder_ohne' then
      v := public.app_state_felder_ohne(v, r -> 'felder_ohne',
             case when r -> 'felder_ohne' ->> 'ids_quelle' = 'verwaltung_medizinisch'
                  then public.app_state_verwaltung_medizinisch(coalesce(p_spec ->> '_schluessel', ''))
                  else '{}'::text[] end);
    end if;
    for pf in select x from jsonb_array_elements(public.app_state_spec_pfade(r)) x loop   -- 428510 (11.11.2026)
      v := public.app_state_pfad_ohne(v, p_alt, array(select jsonb_array_elements_text(pf)), v_ids,
             (r - 'pfade' - 'recht') || jsonb_build_object('lesen', p_lesen)
               || case when v_name is null then '{}'::jsonb else jsonb_build_object('name', v_name) end);
    end loop;
  end loop;
  return v;
end;
$fn$;
