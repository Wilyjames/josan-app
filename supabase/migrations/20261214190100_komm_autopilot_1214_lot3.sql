-- =============================================================================
-- 20261214190100 · AUTO-KOMM (14.12.2026) lot 3 — KOORDINATION SE CLÔT, LE CHAT DEVIENT UN FAIT, VON ALLEIN (sauf la paie).
-- Suite de 20261214190000 (même clé, même trace, même plafond). Ordre de la propriétaire (14.12) transmis par Z1.
-- =============================================================================
-- CLÉS : komm_autopilot_1214_an() (autopilot:kommunikation_1214 ET zwilling:autopilot_1214 = "an"). AUS : le tic rend
-- {"an": false} sans rien lire ni écrire — l'app d'aujourd'hui, bit pour bit. Chaque automatisme exige EN PLUS la clé
-- d'hier de sa source (la source n'existe que sous elle) :
--   K1 : koordination:befund_wiederkehr (le journal des faits de la Koordination, K23.7) ;
--   K2 : zwilling:ein_zustand_1213 (la file unique zwilling_fakten), et NON zwilling:q2_konzept_1213 (sous Q2, le
--        navigateur publie déjà la même règle « problem_gemeldet » dans la file : jamais deux faits pour un message).
-- -----------------------------------------------------------------------------
-- CE QUE CE FICHIER POSE (additif, rejouable ; aucune fonction d'hier redéfinie, aucune table existante modifiée sauf
-- la contrainte de sorte de la trace komm_autopilot_1214_spur, posée la veille par ce même lot et élargie de 3 sortes) :
--  ① K1 « Aufgabe schließt sich von allein » (concept §6 Koordination : « se proposent à la clôture ») : une Aufgabe
--     NÉE D'UNE MESURE (quelle = auto_vorschlag, refTabelle = koordination_wiederkehr — personne ne l'a confiée), encore
--     offen / zugewiesen / in_arbeit, posée depuis 14 jours au moins, dont le fait (faktenVerlauf, même refId) n'a plus
--     été revu depuis 14 jours → status erledigt, comme si le Teamleiter l'avait close : statusVerlauf
--     {wer: "automatisch"}, nachweis « Automatisch: seit 14 Tagen nicht mehr aufgetreten. », erledigtAm, updatedAt.
--     Réversible (Wiederöffnen, droit d'hier) : tout de suite, sans délai. Le témoin doit être VIVANT : le journal a
--     reçu au moins un fait dans les 2 derniers jours (sinon un poste éteint ferait passer tout pour « disparu »).
--     Écriture sous la version lue FOR UPDATE (version + 1 ; un autre appareil plus rapide → rien n'est écrit, le tic
--     suivant reprend). Les tâches confiées par une personne (zugewiesen, selbst) ne sont JAMAIS closes ici.
--  ② K2 « Problem melden wird ein Fakt » (concept §6 Chat : « un problème déclaré devient un événement de la boucle ») :
--     chaque message « Problem melden » non lu (from = ma, topic = problem, rd faux, 14 derniers jours) devient UN fait
--     zwilling_fakten (quelle ereignis, herkunft chat_problem, regel problem_gemeldet), titulaire le profil
--     einsatzleiter (le besitzer de la règle Q2 du navigateur). Identifiant déterministe (md5 de l'id du message) ;
--     objet : la personne par son id technique (maId). JAMAIS le texte libre (il peut porter une donnée de santé),
--     jamais un nom. Le fait se ferme seul (offen = false, jamais effacé) dès que le message est lu, a disparu ou a
--     plus de 14 jours. La cloche, la distribution et la Vertretung : celles de la file (zwilling_fakten_lesen,
--     zwilling_fakt_klingel : une fois par personne). Source lue : chat_kv_nachrichten (quelle state:msgs), sinon la
--     valeur d'app_state state:msgs.
--  ③ public.komm_autopilot_1214_lot3_ticken() (service_role seulement) et le job pg_cron « komm-autopilot-1214-lot3 »
--     (toutes les 30 min, décalé du tic du lot 1). Clés AUS : le job tourne et ne fait rien.
-- RÈGLES : komm:aufgabe_schliessen (niveau 3, 336 Std., témoin 48 Std.), komm:chat_problem_fakt (niveau 3, fenêtre 336 Std.),
-- lues dans komm_autopilot_1214_regel() (20261214190000) seulement. PROJEKTE (ordre de la propriétaire, 14.12) : une Aufgabe
-- dont le fait vise Projekte, LN, LV, Abrufe, Nachträge, Baustellen (ou la paie) n'est jamais close seule.
-- PAIE : rien lu, rien changé. Clés interdites : aucune lue ni présumée. Aucun DELETE. search_path '' ; REVOKE public/anon.
-- INVERSE : supabase/rollback/20261214190100_komm_autopilot_1214_lot3_inverse.sql (retire le job, neutralise le tic ;
-- n'efface rien, une tâche close reste close, un fait fermé reste fermé).
-- =============================================================================

-- la trace : trois sortes de plus --------------------------------------------------------------------------------------
alter table public.komm_autopilot_1214_spur drop constraint if exists komm_autopilot_1214_spur_art_check;
alter table public.komm_autopilot_1214_spur add constraint komm_autopilot_1214_spur_art_check
  check (art in ('vertretung_glocke', 'glocke_erloschen', 'weitergabe_angenommen', 'weitergabe_abgelehnt',
                 'weitergabe_glocke_erloschen', 'quittung_erinnerung', 'rueckgabe_erinnerung', 'erinnerung_erloschen', 'weitergabe_erinnerung',
                 'aufgabe_geschlossen', 'chat_problem_fakt', 'chat_problem_fakt_geschlossen'));

create or replace function public.komm_autopilot_1214_schalter(p_key text)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select (value ->> p_key) = 'an' from public.app_config where key = 'read_from'), false);
$$;
revoke all on function public.komm_autopilot_1214_schalter(text) from public, anon, authenticated;
grant execute on function public.komm_autopilot_1214_schalter(text) to service_role;

-- ① K1 : l'Aufgabe née d'une mesure se clôt quand son fait ne revient plus -------------------------------------------------
create or replace function public.komm_autopilot_1214_aufgaben_schliessen()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  c_tage   int := greatest(1, (public.komm_autopilot_1214_regel('komm:aufgabe_schliessen') ->> 'stunden')::int / 24);
  c_zeuge  int := greatest(1, (public.komm_autopilot_1214_regel('komm:aufgabe_schliessen') ->> 'zeuge_stunden')::int / 24);
  v_ziel   text;
  v_ver    bigint;
  v_roh    text;
  v_k      jsonb;
  v_todos  jsonb;
  v_verl   jsonb;
  v_heute  date := (now() at time zone 'Europe/Berlin')::date;
  v_ab     text;
  v_lebt   text;
  v_jetzt  text := to_char(now() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_neu    jsonb := '[]'::jsonb;
  t        jsonb;
  v_geb    timestamptz;
  v_zuletzt text;
  v_ids    text[] := '{}';
begin
  if not public.komm_autopilot_1214_schalter('koordination:befund_wiederkehr') or not public.komm_autopilot_1214_regel_an('komm:aufgabe_schliessen') then
    return jsonb_build_object('gelaufen', false);
  end if;
  v_ab := to_char(v_heute - c_tage, 'YYYY-MM-DD');
  select a.version, a.value into v_ver, v_roh from public.app_state a where a.key = 'state:koordination' for update;
  if v_roh is null then return jsonb_build_object('gelaufen', true, 'geschlossen', 0); end if;
  begin
    v_k := pg_catalog.regexp_replace(v_roh, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb;
  exception when others then
    return jsonb_build_object('gelaufen', true, 'geschlossen', 0, 'grund', 'unlesbar');   -- illisible → rien
  end;
  v_todos := v_k -> 'todos';
  v_verl := v_k -> 'faktenVerlauf';
  if jsonb_typeof(v_todos) is distinct from 'array' or jsonb_typeof(v_verl) is distinct from 'array' then
    return jsonb_build_object('gelaufen', true, 'geschlossen', 0);
  end if;
  -- le témoin vit-il ? (au moins un fait vu dans les 2 derniers jours)
  select max(d #>> '{}') into v_lebt
    from jsonb_array_elements(v_verl) e, jsonb_array_elements(case when jsonb_typeof(e -> 'tage') = 'array' then e -> 'tage' else '[]'::jsonb end) d
   where jsonb_typeof(e) = 'object';
  if v_lebt is null or v_lebt < to_char(v_heute - c_zeuge, 'YYYY-MM-DD') then
    return jsonb_build_object('gelaufen', true, 'geschlossen', 0, 'grund', 'zeuge_still');
  end if;
  for t in select e from jsonb_array_elements(v_todos) e loop
    if jsonb_typeof(t) = 'object'
       and coalesce(t ->> 'quelle', '') = 'auto_vorschlag'
       and coalesce(t ->> 'refTabelle', '') = 'koordination_wiederkehr'
       and coalesce(t ->> 'refId', '') <> ''
       and coalesce(t ->> 'status', 'offen') in ('offen', 'zugewiesen', 'in_arbeit') then
      v_geb := null;
      begin
        if jsonb_typeof(t -> 'createdAt') = 'number' then v_geb := to_timestamp((t ->> 'createdAt')::numeric / 1000);
        elsif jsonb_typeof(t -> 'createdAt') = 'string' and btrim(t ->> 'createdAt') <> '' then v_geb := (t ->> 'createdAt')::timestamptz;
        end if;
      exception when others then v_geb := null;
      end;
      -- Projekte (Projekte, LN, LV, Abrufe, Nachträge, Baustellen, Projekt-Doku) et paie : jamais seul (propriétaire, 14.12)
      select max(e ->> 'ziel') into v_ziel from jsonb_array_elements(v_verl) e
       where jsonb_typeof(e) = 'object' and e ->> 'faktId' = t ->> 'refId';
      if coalesce(v_ziel, '') ~* '^(projekt|ln|lv|abruf|nachtr|baustell|lohn|abwesenheit)'
         or coalesce(t ->> 'refId', '') ~* '(projekt|^ln[_:]|^lv[_:]|abruf|nachtrag|baustell|lohn|abwesenheit)' then
        v_neu := v_neu || jsonb_build_array(t);
        continue;
      end if;
      select max(d #>> '{}') into v_zuletzt
        from jsonb_array_elements(v_verl) e, jsonb_array_elements(case when jsonb_typeof(e -> 'tage') = 'array' then e -> 'tage' else '[]'::jsonb end) d
       where jsonb_typeof(e) = 'object' and e ->> 'faktId' = t ->> 'refId';
      if v_geb is not null and v_geb <= now() - make_interval(days => c_tage)
         and (v_zuletzt is null or v_zuletzt < v_ab) then
        t := t || jsonb_build_object(
          'status', 'erledigt', 'updatedAt', v_jetzt, 'erledigtAm', v_jetzt,
          'nachweis', 'Automatisch: seit ' || c_tage || ' Tagen nicht mehr aufgetreten.',
          'blockGrund', null, 'blockiertAm', null,
          'statusVerlauf', (case when jsonb_typeof(t -> 'statusVerlauf') = 'array' then t -> 'statusVerlauf' else '[]'::jsonb end)
            || jsonb_build_array(jsonb_build_object('von', coalesce(t ->> 'status', 'offen'), 'nach', 'erledigt',
                                                    'wer', 'automatisch', 'rolle', null, 'ts', v_jetzt)));
        v_ids := v_ids || (t ->> 'id');
      end if;
    end if;
    v_neu := v_neu || jsonb_build_array(t);
  end loop;
  if cardinality(v_ids) = 0 then return jsonb_build_object('gelaufen', true, 'geschlossen', 0); end if;
  update public.app_state
     set value = jsonb_set(v_k, '{todos}', v_neu)::text, version = coalesce(v_ver, 0) + 1, updated_at = now()
   where key = 'state:koordination' and version is not distinct from v_ver;
  if not found then return jsonb_build_object('gelaufen', true, 'geschlossen', 0, 'grund', 'version'); end if;
  perform public.komm_autopilot_1214_spur_schreiben('aufgabe_geschlossen',
    'Koordination: Aufgabe aus einer Messung automatisch erledigt — der Punkt ist seit ' || c_tage || ' Tagen nicht mehr aufgetreten.',
    cardinality(v_ids), null);
  return jsonb_build_object('gelaufen', true, 'geschlossen', cardinality(v_ids));
end;
$$;
revoke all on function public.komm_autopilot_1214_aufgaben_schliessen() from public, anon, authenticated;
grant execute on function public.komm_autopilot_1214_aufgaben_schliessen() to service_role;

-- ② K2 : le problème déclaré dans le Chat devient un fait de la file ---------------------------------------------------------
create or replace function public.komm_autopilot_1214_chat_probleme()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  c_tage int := greatest(1, (public.komm_autopilot_1214_regel('komm:chat_problem_fakt') ->> 'fenster_stunden')::int / 24);
  v_msgs jsonb := '[]'::jsonb;
  v_roh  text;
  m      jsonb;
  v_ts   timestamptz;
  v_id   text;
  v_ma   text;
  v_tag  date;
  v_war  boolean;
  v_ids  text[] := '{}';
  v_neu  int := 0;
  v_zu   int := 0;
begin
  if to_regclass('public.zwilling_fakten') is null or not public.komm_autopilot_1214_regel_an('komm:chat_problem_fakt')
     or not public.komm_autopilot_1214_schalter('zwilling:ein_zustand_1213')
     or public.komm_autopilot_1214_schalter('zwilling:q2_konzept_1213') then
    return jsonb_build_object('gelaufen', false);
  end if;
  if to_regclass('public.chat_kv_nachrichten') is not null then
    select coalesce(jsonb_agg(n.daten), '[]'::jsonb) into v_msgs from public.chat_kv_nachrichten n where n.quelle = 'state:msgs';
  end if;
  if jsonb_array_length(v_msgs) = 0 then
    select a.value into v_roh from public.app_state a where a.key = 'state:msgs';
    begin
      v_msgs := coalesce(pg_catalog.regexp_replace(v_roh, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb, '[]'::jsonb);
    exception when others then v_msgs := '[]'::jsonb;
    end;
    if jsonb_typeof(v_msgs) is distinct from 'array' then v_msgs := '[]'::jsonb; end if;
  end if;
  for m in select e from jsonb_array_elements(v_msgs) e where jsonb_typeof(e) = 'object' loop
    if coalesce(m ->> 'from', '') <> 'ma' or coalesce(m ->> 'topic', '') <> 'problem' or coalesce(m ->> 'id', '') = ''
       or coalesce(m ->> 'rd', 'false') not in ('false', '') then
      continue;
    end if;
    v_ts := null;
    begin
      if jsonb_typeof(m -> 'ts') = 'number' then v_ts := to_timestamp((m ->> 'ts')::numeric / 1000);
      elsif jsonb_typeof(m -> 'ts') = 'string' and btrim(m ->> 'ts') ~ '^[0-9]+$' then v_ts := to_timestamp((m ->> 'ts')::numeric / 1000);
      elsif jsonb_typeof(m -> 'ts') = 'string' and btrim(m ->> 'ts') <> '' then v_ts := (m ->> 'ts')::timestamptz;
      end if;
    exception when others then v_ts := null;
    end;
    if v_ts is null or v_ts < now() - make_interval(days => c_tage) then continue; end if;
    v_id := 'komm:chat_problem:' || md5(m ->> 'id');
    v_ma := case when coalesce(m ->> 'maId', '') ~ '^[A-Za-z0-9_:.#|-]{1,120}$' then m ->> 'maId' end;
    v_tag := (v_ts at time zone 'Europe/Berlin')::date;
    v_ids := v_ids || v_id;
    select z.offen into v_war from public.zwilling_fakten z where z.id = v_id;
    if v_war is distinct from true then v_neu := v_neu + 1; end if;
    insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, daten, frist, schwere, inhaber, geschuetzt)
    values (v_id, 'ereignis', 'chat_problem', 'problem_gemeldet', case when v_ma is null then null else 'person' end, v_ma,
            'Problem gemeldet (Chat) — klären',
            jsonb_build_object('tag', to_char(v_tag, 'YYYY-MM-DD'), 'ziel', 'msgs', 'handelt', 'einsatzleiter',
                               'ursache', 'Ein Mitarbeiter hat über „Problem melden“ ein Problem gemeldet; die Meldung ist noch ungelesen.',
                               'abschluss', 'Die Meldung ist gelesen und beantwortet.'),
            v_tag, 'orange', array['einsatzleiter']::text[], false)
    on conflict (id) do update set letzte_am = now(), offen = true, geschlossen_am = null;
  end loop;
  update public.zwilling_fakten z set offen = false, geschlossen_am = now()
   where z.offen and z.herkunft = 'chat_problem' and z.id like 'komm:chat_problem:%' and not (z.id = any (v_ids));
  get diagnostics v_zu = row_count;
  perform public.komm_autopilot_1214_spur_schreiben('chat_problem_fakt',
    'Chat: „Problem melden“ automatisch als Fakt an die Einsatzleitung gegeben (ohne Text, ohne Namen).', v_neu, null);
  perform public.komm_autopilot_1214_spur_schreiben('chat_problem_fakt_geschlossen',
    'Chat: Fakt „Problem gemeldet“ automatisch geschlossen — die Meldung ist gelesen.', v_zu, null);
  return jsonb_build_object('gelaufen', true, 'offen', cardinality(v_ids), 'neu', v_neu, 'geschlossen', v_zu);
end;
$$;
revoke all on function public.komm_autopilot_1214_chat_probleme() from public, anon, authenticated;
grant execute on function public.komm_autopilot_1214_chat_probleme() to service_role;

-- ③ le tic du lot 3 -----------------------------------------------------------------------------------------------------------
create or replace function public.komm_autopilot_1214_lot3_ticken()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.komm_autopilot_1214_an() then
    return jsonb_build_object('an', false);
  end if;
  return jsonb_build_object('an', true,
    'aufgaben', public.komm_autopilot_1214_aufgaben_schliessen(),
    'chat', public.komm_autopilot_1214_chat_probleme());
end;
$$;
revoke all on function public.komm_autopilot_1214_lot3_ticken() from public, anon, authenticated;
grant execute on function public.komm_autopilot_1214_lot3_ticken() to service_role;

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('komm-autopilot-1214-lot3', '26,56 * * * *', $job$ select public.komm_autopilot_1214_lot3_ticken() $job$);
  else
    raise notice 'pg_cron absent — job "komm-autopilot-1214-lot3" à activer au staging/prod.';
  end if;
end $$;
