-- =============================================================================
-- LAUF 4 · B.k5 · Team DISPO, part serveur — points 3, 7 (P2-7, P2-11) :
-- « WEITERGELEITET », LA CARTE CONTACT ET L'ERWÄHNUNG
-- (08.11.2026, voie hotfix, lot A ubiu ; plage 20261108240000-240999 ; maquette
-- coord/uebergabe maquettes/kommunikation/p/team-app.html : « Weiterleiten » →
-- bulle « Weitergeleitet », message « contact » (nom + rôle), « @Du » et l'onglet
-- « Erwähnungen » de la cloche).
-- =============================================================================
-- QUOI : deux portes d'envoi gagnent trois champs de contenu, VÉRIFIÉS par le
--  serveur — le client ne les forge pas :
--   · weitergeleitet_von {quelle: 'dm'|'gruppe', id} : la source EXISTE et
--     l'appelant la LIT (DM : il y est beteiligt ; groupe Dispo : il en est
--     membre). Le serveur pose alors weitergeleitet = true ; la référence n'est
--     pas recopiée. Un « weitergeleitet » envoyé tel quel par le client est jeté.
--   · kontakt (uuid d'un profil) : un membre ACTIF de la Disposition (jamais un
--     Mitarbeiter ni un Testkonto). Le serveur pose un INSTANTANÉ
--     {id, vorname, rolle} — le prénom (dispo_anzeige_vorname), jamais un e-mail.
--   · erwaehnt (uuid[], 20 au plus) : chaque mentionné est DESTINATAIRE du DM,
--     ou MEMBRE du groupe Dispo ; jamais soi-même.
--  La CLOCHE « Erwähnung » (typ dispo_erwaehnung, P2-7) part du serveur vers
--  chaque mentionné, et sonne MÊME en sourdine (P2-11) : la sourdine du DM
--  (trg_05_dispo_dm_stumm, 240100) ne tait que dispo_nachricht, celle du groupe
--  (dispo_gruppe_stumm) n'est pas lue pour l'Erwähnung. Dans le groupe, un
--  mentionné reçoit l'Erwähnung À LA PLACE de la cloche ordinaire (une seule).
--  La cloche ne porte jamais le texte.
--
-- FUSION : dispo_nachricht_senden part de la version 20261108210000
--  (sonder.aufgabe_geben, ACCEPTÉ, B.dispo) — inchangée, plus les trois champs.
--  dispo_gruppe_senden part de 20261106150100 — inchangée, plus les trois champs
--  et l'Erwähnung. Rien d'autre n'est réécrit. Les groupes team_gruppen_* ne
--  portent qu'un texte (pas de contenu jsonb) : hors de cette migration.
--
-- DROITS : inchangés — les mêmes portes (_dispo_nachricht_ich, dispo_gruppe_mitglied).
-- Rejouable (create or replace).
-- ROLLBACK : rejouer 20261108210000 (dispo_nachricht_senden) et 20261106150100
--  (dispo_gruppe_senden) ; drop function public._dispo_kontakt_karte(uuid).
-- Banc : src/__tests__/team-dispo-server/senden-inhalt-pglite.test.js
--  (mutant SENDEN_MUTANT=1 : sans la vérification de la source, ② tombe).
-- =============================================================================

-- ------------------------------------------------------------
-- L'instantané d'une carte contact : un membre actif de la Disposition, ou null.
-- ------------------------------------------------------------
create or replace function public._dispo_kontakt_karte(p_profil uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('id', p.id, 'vorname', public.dispo_anzeige_vorname(p.name, p.email),
                            'rolle', coalesce(nullif(btrim(coalesce(p.drole, '')), ''), 'disposition'))
    from public.profiles p
   where p.id = p_profil and public.dispo_gruppe_mitglied(p.id);
$$;
revoke execute on function public._dispo_kontakt_karte(uuid) from public, anon, authenticated;

-- ------------------------------------------------------------
-- DM (state:dispomsgs) — version 20261108210000 + weitergeleitet / kontakt / erwaehnt.
-- ------------------------------------------------------------
create or replace function public.dispo_nachricht_senden(p_msg jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich    record;
  v_l    jsonb;
  v_id   text := btrim(coalesce(p_msg ->> 'id', ''));
  v_art  text := nullif(btrim(coalesce(p_msg ->> 'art', '')), '');
  v_m    jsonb;
  v_fwd  jsonb := p_msg -> 'weitergeleitet_von';
  v_q    jsonb;
  v_k    jsonb := null;
  v_erw  uuid[] := '{}';
  v_e    text;
  v_vorname text;
  v_u    uuid;
  v_mail text;
begin
  select * into ich from public._dispo_nachricht_ich();
  if jsonb_typeof(p_msg) is distinct from 'object' then raise exception 'Nachricht fehlt' using errcode = '22023'; end if;
  if v_id = '' or length(v_id) > 120 then raise exception 'Nachricht ohne Id' using errcode = '22023'; end if;
  if v_art is not null and v_art not in ('nachricht', 'frage', 'aufgabe', 'empfehlung', 'verweis', 'erinnerung', 'audio') then
    raise exception 'Art nicht möglich (%)', v_art using errcode = '22023';
  end if;
  -- 20261108210000 · sonder.aufgabe_geben (Wilfrid, 8ost 2) : une AUFGABE ne part que
  -- si l'expéditeur porte le droit. Les autres arts ne changent pas.
  if v_art = 'aufgabe' and not public.hat_recht('sonder.aufgabe_geben') then
    raise exception 'Keine Berechtigung — Aufgaben geben (sonder.aufgabe_geben)' using errcode = '42501';
  end if;
  if length(coalesce(p_msg ->> 'text', '')) > 4000 or length(coalesce(p_msg ->> 'titel', '')) > 140 then
    raise exception 'Nachricht zu lang' using errcode = '22023';
  end if;
  if coalesce(jsonb_array_length(case when jsonb_typeof(p_msg -> 'to') = 'array' then p_msg -> 'to' end), 0)
   + coalesce(jsonb_array_length(case when jsonb_typeof(p_msg -> 'toIds') = 'array' then p_msg -> 'toIds' end), 0) = 0 then
    raise exception 'Kein Empfänger' using errcode = '22023';
  end if;
  v_l := public._dispo_nachrichten_lesen();
  if exists (select 1 from jsonb_array_elements(v_l) x where x ->> 'id' = v_id) then
    raise exception 'Nachricht % existiert schon', v_id using errcode = '23505';
  end if;
  -- 240300 · WEITERGELEITET : la source existe et je la lis.
  if v_fwd is not null and jsonb_typeof(v_fwd) <> 'null' then
    if jsonb_typeof(v_fwd) <> 'object' or coalesce(v_fwd ->> 'quelle', '') not in ('dm', 'gruppe') or coalesce(v_fwd ->> 'id', '') = '' then
      raise exception 'Weiterleitung ungültig' using errcode = '22023';
    end if;
    if v_fwd ->> 'quelle' = 'dm' then
      select x into v_q from jsonb_array_elements(v_l) x where x ->> 'id' = v_fwd ->> 'id';
      if v_q is null or not public._dispo_nachricht_beteiligt(v_q, ich.o_id, ich.o_email, 'beide') then
        raise exception 'Keine Berechtigung — Quelle nicht lesbar' using errcode = '42501';
      end if;
    elsif not (public.dispo_gruppe_mitglied(ich.o_id)
               and exists (select 1 from public.dispo_gruppe_nachrichten n where n.id = v_fwd ->> 'id' and n.zurueckgezogen_am is null)) then
      raise exception 'Keine Berechtigung — Quelle nicht lesbar' using errcode = '42501';
    end if;
  end if;
  -- 240300 · KONTAKT : un membre actif de la Disposition, en instantané.
  if p_msg ? 'kontakt' and jsonb_typeof(p_msg -> 'kontakt') <> 'null' then
    begin v_k := public._dispo_kontakt_karte((p_msg ->> 'kontakt')::uuid);
    exception when invalid_text_representation then raise exception 'Kontakt ungültig' using errcode = '22023'; end;
    if v_k is null then raise exception 'Keine Berechtigung — Kontakt nicht teilbar' using errcode = '42501'; end if;
  end if;
  -- Was der Server setzt, nie der Client : Absender, Vermerke, Reaktionen, Antwort, Aufgabe ;
  -- 240300 : Weiterleitung, Kontakt, Erwähnungen (vérifiés ci-dessus et ci-dessous).
  v_m := (p_msg - 'from' - 'fromId' - 'fromName' - 'readBy' - 'gelesenAm' - 'zugestellt' - 'reaktionen' - 'antwort' - 'aufgabe'
                - 'weitergeleitet' - 'weitergeleitet_von' - 'kontakt' - 'erwaehnt')
      || jsonb_build_object('id', v_id, 'from', ich.o_email, 'fromId', ich.o_id::text, 'readBy', '[]'::jsonb, 'zugestellt', '{}'::jsonb)
      || case when ich.o_name is null then '{}'::jsonb   -- m-d : ein Name, der eine Adresse ist, wird nie fromName
              when strpos(ich.o_name, '@') > 0 then jsonb_build_object('fromName', public.dispo_anzeige_vorname(ich.o_name, ich.o_email))
              else jsonb_build_object('fromName', ich.o_name) end
      || case when coalesce(p_msg ->> 'ts', '') = '' then jsonb_build_object('ts', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')) else '{}'::jsonb end
      || case when v_fwd is not null and jsonb_typeof(v_fwd) <> 'null' then jsonb_build_object('weitergeleitet', true) else '{}'::jsonb end
      || case when v_k is not null then jsonb_build_object('kontakt', v_k) else '{}'::jsonb end;
  -- 240300 · ERWÄHNT : chaque mentionné est destinataire de CE message, jamais moi.
  if p_msg ? 'erwaehnt' and jsonb_typeof(p_msg -> 'erwaehnt') <> 'null' then
    if jsonb_typeof(p_msg -> 'erwaehnt') <> 'array' or jsonb_array_length(p_msg -> 'erwaehnt') > 20 then
      raise exception 'Erwähnungen ungültig' using errcode = '22023';
    end if;
    for v_e in select distinct x from jsonb_array_elements_text(p_msg -> 'erwaehnt') x loop
      v_u := null; v_mail := null;
      begin select p.id, lower(btrim(coalesce(p.email, ''))) into v_u, v_mail from public.profiles p where p.id = v_e::uuid;
      exception when invalid_text_representation then raise exception 'Erwähnungen ungültig' using errcode = '22023'; end;
      if v_u is null or v_u = ich.o_id or not public._dispo_nachricht_beteiligt(v_m, v_u, v_mail, 'an') then
        raise exception 'Keine Berechtigung — Erwähnung nur für Empfänger' using errcode = '42501';
      end if;
      v_erw := v_erw || v_u;
    end loop;
    if cardinality(v_erw) > 0 then v_m := v_m || jsonb_build_object('erwaehnt', to_jsonb(v_erw)); end if;
  end if;
  perform public._dispo_nachrichten_schreiben(v_l || jsonb_build_array(v_m));
  -- La cloche « Erwähnung » : même en sourdine (P2-11), jamais le texte.
  if cardinality(v_erw) > 0 then
    v_vorname := public.dispo_anzeige_vorname(ich.o_name, ich.o_email);
    foreach v_u in array v_erw loop
      perform public.notification_upsert(v_u, 'dispo_erwaehnung', 'wichtig'::public.notification_prioritaet,
        'Erwähnung von ' || v_vorname, 'Im Dispo-Team öffnen, um sie zu lesen.', jsonb_build_object('dispoTeam', ich.o_email),
        'dm:' || v_id || ':erw:konto:' || v_u::text, ich.o_id);
    end loop;
  end if;
  return v_m;
end;
$$;
revoke execute on function public.dispo_nachricht_senden(jsonb) from public, anon;
grant execute on function public.dispo_nachricht_senden(jsonb) to authenticated, service_role;

-- ------------------------------------------------------------
-- GROUPE « Dispo » — version 20261106150100 + weitergeleitet / kontakt / erwaehnt.
-- ------------------------------------------------------------
create or replace function public.dispo_gruppe_senden(p_id text, p_inhalt jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  v_vorname text;
  v_neu boolean;
  m record;
  v_fwd jsonb;
  v_q   jsonb;
  v_ich_email text;
  v_k   jsonb := null;
  v_erw uuid[] := '{}';
  v_e   text;
  v_pid uuid;
  v_inhalt jsonb;
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_inhalt is null or jsonb_typeof(p_inhalt) <> 'object' then raise exception 'Inhalt fehlt' using errcode = '22023'; end if;
  -- Décision 06.11 : Nachricht, Sprachnachricht, Empfehlung, Verweis — jamais Aufgabe, Frage, Erinnerung.
  if coalesce(nullif(p_inhalt ->> 'art', ''), 'nachricht') not in ('nachricht', 'audio', 'empfehlung', 'verweis') then
    raise exception 'In der Gruppe nicht möglich' using errcode = '22023';
  end if;
  -- 240300 · WEITERGELEITET : la source existe et je la lis.
  v_fwd := p_inhalt -> 'weitergeleitet_von';
  if v_fwd is not null and jsonb_typeof(v_fwd) <> 'null' then
    if jsonb_typeof(v_fwd) <> 'object' or coalesce(v_fwd ->> 'quelle', '') not in ('dm', 'gruppe') or coalesce(v_fwd ->> 'id', '') = '' then
      raise exception 'Weiterleitung ungültig' using errcode = '22023';
    end if;
    if v_fwd ->> 'quelle' = 'gruppe' then
      if not exists (select 1 from public.dispo_gruppe_nachrichten n where n.id = v_fwd ->> 'id' and n.zurueckgezogen_am is null) then
        raise exception 'Keine Berechtigung — Quelle nicht lesbar' using errcode = '42501';
      end if;
    else
      select lower(btrim(coalesce(p.email, ''))) into v_ich_email from public.profiles p where p.id = ich;
      select x into v_q from jsonb_array_elements(public._dispo_nachrichten_lesen()) x where x ->> 'id' = v_fwd ->> 'id';
      if v_q is null or not public._dispo_nachricht_beteiligt(v_q, ich, v_ich_email, 'beide') then
        raise exception 'Keine Berechtigung — Quelle nicht lesbar' using errcode = '42501';
      end if;
    end if;
  end if;
  -- 240300 · KONTAKT
  if p_inhalt ? 'kontakt' and jsonb_typeof(p_inhalt -> 'kontakt') <> 'null' then
    begin v_k := public._dispo_kontakt_karte((p_inhalt ->> 'kontakt')::uuid);
    exception when invalid_text_representation then raise exception 'Kontakt ungültig' using errcode = '22023'; end;
    if v_k is null then raise exception 'Keine Berechtigung — Kontakt nicht teilbar' using errcode = '42501'; end if;
  end if;
  -- 240300 · ERWÄHNT : membres du groupe, jamais moi.
  if p_inhalt ? 'erwaehnt' and jsonb_typeof(p_inhalt -> 'erwaehnt') <> 'null' then
    if jsonb_typeof(p_inhalt -> 'erwaehnt') <> 'array' or jsonb_array_length(p_inhalt -> 'erwaehnt') > 20 then
      raise exception 'Erwähnungen ungültig' using errcode = '22023';
    end if;
    for v_e in select distinct x from jsonb_array_elements_text(p_inhalt -> 'erwaehnt') x loop
      begin v_pid := v_e::uuid;
      exception when invalid_text_representation then raise exception 'Erwähnungen ungültig' using errcode = '22023'; end;
      if v_pid = ich or not public.dispo_gruppe_mitglied(v_pid) then
        raise exception 'Keine Berechtigung — Erwähnung nur für Mitglieder' using errcode = '42501';
      end if;
      v_erw := v_erw || v_pid;
    end loop;
  end if;
  -- m5 : liste blanche — der Absender kommt NUR aus auth.uid() ; Vermerke und Reaktionen NUR aus ihren Tabellen.
  v_inhalt := (select coalesce(jsonb_object_agg(e.k, e.v), '{}'::jsonb) from jsonb_each(p_inhalt) as e(k, v)
                where e.k in ('text', 'art', 'titel', 'verweis', 'zitat', 'audio'))
           || case when v_fwd is not null and jsonb_typeof(v_fwd) <> 'null' then jsonb_build_object('weitergeleitet', true) else '{}'::jsonb end
           || case when v_k is not null then jsonb_build_object('kontakt', v_k) else '{}'::jsonb end
           || case when cardinality(v_erw) > 0 then jsonb_build_object('erwaehnt', to_jsonb(v_erw)) else '{}'::jsonb end;
  insert into public.dispo_gruppe_nachrichten (id, von, inhalt)
  values (p_id, ich, v_inhalt)
  on conflict (id) do nothing
  returning true into v_neu;
  if not coalesce(v_neu, false) then
    return jsonb_build_object('id', p_id, 'neu', false);
  end if;
  insert into public.dispo_gruppe_vermerke (nachricht_id, profil, zugestellt_am, gelesen_am) values (p_id, ich, now(), now())
  on conflict do nothing;
  select public.dispo_anzeige_vorname(p.name, p.email) into v_vorname   -- MJ-A : jamais un e-mail
    from public.profiles p where p.id = ich;
  for m in select p.id from public.profiles p
            where public.dispo_gruppe_mitglied(p.id) and p.id <> ich
              and not (p.id = any (v_erw))   -- 240300 : le mentionné reçoit l'Erwähnung à la place
              and not coalesce((select s.stumm from public.dispo_gruppe_stumm s where s.profil = p.id), false) loop
    perform public.notification_upsert(m.id, 'dispo_nachricht', 'wichtig'::public.notification_prioritaet,
      'Dispo · ' || v_vorname, 'Im Dispo-Team öffnen, um sie zu lesen.', jsonb_build_object('dispoTeam', 'gruppe:dispo'),
      'dg:' || p_id || ':konto:' || m.id::text, ich);
  end loop;
  -- 240300 · la cloche « Erwähnung » : même en sourdine (P2-11).
  foreach v_pid in array v_erw loop
    perform public.notification_upsert(v_pid, 'dispo_erwaehnung', 'wichtig'::public.notification_prioritaet,
      'Erwähnung von ' || v_vorname || ' · Dispo', 'Im Dispo-Team öffnen, um sie zu lesen.', jsonb_build_object('dispoTeam', 'gruppe:dispo'),
      'dg:' || p_id || ':erw:konto:' || v_pid::text, ich);
  end loop;
  return jsonb_build_object('id', p_id, 'neu', true);
end $$;
revoke execute on function public.dispo_gruppe_senden(text, jsonb) from public, anon;
grant execute on function public.dispo_gruppe_senden(text, jsonb) to authenticated, service_role;
