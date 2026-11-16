-- =============================================================================
-- LAUF 4 · B.k7-s · Team DISPO, part serveur — lot y6dp (A), point e :
-- le groupe « Dispo » accepte aussi ERINNERUNG, FRAGE et AUFGABE (08.11.2026 ;
-- manque n° 5 de KOMM-DESIGN-4 ; plage 20261108260500-260999 donnée par A).
-- =============================================================================
-- QUOI : la décision du 06.11 (« jamais Aufgabe, Frage, Erinnerung » dans le
--  groupe) est levée par A (y6dp e). Chaque art neuve est VÉRIFIÉE et ses champs
--  sont NORMALISÉS par le serveur, comme logic.js (nachrichtFehler / Bauen) :
--   · frage      : text non vide ; antworten = 2 à 4 chaînes distinctes, 40
--                  caractères au plus chacune, sinon 22023 ;
--   · aufgabe    : hat_recht('sonder.aufgabe_geben') sinon 42501 (comme le DM,
--                  20261108210000) ; titel non vide sinon 22023 ; faellig
--                  facultatif, une date lisible sinon 22023 ; text vide = titel ;
--   · erinnerung : sichtbarAb = un instant lisible, sinon 22023 ; rendu en ISO UTC.
--   · dringend   : seulement le booléen true (toute art) ; autre valeur jetée.
--  Les champs d'une art ne passent qu'avec elle (antworten sans frage : jetés).
--  Le PDF (240500) suit DATEI_ARTEN ∩ arts du groupe : nachricht, frage,
--  aufgabe, empfehlung (jamais audio, verweis, erinnerung).
--
-- DÉCIDÉ (pas demandé) : sichtbarAb est l'instant AFFICHÉ par la carte
--  (« Freitag ») ; le groupe ne cache pas la carte avant (ce serait réécrire
--  dispo_gruppe_lesen, que 260400 réécrit déjà sur une autre branche) ; aucune
--  réponse à une Frage ni aucun « erledigt » de groupe ici (le manque dit
--  « accepte » ; « erledigt » est traité pour le fil Alle au point c).
--
-- FUSION : dispo_gruppe_senden part de 20261108240500 — inchangée sauf la liste
--  des arts, le bloc ARTEN, la garde d'art du PDF et la sortie m5.
-- DROITS : inchangés (même porte dispo_gruppe_mitglied, plus hat_recht pour une
--  Aufgabe, comme le DM). Aucune table, aucun DELETE, aucun trigger.
-- Rejouable (create or replace).
-- ROLLBACK : rejouer la définition de dispo_gruppe_senden de 20261108240500.
-- Banc : src/__tests__/team-dispo-server-k7/gruppe-arten-pglite.test.js.
-- =============================================================================

-- ------------------------------------------------------------
-- GROUPE « Dispo » — version 20261108240500 + ARTEN (Frage, Aufgabe, Erinnerung).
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
  v_did  text;
  v_dkopf jsonb := null;
  v_dname text;
  v_art  text := coalesce(nullif(p_inhalt ->> 'art', ''), 'nachricht');
  v_extra jsonb := '{}'::jsonb;
  v_ant  jsonb;
  v_ts   timestamptz;
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_inhalt is null or jsonb_typeof(p_inhalt) <> 'object' then raise exception 'Inhalt fehlt' using errcode = '22023'; end if;
  -- 260500 (y6dp e) : la décision du 06.11 est levée — Frage, Aufgabe, Erinnerung en plus.
  if v_art not in ('nachricht', 'audio', 'empfehlung', 'verweis', 'frage', 'aufgabe', 'erinnerung') then
    raise exception 'In der Gruppe nicht möglich' using errcode = '22023';
  end if;
  -- 260500 · ARTEN : chaque art neuve vérifiée, ses champs normalisés par le serveur.
  if v_art = 'frage' then
    if btrim(coalesce(p_inhalt ->> 'text', '')) = '' then raise exception 'Frage eingeben' using errcode = '22023'; end if;
    if jsonb_typeof(p_inhalt -> 'antworten') is distinct from 'array'
       or exists (select 1 from jsonb_array_elements(p_inhalt -> 'antworten') x
                   where jsonb_typeof(x) <> 'string' or btrim(x #>> '{}') = '' or length(btrim(x #>> '{}')) > 40) then
      raise exception 'Zwei bis vier Antworten' using errcode = '22023';
    end if;
    select coalesce(jsonb_agg(d.a order by d.o), '[]'::jsonb) into v_ant
      from (select btrim(t.x) as a, min(t.n) as o
              from jsonb_array_elements_text(p_inhalt -> 'antworten') with ordinality as t(x, n)
             group by btrim(t.x)) d;
    if jsonb_array_length(v_ant) < 2 or jsonb_array_length(v_ant) > 4 then
      raise exception 'Zwei bis vier Antworten' using errcode = '22023';
    end if;
    v_extra := jsonb_build_object('antworten', v_ant);
  elsif v_art = 'aufgabe' then
    if not public.hat_recht('sonder.aufgabe_geben') then
      raise exception 'Keine Berechtigung — Aufgabe geben' using errcode = '42501';
    end if;
    if btrim(coalesce(p_inhalt ->> 'titel', '')) = '' then raise exception 'Titel der Aufgabe fehlt' using errcode = '22023'; end if;
    if coalesce(p_inhalt ->> 'faellig', '') <> '' then
      begin v_ts := (p_inhalt ->> 'faellig')::timestamptz;
      exception when others then raise exception 'Fälligkeit ungültig' using errcode = '22023'; end;
      v_extra := jsonb_build_object('faellig', btrim(p_inhalt ->> 'faellig'));
    end if;
  elsif v_art = 'erinnerung' then
    begin v_ts := nullif(btrim(coalesce(p_inhalt ->> 'sichtbarAb', '')), '')::timestamptz;
    exception when others then v_ts := null; end;
    if v_ts is null then raise exception 'Zeitpunkt der Erinnerung fehlt' using errcode = '22023'; end if;
    v_extra := jsonb_build_object('sichtbarAb', to_char(v_ts at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'));
  end if;
  if p_inhalt -> 'dringend' = 'true'::jsonb then v_extra := v_extra || jsonb_build_object('dringend', true); end if;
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
  -- 240500 · ANHANG : une pièce déjà déposée, lue par l'appelant, en PDF ; le nom vient du serveur.
  if p_inhalt ? 'dateiId' and jsonb_typeof(p_inhalt -> 'dateiId') <> 'null' then
    v_did := case when jsonb_typeof(p_inhalt -> 'dateiId') = 'string' then p_inhalt ->> 'dateiId' end;
    if v_did is null or v_did !~ '^[A-Za-z0-9_-]{1,80}$' then
      raise exception 'Anhang ungültig' using errcode = '22023';
    end if;
    if v_art not in ('nachricht', 'frage', 'aufgabe', 'empfehlung') then   -- 260500 : DATEI_ARTEN ∩ arts du groupe
      raise exception 'Anhang bei dieser Art nicht möglich' using errcode = '22023';
    end if;
    select j.wert into v_dkopf
      from public.app_state s cross join lateral public.audit_g6_datei_kopf(s.value) j
     where s.key = 'file:' || v_did and s.value is not null and jsonb_typeof(j.wert) = 'object';
    if v_dkopf is null or not public.app_state_lesbar('file:' || v_did) then
      raise exception 'Keine Berechtigung — Anhang nicht lesbar' using errcode = '42501';
    end if;
    if lower(btrim(coalesce(v_dkopf ->> 'type', ''))) <> 'application/pdf' then
      raise exception 'Anhang nur als PDF' using errcode = '22023';
    end if;
    v_dname := left(coalesce(nullif(btrim(coalesce(v_dkopf ->> 'name', '')), ''), 'Dokument.pdf'), 200);
  end if;
  -- m5 : liste blanche — der Absender kommt NUR aus auth.uid() ; Vermerke und Reaktionen NUR aus ihren Tabellen.
  v_inhalt := (select coalesce(jsonb_object_agg(e.k, e.v), '{}'::jsonb) from jsonb_each(p_inhalt) as e(k, v)
                where e.k in ('text', 'art', 'titel', 'verweis', 'zitat', 'audio'))
           || v_extra
           || case when v_art = 'aufgabe' and btrim(coalesce(p_inhalt ->> 'text', '')) = '' then jsonb_build_object('text', btrim(p_inhalt ->> 'titel')) else '{}'::jsonb end
           || case when v_fwd is not null and jsonb_typeof(v_fwd) <> 'null' then jsonb_build_object('weitergeleitet', true) else '{}'::jsonb end
           || case when v_k is not null then jsonb_build_object('kontakt', v_k) else '{}'::jsonb end
           || case when cardinality(v_erw) > 0 then jsonb_build_object('erwaehnt', to_jsonb(v_erw)) else '{}'::jsonb end
           || case when v_dkopf is not null then jsonb_build_object('dateiId', v_did, 'dateiName', v_dname) else '{}'::jsonb end;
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
