-- =============================================================================
-- LOT L (sécurité, 11.11.2026) · 17 — P085-3 : la liste ENTIÈRE des Anträge
-- (avec « detail » : motifs Urlaub / Tausch) n'est plus livrée aux profils qui
-- n'ont pas la vue Anträge. DERRIÈRE INTERRUPTEUR (AUS par défaut).
--
-- La spec de state:antraege réduit la part d'autrui à id, name, maId, typ, art,
-- von, bis, status pour qui n'a pas « antraege.daten_lesen ». Or ce droit est
-- semé à tous les rôles serveur sauf mitarbeiter
-- (20261027040770:72-81, « Saat = l'état d'avant ») : la règle ne joue jamais
-- pour Materialwirtschaft, Statistiker, QM, Kraftstoff, Fuhrpark, LN-Manager,
-- Projektmanager, Unterkunft, Fahrgemeinschaft. Mesuré (parcours 085, banc
-- l15) : app_state_eigen_viele_lesen(['state:antraege']) leur rend tout.
--
-- Correction SANS toucher role_permissions (un interrupteur ne peut pas porter
-- une ligne de droits) : les deux juges de la règle « ohne »
-- (app_state_eigen_ohne, app_state_eigen_lesen_ohne) sont repris MOT POUR MOT
-- (pg_get_functiondef de la base reconstruite), l'appel
-- app_state_lese_recht(recht) devenant app_state_spec_recht(recht). Celle-ci
-- rend app_state_lese_recht(recht), sauf — interrupteur EIN — pour
-- « antraege.daten_lesen », qui demande AUSSI « schreiben.antraege » :
-- en production, exactement les six profils de la vue Anträge (administrator,
-- geschaeftsfuehrung, teamleiter, einsatzleiter, verwaltung, lohn ;
-- src/lib/roles.js, vue « antr »). Les autres gardent la liste réduite,
-- suffisante pour les absences du Plan.
-- INTERRUPTEUR read_from.antraege_daten_nur_ansicht = 'ein' (absent = AUS =
-- avant, mot pour mot). Réduire ce qu'un profil reçoit : décision du
-- propriétaire. Runbook : docs/schalter/lot-l-sicherheit.md.
-- Pourquoi schreiben.antraege et pas sonder.antraege_alle_sehen (mêmes six
-- rôles) : le catalogue client marque les Sonderrechte « sans contrôle serveur »
-- d'après ce que le serveur nomme (banc c15-e21) ; nommer un sonder.* ici
-- changerait une étiquette de l'éditeur des droits.
-- Idempotente. Aucune donnée touchée.
-- =============================================================================
create or replace function public.app_state_spec_recht(p_recht text)
returns boolean
language sql
stable
set search_path = public, pg_temp
as $fn$
  select public.app_state_lese_recht(p_recht)
     and (p_recht is distinct from 'antraege.daten_lesen'
          or coalesce((select c.value ->> 'antraege_daten_nur_ansicht' from public.app_config c
                        where c.key = 'read_from'), '') <> 'ein'
          or public.app_state_lese_recht('schreiben.antraege'));
$fn$;
revoke all on function public.app_state_spec_recht(text) from public, anon, authenticated;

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
    v := public.app_state_eigen_lesen_pfade(v, coalesce(r -> 'pfade', '[]'), v_ids,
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
    for pf in select x from jsonb_array_elements(coalesce(r -> 'pfade', '[]')) x loop
      v := public.app_state_pfad_ohne(v, p_alt, array(select jsonb_array_elements_text(pf)), v_ids,
             (r - 'pfade' - 'recht') || jsonb_build_object('lesen', p_lesen)
               || case when v_name is null then '{}'::jsonb else jsonb_build_object('name', v_name) end);
    end loop;
  end loop;
  return v;
end;
$fn$;
