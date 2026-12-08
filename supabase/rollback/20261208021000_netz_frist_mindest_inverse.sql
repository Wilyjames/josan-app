-- =============================================================================
-- INVERSE de 20261208021000_netz_frist_mindest.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que netz:frist_mindest_1208 est « an » (éteindre D'ABORD : la clé AUS rend déjà la lecture d'hier des
-- tâches, et le déclencheur ne touche plus rien).
-- ① rend EXACTEMENT les Fristen et les rappels journalisés (netz_frist_mindest_zurueck) ; ② retire le déclencheur ; ③ rend
-- aufgabe_eskalation_soll (20261130198200) et notify_auto_taeglich_soll (20261130132000) À L'OCTET ; ④ retire les aides ; le
-- journal n'est retiré que VIDE (sinon il reste, lu par personne) — aucun DELETE.
-- =============================================================================
do $inv$
begin
  if coalesce((select value ->> 'netz:frist_mindest_1208' from public.app_config where key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261208021000 refusé : netz:frist_mindest_1208 est an' using errcode = '55000';
  end if;
end
$inv$;

select public.netz_frist_mindest_zurueck();
drop trigger if exists netz_frist_mindest on public.netz_motor_vorgaenge;

-- les deux corps d'hier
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

create or replace function public.notify_auto_taeglich_soll(p_heute date default null)
returns table (objekt text, an text, typ text, prioritaet text, titel text, text text, ziel jsonb, daten jsonb, schon_heute text)
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  v_heute date := coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date);
  v_koord jsonb; t jsonb; v_frist jsonb; v_tag date; v_rolle text; v_id text; v_an text; v_titel text;
  -- L7 (30.11.2026) : ⑤ Vertagung échue, ⑥ Aushang sans Lesebestätigung
  v_ko jsonb; v_zu jsonb; v_bis text; v_bes text; v_grund text;
  v_brett jsonb; v_les jsonb; v_z jsonb; v_stand text; v_g text; v_gtag date; v_seit date; v_mid text; v_sig jsonb; v_gelesen boolean; v_m text[];
begin
  -- ① Unterweisung fällig (0..14 jours)
  return query
    select 'uw:' || m.schulung_id || ':' || m.ablauf_roh || ':ma:' || m.ma, 'ma:' || m.ma, 'unterweisung_faellig',
           case when m.tage <= 3 then 'wichtig' else 'info' end,
           case when m.tage = 0 then 'Deine Unterweisung läuft heute ab' else 'Deine Unterweisung läuft bald ab' end,
           coalesce(nullif(m.thema, ''), 'Unterweisung') || ' — gültig bis ' || to_char(m.ablauf, 'DD.MM.YYYY')
             || ' · Bitte vereinbare die Auffrischung mit der Verwaltung.',
           '{"tab": "profil"}'::jsonb,
           jsonb_build_object('schulungId', m.schulung_id, 'ablaufAm', m.ablauf_roh, 'auto', 'taeglich'),
           'uw-faellig:' || m.schulung_id || ':' || m.ablauf_roh || ':%'
      from public.uw_massgeblich(v_heute) m
     where m.tage between 0 and 14 and coalesce(m.ma, '') <> '';

  -- ② LN à signer : la demande vivante, née avant ce jour
  return query
    select distinct on (n.quelle_id, n.an)
           'ln:' || n.quelle_id, n.an, 'ln_unterschrift_angefordert', 'wichtig',
           'Erinnerung: Leistungsnachweis zur Unterschrift', n.text, n.ziel,
           coalesce(n.daten, '{}'::jsonb) || jsonb_build_object('auto', 'taeglich'),
           replace(replace(n.quelle_id, '%', '\%'), '_', '\_') || '%'
      from public.notifications n
     where n.quelle_id like 'ln-zur-unterschrift:%' and n.quelle_id not like '%:erinnerung:%'
       and n.zurueckgezogen_am is null and coalesce(n.an, '') <> ''
       and (n.created_at at time zone 'Europe/Berlin')::date < v_heute
     order by n.quelle_id, n.an, n.created_at;

  -- ③ Todo échu, au porteur (aufgabenErinnerungen)
  begin
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb -> 'todos' into v_koord
      from public.app_state a where a.key = 'state:koordination';
  exception when others then v_koord := null;                                 -- illisible → rien (n°266)
  end;
  if v_koord is not null and jsonb_typeof(v_koord) = 'array' then
    for t in select e from jsonb_array_elements(v_koord) e where jsonb_typeof(e) = 'object' loop
      if coalesce(t ->> 'status', '') not in ('offen', 'zugewiesen', 'in_arbeit', 'blockiert', 'unzureichend') then continue; end if;
      v_frist := case when t ->> 'organisationStatus' = 'akzeptiert' and coalesce(t ->> 'organisationDeadline', '') <> ''
                      then t -> 'organisationDeadline' else t -> 'deadline' end;
      v_tag := public.e6_js_berlin_tag(v_frist);
      if v_tag is null or v_tag > v_heute then continue; end if;
      v_id := btrim(coalesce(t ->> 'id', ''));
      if v_id = '' then continue; end if;
      v_rolle := btrim(coalesce(t ->> 'besitzerRolle', ''));
      v_an := null;
      if v_rolle <> '' and exists (select 1 from public.profiles p
                                    where p.drole = v_rolle or v_rolle = any (coalesce(p.droles, '{}'))) then
        v_an := 'dispo:' || v_rolle;
      elsif btrim(coalesce(t ->> 'besitzerId', '')) <> '' then
        v_an := 'konto:' || btrim(t ->> 'besitzerId');
      end if;
      if v_an is null then continue; end if;
      v_titel := btrim(coalesce(t ->> 'titel', ''));
      objekt := 'todo:' || v_id; an := v_an; typ := 'aufgabe_erinnerung';
      prioritaet := case when v_tag < v_heute then 'wichtig' else 'info' end;
      titel := case when v_tag < v_heute then 'Aufgabe überfällig' else 'Aufgabe heute fällig' end;
      text := case when v_tag < v_heute then 'Aufgabe überfällig seit ' || to_char(v_tag, 'DD.MM.YYYY') || ': ' || v_titel
                   else 'Aufgabe heute fällig: ' || v_titel end;
      ziel := '{"view": "todos"}'::jsonb;
      daten := jsonb_build_object('aufgabeId', v_id, 'auto', 'taeglich');
      schon_heute := 'aufgabe:' || replace(replace(v_id, '%', '\%'), '_', '\_') || ':erinnerung';
      return next;
    end loop;
  end if;

  -- ④ Échéance d'un document de la personne (la donnée du lot E6)
  return query
    select 'dok:' || s.quelle_id, s.an, s.typ, s.prioritaet, s.titel, s.text, s.ziel,
           coalesce(s.daten, '{}'::jsonb) || jsonb_build_object('auto', 'taeglich'),
           replace(replace(s.quelle_id, '%', '\%'), '_', '\_')
      from public.dok_ablauf_ma_soll(v_heute) s
     where s.an like 'ma:%' and s.an <> 'ma:*';                               -- la personne, pas le bureau

  -- ⑤ L7 · 30.11.2026 (C44) — UNE VERTAGUNG ÉCHUE REVIENT À SON ABTEILUNG.
  --    « Une situation revient à la date convenue » (koordination/repository.js#entscheidungVertagen) :
  --    le Kompass la remontait à l'écran, aucune cloche ne le disait. La dernière Vertagung vivante
  --    de chaque décision (kompass.js#aufschubFuer : art vertagt, motif, date, non retirée, la plus
  --    récente par `zeit`), dont la date est atteinte depuis 0..6 jours et qui n'est pas fermée
  --    (entscheidungen), sonne chez son `besitzer` (dispo:<rôle>, comme la cloche « vertagt »).
  --    INTERRUPTEUR read_from["notify:auto_taeglich_vertagung_1130"], AUS par défaut.
  if coalesce((select c.value ->> 'notify:auto_taeglich_vertagung_1130' from public.app_config c where c.key = 'read_from'), 'aus') = 'an' then
    begin
      select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb into v_ko
        from public.app_state a where a.key = 'state:koordination';
    exception when others then v_ko := null;
    end;
    v_zu := case when jsonb_typeof(v_ko -> 'entscheidungAufschuebe') = 'array' then v_ko -> 'entscheidungAufschuebe' else '[]'::jsonb end;
    for t in
      select distinct on (btrim(x.e ->> 'id')) x.e
        from jsonb_array_elements(v_zu) with ordinality as x(e, nr)
       where jsonb_typeof(x.e) = 'object' and x.e ->> 'art' = 'vertagt'
         and coalesce(x.e -> 'zurueckgezogen', 'false'::jsonb) <> 'true'::jsonb
         and btrim(coalesce(x.e ->> 'id', '')) <> '' and btrim(coalesce(x.e ->> 'grund', '')) <> ''
         and btrim(coalesce(x.e ->> 'bis', '')) <> ''
       order by btrim(x.e ->> 'id'), coalesce(x.e ->> 'zeit', '') desc, x.nr desc
    loop
      v_id := btrim(t ->> 'id'); v_bis := btrim(t ->> 'bis'); v_bes := btrim(coalesce(t ->> 'besitzer', ''));
      v_tag := public.e6_js_berlin_tag(to_jsonb(v_bis));
      if v_bes = '' or v_tag is null or v_tag > v_heute or v_tag < v_heute - 6 then continue; end if;
      if jsonb_typeof(v_ko -> 'entscheidungen') = 'array' and exists (
           select 1 from jsonb_array_elements(v_ko -> 'entscheidungen') g
            where jsonb_typeof(g) = 'object' and btrim(coalesce(g ->> 'id', '')) = v_id) then continue; end if;
      v_grund := btrim(coalesce(t ->> 'grund', ''));
      objekt := 'vertagung:' || v_id || ':' || v_bis; an := 'dispo:' || v_bes; typ := 'entscheidung_vertagung_faellig';
      prioritaet := 'wichtig';
      titel := 'Vertagung abgelaufen — Entscheidung wieder offen';
      text := '„' || coalesce(nullif(btrim(coalesce(t ->> 'text', '')), ''), 'Entscheidung') || '“ war bis '
        || to_char(v_tag, 'DD.MM.YYYY') || ' vertagt und steht wieder zur Entscheidung'
        || case when v_grund <> '' then ' (Grund der Vertagung: ' || v_grund || ').' else '.' end;
      ziel := '{"view": "koord"}'::jsonb;
      daten := jsonb_build_object('entscheidungId', v_id, 'bis', v_bis, 'auto', 'taeglich');
      schon_heute := 'entscheidung:' || replace(replace(v_id, '%', '\%'), '_', '\_') || ':vertagung-faellig';   -- aucun autre émetteur
      return next;
    end loop;
  end if;

  -- ⑥ L7 · 30.11.2026 (C48) — UN AUSHANG SANS LESEBESTÄTIGUNG EST RELANCÉ.
  --    Le rappel « Lesebestätigung fehlt » ne partait que d'un clic (SchwarzesBrett « Erinnern »,
  --    anschlaege/hooks.js#erinnerungNotifs). Ici, chaque jour 1..7 après la publication (ou le dernier
  --    changement de fond, inhaltGeaendertAm), chaque compte Mitarbeiter ACTIF (team_ma_konto : ni
  --    désactivé, ni sorti, ni Testkonto) visé par un Aushang en vigueur (Zielgruppe alle / mitarbeiter ;
  --    « sakra » seul n'est pas jugé ici) qui n'a pas signé la version d'aujourd'hui
  --    (logic.js#lesungGueltig, versionSigniert.js#gesehenGueltig) reçoit « Lesebestätigung fehlt ».
  --    Le bureau (dispo:*) n'est pas relancé ici : ses clés de signature sont par personne (d:<email>).
  --    INTERRUPTEUR read_from["notify:auto_taeglich_aushang_1130"], AUS par défaut.
  if coalesce((select c.value ->> 'notify:auto_taeglich_aushang_1130' from public.app_config c where c.key = 'read_from'), 'aus') = 'an' then
    begin
      select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb -> 'items' into v_brett
        from public.app_state a where a.key = 'state:anschlaege';
      select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb into v_les
        from public.app_state a where a.key = 'state:anschlag_lesungen';
    exception when others then v_brett := null; v_les := null;
    end;
    if jsonb_typeof(v_les) <> 'object' then v_les := '{}'::jsonb; end if;
    if jsonb_typeof(v_brett) = 'array' then
      select coalesce(array_agg(distinct btrim(p.mitarbeiter_id)), '{}') into v_m
        from public.profiles p
       where p.role = 'mitarbeiter' and btrim(coalesce(p.mitarbeiter_id, '')) <> '' and public.team_ma_konto(p.id);
      for t in select e from jsonb_array_elements(v_brett) e where jsonb_typeof(e) = 'object' loop
        v_id := btrim(coalesce(t ->> 'id', ''));
        if v_id = '' then continue; end if;
        -- en vigueur (logic.js#istGueltig : sans date, ou date lisible ≥ aujourd'hui ; illisible = en vigueur)
        v_g := btrim(coalesce(t ->> 'gueltigBis', ''));
        v_gtag := null;
        if v_g ~ '^\d{4}-\d{2}-\d{2}' then
          begin v_gtag := left(v_g, 10)::date; exception when others then v_gtag := null; end;
        elsif v_g ~ '^\d{1,2}[.\-/]\d{1,2}[.\-/]\d{4}$' then
          begin v_gtag := make_date(split_part(regexp_replace(v_g, '[.\-/]', '.', 'g'), '.', 3)::int,
                                    split_part(regexp_replace(v_g, '[.\-/]', '.', 'g'), '.', 2)::int,
                                    split_part(regexp_replace(v_g, '[.\-/]', '.', 'g'), '.', 1)::int);
          exception when others then v_gtag := null; end;
        end if;
        if v_gtag is not null and v_gtag < v_heute then continue; end if;
        -- visé : les Mitarbeiter (anschlagEmpfaenger : alle ou « mitarbeiter »)
        v_z := t -> 'zielgruppe';
        if not (v_z is null or jsonb_typeof(v_z) = 'null' or v_z in ('""'::jsonb, '"alle"'::jsonb, '"mitarbeiter"'::jsonb)
                or (jsonb_typeof(v_z) = 'array' and (v_z ? 'alle' or v_z ? 'mitarbeiter'))) then continue; end if;
        -- la fenêtre : jours 1..7 après la version en vigueur (la publication l'a déjà annoncée le jour même)
        v_stand := nullif(btrim(coalesce(t ->> 'inhaltGeaendertAm', '')), '');
        v_seit := public.e6_js_berlin_tag(to_jsonb(coalesce(v_stand, nullif(btrim(coalesce(t ->> 'ts', '')), ''))));
        if v_seit is null or v_heute < v_seit + 1 or v_heute > v_seit + 7 then continue; end if;
        foreach v_mid in array v_m loop
          v_sig := (v_les -> v_id) -> v_mid;
          if v_sig is null or jsonb_typeof(v_sig) = 'null' then v_gelesen := false;
          elsif jsonb_typeof(v_sig) = 'object' then
            if v_sig ? 'stand' then v_gelesen := nullif(v_sig ->> 'stand', '') is not distinct from v_stand;
            elsif v_stand is null then v_gelesen := coalesce(v_sig ->> 'wann', '') <> '';
            else v_gelesen := coalesce(v_sig ->> 'wann', '') <> '' and (v_sig ->> 'wann') > v_stand;
            end if;
          elsif jsonb_typeof(v_sig) = 'string' then
            v_gelesen := (v_sig #>> '{}') <> '' and (v_stand is null or (v_sig #>> '{}') > v_stand);
          else v_gelesen := v_sig not in ('false'::jsonb, '0'::jsonb);
          end if;
          if v_gelesen then continue; end if;
          objekt := 'aushang:' || v_id || ':ma:' || v_mid; an := 'ma:' || v_mid; typ := 'anschlag_erinnerung';
          prioritaet := 'wichtig'; titel := 'Lesebestätigung fehlt';
          text := coalesce(nullif(btrim(coalesce(t ->> 'titel', '')), ''), 'Aushang');
          ziel := '{"tab": "chat"}'::jsonb;
          daten := jsonb_build_object('anschlagId', v_id, 'auto', 'taeglich');
          schon_heute := 'anschlag\_erinnerung:' || replace(replace(v_id, '%', '\%'), '_', '\_') || ':ma:'
            || replace(replace(v_mid, '%', '\%'), '_', '\_');                          -- le rappel du clic « Erinnern » ce jour
          return next;
        end loop;
      end loop;
    end if;
  end if;
end $$;
revoke all on function public.notify_auto_taeglich_soll(date) from public, anon, authenticated;

drop function if exists public.netz_frist_mindest_zurueck();
drop function if exists public.netz_frist_mindest_anwenden(boolean);
drop function if exists public.netz_frist_mindest_profil(text, int);
drop function if exists public.netz_frist_mindest_gf();
drop function if exists public.netz_frist_mindest_tg();
drop function if exists public.netz_frist_mindest_aufgabe(jsonb, date);
drop function if exists public.netz_frist_mindest_aufgabe_roh(jsonb, date);
drop function if exists public.netz_frist_mindest_rechnen(date, date, text, int);
drop function if exists public.netz_frist_ausnahme(text, int);
drop function if exists public.netz_frist_mindest_tage();
drop function if exists public.netz_frist_mindest_an();
do $leer$
begin
  if not exists (select 1 from public.netz_frist_mindest_journal) then
    drop table public.netz_frist_mindest_journal;
  end if;
end
$leer$;
