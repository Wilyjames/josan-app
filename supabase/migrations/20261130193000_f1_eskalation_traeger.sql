-- =============================================================================
-- M3 vague 3 · F1 point 3 (30.11.2026) · C43 — L'ESCALADE D'UNE AUFGABE SE RÉARME POUR UN NOUVEAU PORTEUR.
-- =============================================================================
-- DÉFAUT (réserve 5.5) : l'id d'une escalade est « aufgabe-eskal:<todoId>:<destinataire> » (20261130131000 l.68,
--  ereignisse.js aufgabeEskalationId), sans le porteur. Une escalade retirée (le porteur a répondu) ne revit jamais
--  (20261130133000, et glocke:keine_auferstehung_1064 côté navigateur) : une tâche RÉATTRIBUÉE à une autre Abteilung,
--  revenue sans réponse, ne s'escalade plus jamais chez son poseur ni chez la Geschäftsführung.
-- CORRECTIF PUR (aucun interrupteur nouveau ; la famille reste sous koordination:eskalation_server_1130) :
--  public.aufgabe_eskalation_soll — create or replace, CORPS DE DÉPART = CORPS PROD (md5 prosrc 2ba0cb2b, lu en prod
--  le 30.11 ; = 20261130131000). Seul changement : le porteur (besitzerRolle, sinon besitzerId, espaces repliés comme
--  clean) s'ajoute à l'id : « aufgabe-eskal:<todoId>:<destinataire>:<porteur> ». Une tâche sans porteur garde l'id
--  d'avant. Le navigateur (ereignisse.js, aufgabeEskalationId / aufgabeEskalationTraeger) calcule le MÊME id :
--  parité gardée. Destinataires, titre, texte, priorité, ziel, délai de 24 h : inchangés. aufgabe_eskalation_fuehren
--  (c0f373a3, 133000) n'est pas touchée : sa sortie retire par le préfixe « aufgabe-eskal:% », sa garde compare
--  (quelle_id, an) — un nouveau porteur a un nouvel id, donc un nouvel épisode ; le même porteur garde le sien.
-- EFFET PROD À LA POSE (agrégats lus le 30.11 ~10:10Z) : aucun. Soll courant 0, 0 escalade active, 5 retirées
--  (aucune dans le soll). Si au moment de la pose une escalade est ACTIVE et due (contrôle :
--  select count(*) from public.notifications n join public.aufgabe_eskalation_soll(now()) s on s.quelle_id = n.quelle_id
--  and s.an = n.an where n.zurueckgezogen_am is null), elle est retirée et reposée une fois sous son nouvel id.
-- DROITS : re-émis à l'identique (SECURITY DEFINER, search_path '' ; revoke all from public, anon, authenticated,
--  service_role). Aucun DELETE, aucun DROP. Rejouable.
-- ROLLBACK : supabase/rollback/20261130193000_f1_eskalation_traeger_inverse.sql (JAMAIS JOUÉ D'OFFICE).
-- Bancs : src/__tests__/v3-f1/eskalation-traeger-pglite.test.js ; parité : src/__tests__/l7-1130/l7-server-pglite.test.js
-- =============================================================================
create or replace function public.aufgabe_eskalation_soll(p_jetzt timestamptz default now())
returns table (quelle_id text, an text, titel text, text text)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_todos jsonb; t jsonb; v_id text; v_poseur text; v_g text; v_zv text; v_geboren timestamptz;
  v_roh jsonb; v_frist text; v_wer text; v_r text; v_empf text[];
  v_tr text;   -- F1 (193000) : le PORTEUR de la tâche, dans l'id de l'escalade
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
