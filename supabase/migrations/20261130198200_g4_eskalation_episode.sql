-- =============================================================================
-- 20261130198200 · M3 vague 4 G4, 30.11.2026 · point 4 (a) · C43 — L'ESCALADE SE RÉARME POUR CHAQUE NOUVEAU PORTEUR,
--   MÊME QUAND C'EST LE PORTEUR D'AVANT QUI REVIENT. Interrupteur NEUF, AUS : read_from["koordination:eskalation_episode_1130"].
-- =============================================================================
-- CONSTAT : l'id d'une escalade est « aufgabe-eskal:<tâche>:<destinataire>:<porteur> » (193000 ; navigateur
--  ereignisse.js aufgabeEskalationId). Une tâche A → B → A reprend l'id du premier épisode de A, RETIRÉ quand B l'a eue :
--  aufgabe_eskalation_fuehren le saute (20261130133000 : « une escalade retirée ne revit pas »), le navigateur aussi
--  (glocke_senden sous glocke:keine_auferstehung_1064, AN). Le porteur revenu n'est plus jamais escaladé : réserve
--  écrite dans 20261130196100. Depuis 196100, todoSpeichern date chaque réattribution (uebergabeAm, toISOString) : c'est
--  l'épisode.
-- CORRECTIF : create or replace de public.aufgabe_eskalation_soll, CORPS DE DÉPART = CORPS PROD (md5 prosrc
--  6a6f8cc56b4b82a926e0449f6ec9461f = 196100). Seul changement : sous la clé, l'id reçoit « :<uebergabeAm> » quand
--  uebergabeAm est une chaîne de la forme exacte que l'app écrit (AAAA-MM-JJTHH:MM:SS.mmmZ) ; sinon l'id d'avant.
--  Destinataires, textes, délais : inchangés. Le navigateur (ereignisse.js aufgabeEskalationId / aufgabeEskalationEpisode)
--  applique la même règle sous la même clé : parité (banc).
--  À allumer APRÈS koordination:eskalation_ab_uebergabe_1130 (AN depuis 14:23Z) : le nouvel épisode compte ses 24 h depuis
--  uebergabeAm.
-- AUS (clé absente) : octet pour octet le soll de 196100.
-- MESURE PROD (30.11 ~16:3xZ, lecture seule, agrégats) : 8 tâches dans state:koordination, 0 portant uebergabeAm,
--  0 zugewiesen ouverte ; 0 escalade active (5 retirées). À L'ALLUMAGE : une escalade active d'une tâche portant uebergabeAm
--  change d'id (retirée, reposée sous le nouvel id au tick suivant) — contrôle juste avant, attendu 0 :
--   select count(*) from public.notifications where typ = 'aufgabe_eskaliert' and zurueckgezogen_am is null;
-- DROITS : re-émis à l'identique (SECURITY DEFINER, search_path '' ; revoke all from public, anon, authenticated,
--  service_role). Aucun DELETE, aucun DROP. Rejouable.
-- CONTRÔLE AVANT POSE (prod, lecture seule) : select md5(prosrc) from pg_proc where proname = 'aufgabe_eskalation_soll';
--  attendu AVANT : 6a6f8cc56b4b82a926e0449f6ec9461f ; APRÈS : b14a7ea027c9cc4718f37dabf36c27ce. Toute autre valeur avant : NE PAS poser.
-- INVERSE (JAMAIS JOUÉ D'OFFICE) : supabase/rollback/20261130198200_g4_eskalation_episode_inverse.sql.
-- FICHE : docs/schalter/koordination-eskalation-episode-1130.md.
-- BANC : src/__tests__/v4-g4/eskalation-episode-pglite.test.js (G4_OHNE=1 : rouge sans ce fichier).
-- =============================================================================
create or replace function public.aufgabe_eskalation_soll(p_jetzt timestamptz default now())
returns table (quelle_id text, an text, titel text, text text)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_todos jsonb; t jsonb; v_id text; v_poseur text; v_g text; v_zv text; v_geboren timestamptz;
  v_roh jsonb; v_frist text; v_wer text; v_r text; v_empf text[];
  v_tr text;   -- F1 (193000) : le PORTEUR de la tâche, dans l'id de l'escalade
  v_uebergabe timestamptz;   -- vague 4 G1 (196100) : l'instant de la dernière réattribution (uebergabeAm)
  v_ab_uebergabe constant boolean := coalesce((select c.value ->> 'koordination:eskalation_ab_uebergabe_1130' = 'an' from public.app_config c where c.key = 'read_from'), false);
  -- vague 4 G4 (20261130198200) : l'épisode d'une réattribution entre dans l'id, sous read_from["koordination:eskalation_episode_1130"] = "an"
  v_episode constant boolean := coalesce((select c.value ->> 'koordination:eskalation_episode_1130' = 'an' from public.app_config c where c.key = 'read_from'), false);
  c_rollen constant text[] := array['master','chefin','teamleiter','einsatzleiter','statistiker','kraftstoff',
    'fuhrpark','verwaltung','lohn','material','lnb','projektmanager','unterkunft','fahrgemeinschaft','qm'];
begin
  begin
    select pg_catalog.regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb -> 'todos' into v_todos
      from public.app_state a where a.key = 'state:koordination';
  exception when others then v_todos := null;                                   -- illisible → rien
  end;
  if v_todos is null or pg_catalog.jsonb_typeof(v_todos) <> 'array' then return; end if;
  for t in select e from pg_catalog.jsonb_array_elements(v_todos) e where pg_catalog.jsonb_typeof(e) = 'object' loop
    if coalesce(t ->> 'quelle', '') <> 'zugewiesen' then continue; end if;
    if coalesce(t ->> 'status', '') not in ('offen', 'zugewiesen') then continue; end if;   -- rien n'est venu
    -- une organisation (proposée ou acceptée) EST une réponse : la vérité de JS (« if (t.organisationStatus) »)
    if coalesce(t -> 'organisationStatus', 'null'::jsonb) not in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb) then continue; end if;
    v_id := coalesce(t ->> 'id', '');
    if v_id = '' then continue; end if;
    -- createdAt : un ISO ou un nombre (ms) ; illisible → aucun délai mesurable, pas d'escalade
    v_geboren := null; v_roh := t -> 'createdAt';
    begin
      if pg_catalog.jsonb_typeof(v_roh) = 'number' then v_geboren := pg_catalog.to_timestamp((v_roh #>> '{}')::numeric / 1000);
      elsif pg_catalog.jsonb_typeof(v_roh) = 'string' and btrim(v_roh #>> '{}') <> '' then v_geboren := (v_roh #>> '{}')::timestamptz;
      end if;
    exception when others then v_geboren := null;
    end;
    -- vague 4 G1 (20261130196100), sous read_from["koordination:eskalation_ab_uebergabe_1130"] = "an" : le délai court
    -- depuis la DERNIÈRE réattribution (uebergabeAm, posé par koordination/repository.js todoSpeichern quand le porteur
    -- change), si elle est plus récente que la pose — même lecture que createdAt (ISO ou ms) ; illisible → createdAt.
    -- Même règle que le navigateur (koordination/logic.js aufgabeEskalationAb).
    if v_ab_uebergabe and v_geboren is not null then
      v_uebergabe := null; v_roh := t -> 'uebergabeAm';
      begin
        if pg_catalog.jsonb_typeof(v_roh) = 'number' then v_uebergabe := pg_catalog.to_timestamp((v_roh #>> '{}')::numeric / 1000);
        elsif pg_catalog.jsonb_typeof(v_roh) = 'string' and btrim(v_roh #>> '{}') <> '' then v_uebergabe := (v_roh #>> '{}')::timestamptz;
        end if;
      exception when others then v_uebergabe := null;
      end;
      if v_uebergabe is not null and v_uebergabe > v_geboren then v_geboren := v_uebergabe; end if;
    end if;
    if v_geboren is null or v_geboren > p_jetzt - interval '24 hours' then continue; end if;
    -- aufgabePoseur (koordination/logic.js)
    v_g := btrim(coalesce(t ->> 'gesetztVon', '')); v_zv := btrim(coalesce(t ->> 'zugewiesenVon', ''));
    v_poseur := coalesce(nullif(case when v_g = any (c_rollen) then v_g else '' end, ''), nullif(v_zv, ''), nullif(v_g, ''), 'teamleiter');
    v_empf := array[v_poseur];
    if not ('chefin' = any (v_empf)) then v_empf := pg_catalog.array_append(v_empf, 'chefin'::text); end if;
    v_frist := case when coalesce(t ->> 'deadline', '') <> '' then ' Frist: ' || (case when btrim(left(t ->> 'deadline', 10)) ~ '^\d{4}-\d{2}-\d{2}$' then split_part(btrim(left(t ->> 'deadline', 10)), '-', 3) || '.' || split_part(btrim(left(t ->> 'deadline', 10)), '-', 2) || '.' || split_part(btrim(left(t ->> 'deadline', 10)), '-', 1) else btrim(left(t ->> 'deadline', 10)) end) || '.' else '' end;   -- train51 (M3) : Frist à l'allemande, comme anzeigeTag de ereignisse.js (AUDIT A3, train50)
    v_wer := coalesce(nullif(btrim(coalesce(t ->> 'besitzerRolle', '')), ''), 'die zuständige Abteilung');
    -- F1 (20261130193000) : le porteur (aufgabeEskalationTraeger, ereignisse.js : clean(besitzerRolle) ||
    -- clean(besitzerId)) entre dans l'id : une tâche RÉATTRIBUÉE ouvre un nouvel épisode d'escalade, que la garde
    -- de 20261130133000 (une escalade retirée ne revit pas) ne bloque plus. Sans porteur : l'id d'avant.
    v_tr := btrim(pg_catalog.regexp_replace(coalesce(t ->> 'besitzerRolle', ''), '\s+', ' ', 'g'));
    if v_tr = '' then v_tr := btrim(pg_catalog.regexp_replace(coalesce(t ->> 'besitzerId', ''), '\s+', ' ', 'g')); end if;
    foreach v_r in array v_empf loop
      quelle_id := 'aufgabe-eskal:' || v_id || ':' || v_r || case when v_tr <> '' then ':' || v_tr else '' end
        -- G4 (198200) : sous la clé, l'instant de la dernière réattribution (uebergabeAm, tel que todoSpeichern l'écrit :
        -- toISOString) ferme l'id — un retour au même porteur (A → B → A) ouvre un NOUVEL épisode, que la garde
        -- 20261130133000 (une escalade retirée ne revit pas) ne bloque plus. Même règle que ereignisse.js aufgabeEskalationId.
        || case when v_episode and pg_catalog.jsonb_typeof(t -> 'uebergabeAm') = 'string'
                     and (t ->> 'uebergabeAm') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}[.][0-9]{3}Z$'
                then ':' || (t ->> 'uebergabeAm') else '' end;
      an := 'dispo:' || v_r;
      titel := 'Aufgabe eskaliert — keine Rückmeldung';
      text := coalesce(nullif(t ->> 'titel', ''), 'Aufgabe') || ' — ' || v_wer
        || ' hat seit über 24 Stunden nicht reagiert: keine Organisation vorgeschlagen, kein Status gesetzt.' || v_frist;
      return next;
    end loop;
  end loop;
end $$;
revoke all on function public.aufgabe_eskalation_soll(timestamptz) from public, anon, authenticated, service_role;
