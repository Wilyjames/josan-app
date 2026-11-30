-- =============================================================================
-- 20261130196100 · M3 vague 4 G1, 30.11.2026 · C43 — LE DÉLAI D'ESCALADE D'UNE AUFGABE COURT DEPUIS LA RÉATTRIBUTION.
-- =============================================================================
-- DÉFAUT : public.aufgabe_eskalation_soll (corps prod de 20261130193000, md5 prosrc b36b0a3c6d377e9df08f48ea82b3ec0e)
--  compte les 24 h depuis createdAt (la pose). Depuis 193000, le porteur est dans l'id : une tâche RÉATTRIBUÉE ouvre
--  un nouvel épisode — mais son délai est celui de la pose. Une tâche posée il y a deux jours et réattribuée il y a
--  une heure est donc escaladée chez le poseur et la Geschäftsführung dès le tick suivant (« keine Rückmeldung seit
--  über 24 Stunden ») : le nouveau porteur n'a eu aucun délai.
-- CORRECTIF, SOUS UN INTERRUPTEUR NEUF AUS : read_from["koordination:eskalation_ab_uebergabe_1130"] = "an".
--  · CLIENT (koordination/repository.js todoSpeichern, seule porte qui change le porteur) : quand le porteur
--    (aufgabeEskalationTraeger : besitzerRolle, sinon besitzerId) change, la tâche reçoit uebergabeAm = maintenant
--    (ISO). Toujours écrit (une donnée, sans effet sous AUS) ; une tâche neuve n'en a pas (createdAt suffit).
--  · SERVEUR (ce fichier) : create or replace de public.aufgabe_eskalation_soll, CORPS DE DÉPART = CORPS PROD
--    (b36b0a3c, = 193000). Seul changement : sous la clé, le départ du délai est max(createdAt, uebergabeAm)
--    (uebergabeAm lu comme createdAt : ISO ou ms ; illisible → createdAt). Ids, destinataires, textes : inchangés.
--  · NAVIGATEUR (koordination/logic.js aufgabeEskalationAb, lu par eskalationsFaelligeAufgaben et
--    naechsteEskalationsZeit) : la même règle sous la même clé — parité gardée (banc).
--  AUS (défaut, clé absente) : octet pour octet le comportement de 193000.
-- EFFET PROD À LA POSE : aucun (clé absente ; prod 30.11 12:58Z : 0 escalade active, soll 0, 0 Aufgabe donnée encore
--  ouverte, 0 tâche portant uebergabeAm). À L'ALLUMAGE : une escalade ACTIVE d'une tâche réattribuée depuis moins de
--  24 h (avec le nouveau front) sort du soll et est retirée ; la garde 133000 (une ligne retirée identique ne revit pas)
--  la tiendrait alors retirée à uebergabeAm + 24 h. Contrôle juste avant l'allumage, attendu 0 :
--   select count(*) from public.notifications where typ = 'aufgabe_eskaliert' and zurueckgezogen_am is null
-- RÉSERVE (préexistante, 193000/133000, non élargie) : un retour au MÊME porteur (A → B → A) reprend l'id du premier
--  épisode A, retiré : il ne revit pas.
-- DROITS : re-émis à l'identique (SECURITY DEFINER, search_path '' ; revoke all from public, anon, authenticated,
--  service_role). Aucun DELETE, aucun DROP. Rejouable.
-- CONTRÔLE AVANT POSE (prod, lecture seule) : select md5(prosrc) from pg_proc where proname = 'aufgabe_eskalation_soll';
--  attendu AVANT : b36b0a3c6d377e9df08f48ea82b3ec0e ; APRÈS : 6a6f8cc56b4b82a926e0449f6ec9461f. Toute autre valeur avant : NE PAS poser.
-- ROLLBACK : supabase/rollback/20261130196100_eskalation_ab_uebergabe_inverse.sql (JAMAIS JOUÉ D'OFFICE).
-- BANCS : src/__tests__/v4-g1/eskalation-ab-uebergabe-pglite.test.js ; src/__tests__/v3-f1/eskalation-traeger-pglite.test.js ;
--  src/__tests__/l7-1130/l7-server-pglite.test.js.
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
      quelle_id := 'aufgabe-eskal:' || v_id || ':' || v_r || case when v_tr <> '' then ':' || v_tr else '' end;
      an := 'dispo:' || v_r;
      titel := 'Aufgabe eskaliert — keine Rückmeldung';
      text := coalesce(nullif(t ->> 'titel', ''), 'Aufgabe') || ' — ' || v_wer
        || ' hat seit über 24 Stunden nicht reagiert: keine Organisation vorgeschlagen, kein Status gesetzt.' || v_frist;
      return next;
    end loop;
  end loop;
end $$;
revoke all on function public.aufgabe_eskalation_soll(timestamptz) from public, anon, authenticated, service_role;
revoke all on function public.aufgabe_eskalation_soll(timestamptz) from public, anon, authenticated, service_role;
