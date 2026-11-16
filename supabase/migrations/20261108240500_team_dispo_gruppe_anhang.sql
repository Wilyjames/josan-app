-- =============================================================================
-- LAUF 4 · B.k7 · Team DISPO, part serveur — PIÈCE JOINTE (PDF) DANS LE GROUPE
-- « Dispo » (08.11.2026, voie hotfix ; manque signalé par KOMM-DESIGN-2, A 97rn ;
-- numéro 20261108240500 attribué par B, plage 240000-240999).
-- =============================================================================
-- QUOI : la liste blanche de dispo_gruppe_senden accepte UN fichier, VÉRIFIÉ par
--  le serveur — le client ne forge ni le nom ni le type :
--   · p_inhalt.dateiId : l'id d'une pièce DÉJÀ déposée (saveFile → app_state
--     'file:<id>', comme pour un DM). Forme [A-Za-z0-9_-]{1,80}, sinon 22023.
--   · la pièce EXISTE et l'appelant la LIT (app_state_lesbar), sinon 42501 ;
--   · son type stocké est application/pdf, sinon 22023 (« Anhang nur als PDF ») ;
--   · seulement sur une Nachricht ou une Empfehlung (les arts à fichier du DM,
--     DATEI_ARTEN, ∩ les arts du groupe) : jamais sur une audio ni un Verweis.
--  Le serveur pose alors dateiId et dateiName — le NOM vient de la pièce stockée
--  (200 caractères au plus), jamais du client. Un dateiName envoyé seul est jeté.
--  Les octets ne sont jamais recopiés dans le message.
--
-- FUSION : dispo_gruppe_senden part de 20261108240300 (B.k5 : weitergeleitet,
--  kontakt, erwaehnt) — inchangée, plus le bloc ANHANG et deux clés de sortie.
--  Rien d'autre n'est réécrit.
--
-- DROITS : inchangés — la même porte (dispo_gruppe_mitglied), plus la lecture de
--  la pièce (app_state_lesbar). Aucune table, aucun DELETE, aucun trigger.
-- Rejouable (create or replace).
-- ROLLBACK : rejouer la définition de dispo_gruppe_senden de 20261108240300.
-- Banc : src/__tests__/team-ma-dispo-k7/gruppe-anhang-pglite.test.js (mutants à la fin).
-- =============================================================================

-- ------------------------------------------------------------
-- GROUPE « Dispo » — version 20261108240300 + ANHANG (dateiId vérifiée, dateiName du serveur).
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
  -- 240500 · ANHANG : une pièce déjà déposée, lue par l'appelant, en PDF ; le nom vient du serveur.
  if p_inhalt ? 'dateiId' and jsonb_typeof(p_inhalt -> 'dateiId') <> 'null' then
    v_did := case when jsonb_typeof(p_inhalt -> 'dateiId') = 'string' then p_inhalt ->> 'dateiId' end;
    if v_did is null or v_did !~ '^[A-Za-z0-9_-]{1,80}$' then
      raise exception 'Anhang ungültig' using errcode = '22023';
    end if;
    if coalesce(nullif(p_inhalt ->> 'art', ''), 'nachricht') not in ('nachricht', 'empfehlung') then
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
