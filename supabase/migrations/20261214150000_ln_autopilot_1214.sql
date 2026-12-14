-- =============================================================================
-- 20261214150000 · Z1 / AUTO-LN (14.12.2026) — « LN & PROJEKTE LAUFEN VON ALLEIN » : LE REGISTRE DES ACTIONS AUTOMATIQUES.
-- Ordre de la propriétaire (14.12, transmis par Z1, travail/Z1/AUTO-SYSTEME-1214.md) : tout le système tourne seul, sauf la paie.
-- Clé du domaine : autopilot:ln_1214. Le serveur n'agit que si la clé maîtresse zwilling:autopilot_1214 est AUSSI « an ».
-- Les deux AUS (ou l'une des deux) = l'app d'aujourd'hui, bit pour bit : toutes les portes neuves répondent 55000, rien
-- n'est lu ni écrit.
-- =============================================================================
-- CE QUE POSE CETTE MIGRATION (ADDITIVE : une table neuve, des fonctions neuves ; AUCUNE fonction existante redéfinie,
-- AUCUN DELETE, AUCUN DROP) :
--  ① public.ln_autopilot_1214_an() — les deux clés « an » (read_from), lues une fois.
--  ② public.ln_autopilot_vorgaenge — une ligne par action automatique du domaine (art, schluessel unique) :
--       · réversible (sofort) : faellig_ab = maintenant, exécutée tout de suite par son exécutant (l'écran du
--         LN-Management ou l'edge ln-mail) ;
--       · irréversible ou partant chez un client : faellig_ab = maintenant + le délai d'Einspruch du moteur du Netz
--         (netz_motor_werte().einspruch_stunden, 1…168 ; sinon 24 h). Annulable pendant ce délai (Einspruch), puis
--         exécutée seule. Une cloche (UNE, au profil dispo:lnb, plafond 3 par personne et par jour de Berlin) dit
--         ce qui va partir et quand ; elle est retirée quand l'action part ou est arrêtée.
--     RLS, aucun accès direct ; tabellen_klassen 'system'. Jamais effacée : stand passe vorgemerkt → ausgefuehrt |
--     widersprochen | entfallen.
--  ③ portes (SECURITY DEFINER, search_path '') :
--       ln_autopilot_vormerken(art, schluessel, titel, grund, daten)  → la ligne (idempotent : la même action ne naît
--                                                                       qu'une fois) ;
--       ln_autopilot_ausgefuehrt(id, ergebnis)                         → ausgefuehrt, SEULEMENT si vorgemerkt et échue ;
--                                                                       trace « automatisch » au Verlauf (event_log) ;
--       ln_autopilot_entfallen(id, grund)                              → le cas s'est réglé seul (LN arrivé…) ;
--       ln_autopilot_einspruch(id, grund)                              → arrête une action pendant son délai (humain) ;
--       ln_autopilot_heute()                                           → « Heute automatisch erledigt: n » et ce qui
--                                                                       attend (Einspruch en cours), pour la carte.
--     Droit de l'appelant : une session avec le droit d'écrire les LN (hat_recht('schreiben.ln')) ou le droit du
--     LN-Versand (sonder.ln_mail_senden) ; sans session (auth.uid() nul) : le service (edge ln-mail) seulement, les
--     portes étant fermées à PUBLIC et anon.
-- PAIE : aucune table ni fonction de Lohn, Stundenzettel, Abwesenheit ou Zeitbefund ; aucun montant lu.
-- CLÉS INTERDITES : aucune lue. Destinataire : le PROFIL dispo:lnb (LN-Management), jamais les Funktionen du Tagesbericht.
-- INVERSE : supabase/rollback/20261214150000_ln_autopilot_1214_inverse.sql (n'efface rien, ferme les portes).
-- BANC : src/modules/ln/autopilot1214/__tests__/ln-autopilot-1214-pglite.test.js
-- Fiche : docs/schalter/autopilot-ln-1214.md
-- =============================================================================

-- ① les clés ------------------------------------------------------------------------------------------------------------
create or replace function public.ln_autopilot_1214_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'zwilling:autopilot_1214' from public.app_config c where c.key = 'read_from'), '') = 'an'
     and coalesce((select c.value ->> 'autopilot:ln_1214' from public.app_config c where c.key = 'read_from'), '') = 'an';
$$;
revoke all on function public.ln_autopilot_1214_an() from public, anon;
grant execute on function public.ln_autopilot_1214_an() to authenticated, service_role;

-- ② la table ------------------------------------------------------------------------------------------------------------
create table if not exists public.ln_autopilot_vorgaenge (
  id               bigint generated always as identity primary key,
  art              text not null check (art in ('anfrage_erstanforderung', 'anfrage_erinnerung', 'versand_nachholen')),
  schluessel       text not null check (schluessel ~ '^[A-Za-z0-9_.:|-]{1,200}$'),
  katalog_id       text not null check (katalog_id ~ '^[0-9a-f]{10}$'),
  sofort           boolean not null,
  titel            text not null check (char_length(titel) between 1 and 200),
  grund            text not null check (char_length(grund) between 3 and 500),
  daten            jsonb not null default '{}'::jsonb check (jsonb_typeof(daten) = 'object' and octet_length(daten::text) <= 8192),
  stand            text not null default 'vorgemerkt' check (stand in ('vorgemerkt', 'ausgefuehrt', 'widersprochen', 'entfallen')),
  faellig_ab       timestamptz not null,
  angelegt_am      timestamptz not null default now(),
  angelegt_von     uuid,
  erledigt_am      timestamptz,
  ergebnis         jsonb check (ergebnis is null or (jsonb_typeof(ergebnis) = 'object' and octet_length(ergebnis::text) <= 8192)),
  einspruch_von    uuid,
  einspruch_grund  text check (einspruch_grund is null or char_length(einspruch_grund) between 3 and 500),
  unique (art, schluessel)
);
create index if not exists ln_autopilot_vorgaenge_offen on public.ln_autopilot_vorgaenge (faellig_ab) where stand = 'vorgemerkt';
create index if not exists ln_autopilot_vorgaenge_erledigt on public.ln_autopilot_vorgaenge (erledigt_am) where stand = 'ausgefuehrt';
comment on table public.ln_autopilot_vorgaenge is
  'Z1 AUTO-LN (14.12.2026) : jede automatische Aktion des Bereichs LN & Projekte (Schlüssel autopilot:ln_1214 + zwilling:autopilot_1214). Nur über RPC. Nie löschen (stand).';
alter table public.ln_autopilot_vorgaenge enable row level security;
revoke all on table public.ln_autopilot_vorgaenge from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('ln_autopilot_vorgaenge', 'system', 'Z1 AUTO-LN (14.12) : Register der automatischen LN-Aktionen (Einspruchsfrist, Ausführung, Einspruch). Spur des Akts, nie gelöscht.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

-- ③ les portes ----------------------------------------------------------------------------------------------------------
-- le droit de l'appelant : service (sans session) ou une session qui écrit les LN / envoie les LN
create or replace function public.ln_autopilot_darf()
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then return true; end if;   -- PUBLIC et anon n'ont pas EXECUTE : sans session = le service
  return coalesce(public.hat_recht('schreiben.ln'), false) or coalesce(public.hat_recht('sonder.ln_mail_senden'), false);
end;
$$;
revoke all on function public.ln_autopilot_darf() from public, anon, authenticated, service_role;

-- les arts : la ligne du catalogue et la nature (sofort = réversible)
create or replace function public.ln_autopilot_art(p_art text)
returns jsonb language sql immutable set search_path = '' as $$
  select case p_art
    when 'anfrage_erstanforderung' then '{"katalog_id": "ba5bb34441", "sofort": true}'::jsonb
    when 'anfrage_erinnerung'      then '{"katalog_id": "790a060994", "sofort": false}'::jsonb
    when 'versand_nachholen'       then '{"katalog_id": "7fa320b8b6", "sofort": false}'::jsonb
  end;
$$;
revoke all on function public.ln_autopilot_art(text) from public, anon, authenticated, service_role;

create or replace function public.ln_autopilot_einspruch_stunden()
returns int language plpgsql stable security definer set search_path = '' as $$
declare w jsonb;
begin
  if to_regprocedure('public.netz_motor_werte()') is not null then
    begin
      execute 'select public.netz_motor_werte()' into w;
    exception when others then w := null;
    end;
  end if;
  return case when jsonb_typeof(w -> 'einspruch_stunden') = 'number'
              then greatest(1, least(168, (w ->> 'einspruch_stunden')::numeric::int)) else 24 end;
end;
$$;
revoke all on function public.ln_autopilot_einspruch_stunden() from public, anon, authenticated, service_role;

create or replace function public.ln_autopilot_zeile(v public.ln_autopilot_vorgaenge)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', v.id, 'art', v.art, 'schluessel', v.schluessel, 'katalog_id', v.katalog_id, 'sofort', v.sofort,
    'titel', v.titel, 'grund', v.grund, 'daten', v.daten, 'stand', v.stand, 'faellig_ab', v.faellig_ab,
    'faellig', v.stand = 'vorgemerkt' and v.faellig_ab <= pg_catalog.now(), 'erledigt_am', v.erledigt_am,
    'einspruch_grund', v.einspruch_grund);
$$;
revoke all on function public.ln_autopilot_zeile(public.ln_autopilot_vorgaenge) from public, anon, authenticated, service_role;

-- la cloche d'une action qui attend son délai : UNE, au profil dispo:lnb, plafond 3 par personne et par jour de Berlin
create or replace function public.ln_autopilot_glocke(v public.ln_autopilot_vorgaenge)
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  e uuid; v_n int := 0; v_von timestamptz;
  v_intern text := pg_catalog.current_setting('josan.intern', true);
  v_bis text := pg_catalog.to_char(v.faellig_ab at time zone 'Europe/Berlin', 'DD.MM. HH24:MI');
begin
  if to_regprocedure('public.glocke_empfaenger(text)') is null or to_regclass('public.notifications') is null then return 0; end if;
  v_von := ((pg_catalog.now() at time zone 'Europe/Berlin')::date)::timestamp at time zone 'Europe/Berlin';
  perform pg_catalog.set_config('josan.intern', 'on', true);
  for e in select public.glocke_empfaenger('dispo:lnb') loop
    continue when (select count(*) from public.notifications n
                    where n.empfaenger_id = e and n.typ = 'ln_autopilot' and n.created_at >= v_von) >= 3;
    insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id, absender_id)
    values (e, 'dispo:lnb', 'ln_autopilot', 'info'::public.notification_prioritaet,
            left('Automatisch am ' || v_bis || ' Uhr: ' || v.titel, 200),
            left(v.grund || ' — Läuft von allein. Bis dahin im LN-Management „Stoppen“ möglich.', 1000),
            jsonb_build_object('view', 'ln', 'bereich', 'autopilot'),
            jsonb_build_object('vorgang', v.id, 'art', v.art, 'faellig_ab', v.faellig_ab),
            'ln-autopilot:' || v.id, null)
    on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing;
    v_n := v_n + 1;
  end loop;
  perform pg_catalog.set_config('josan.intern', coalesce(v_intern, ''), true);
  return v_n;
end;
$$;
revoke all on function public.ln_autopilot_glocke(public.ln_autopilot_vorgaenge) from public, anon, authenticated, service_role;

create or replace function public.ln_autopilot_glocke_weg(p_id bigint)
returns void language plpgsql volatile security definer set search_path = '' as $$
declare v_intern text := pg_catalog.current_setting('josan.intern', true);
begin
  if to_regclass('public.notifications') is null then return; end if;
  perform pg_catalog.set_config('josan.intern', 'on', true);
  update public.notifications n set zurueckgezogen_am = pg_catalog.now()
   where n.quelle_id = 'ln-autopilot:' || p_id and n.zurueckgezogen_am is null;
  perform pg_catalog.set_config('josan.intern', coalesce(v_intern, ''), true);
end;
$$;
revoke all on function public.ln_autopilot_glocke_weg(bigint) from public, anon, authenticated, service_role;

-- la trace « automatisch » au Verlauf de l'app (event_log, domaine ln), une par action et par issue
create or replace function public.ln_autopilot_verlauf(v public.ln_autopilot_vorgaenge, p_aktion text, p_text text, p_akteur uuid)
returns void language plpgsql volatile security definer set search_path = '' as $$
declare v_id text := 'lnap-' || v.id || '-' || p_aktion;
begin
  insert into public.event_idempotenz (idempotenz_key) values ('verlauf:' || v_id) on conflict do nothing;
  if not found then return; end if;
  insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, vorher, nachher, grund,
                                payload, demo, idempotenz_key, quelle_key)
  values (pg_catalog.now(), 'ln.' || p_aktion, 'ln', p_aktion, p_akteur,
          case when p_akteur is null then 'Automatisch' else null end, null, v.schluessel, 'vorgemerkt', p_text,
          case when p_aktion = 'ln_autopilot_gestoppt' then v.einspruch_grund else v.grund end,
          jsonb_build_object('id', v_id, 'details', jsonb_build_object('automatisch', p_akteur is null, 'vorgang', v.id, 'art', v.art,
            'katalog_id', v.katalog_id, 'titel', v.titel, 'daten', v.daten, 'ergebnis', v.ergebnis)),
          false, 'verlauf:' || v_id, 'verlauf');
end;
$$;
revoke all on function public.ln_autopilot_verlauf(public.ln_autopilot_vorgaenge, text, text, uuid) from public, anon, authenticated, service_role;

create or replace function public.ln_autopilot_vormerken(p_art text, p_schluessel text, p_titel text, p_grund text, p_daten jsonb default '{}'::jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  a jsonb := public.ln_autopilot_art(p_art);
  v public.ln_autopilot_vorgaenge;
begin
  if not public.ln_autopilot_1214_an() then
    raise exception 'LN-Autopilot ist nicht eingeschaltet' using errcode = '55000';
  end if;
  if not public.ln_autopilot_darf() then
    raise exception 'Keine Berechtigung für den LN-Autopiloten' using errcode = '42501';
  end if;
  if a is null or coalesce(p_schluessel, '') !~ '^[A-Za-z0-9_.:|-]{1,200}$'
     or char_length(coalesce(btrim(p_titel), '')) not between 1 and 200 or char_length(coalesce(btrim(p_grund), '')) not between 3 and 500
     or jsonb_typeof(coalesce(p_daten, '{}'::jsonb)) <> 'object' then
    raise exception 'form' using errcode = '22023';
  end if;
  insert into public.ln_autopilot_vorgaenge (art, schluessel, katalog_id, sofort, titel, grund, daten, faellig_ab, angelegt_von)
  values (p_art, p_schluessel, a ->> 'katalog_id', (a ->> 'sofort')::boolean, btrim(p_titel), btrim(p_grund), coalesce(p_daten, '{}'::jsonb),
          case when (a ->> 'sofort')::boolean then pg_catalog.now()
               else pg_catalog.now() + pg_catalog.make_interval(hours => public.ln_autopilot_einspruch_stunden()) end,
          auth.uid())
  on conflict (art, schluessel) do nothing
  returning * into v;
  if found then
    if not v.sofort then perform public.ln_autopilot_glocke(v); end if;
    return public.ln_autopilot_zeile(v) || jsonb_build_object('neu', true);
  end if;
  select * into v from public.ln_autopilot_vorgaenge x where x.art = p_art and x.schluessel = p_schluessel;
  return public.ln_autopilot_zeile(v) || jsonb_build_object('neu', false);
end;
$$;
revoke all on function public.ln_autopilot_vormerken(text, text, text, text, jsonb) from public, anon;
grant execute on function public.ln_autopilot_vormerken(text, text, text, text, jsonb) to authenticated, service_role;

create or replace function public.ln_autopilot_ausgefuehrt(p_id bigint, p_ergebnis jsonb default '{}'::jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare v public.ln_autopilot_vorgaenge;
begin
  if not public.ln_autopilot_1214_an() then
    raise exception 'LN-Autopilot ist nicht eingeschaltet' using errcode = '55000';
  end if;
  if not public.ln_autopilot_darf() then
    raise exception 'Keine Berechtigung für den LN-Autopiloten' using errcode = '42501';
  end if;
  if jsonb_typeof(coalesce(p_ergebnis, '{}'::jsonb)) <> 'object' then raise exception 'form' using errcode = '22023'; end if;
  update public.ln_autopilot_vorgaenge x set stand = 'ausgefuehrt', erledigt_am = pg_catalog.now(), ergebnis = coalesce(p_ergebnis, '{}'::jsonb)
   where x.id = p_id and x.stand = 'vorgemerkt' and x.faellig_ab <= pg_catalog.now()
  returning * into v;
  if not found then
    select * into v from public.ln_autopilot_vorgaenge x where x.id = p_id;
    if not found then raise exception 'unbekannt' using errcode = 'P0002'; end if;
    return public.ln_autopilot_zeile(v) || jsonb_build_object('ok', false,
      'grund', case when v.stand <> 'vorgemerkt' then v.stand else 'frist_laeuft' end);
  end if;
  perform public.ln_autopilot_glocke_weg(v.id);
  perform public.ln_autopilot_verlauf(v, 'ln_autopilot_automatisch', 'automatisch erledigt: ' || v.titel, null);
  return public.ln_autopilot_zeile(v) || jsonb_build_object('ok', true);
end;
$$;
revoke all on function public.ln_autopilot_ausgefuehrt(bigint, jsonb) from public, anon;
grant execute on function public.ln_autopilot_ausgefuehrt(bigint, jsonb) to authenticated, service_role;

create or replace function public.ln_autopilot_entfallen(p_id bigint, p_grund text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare v public.ln_autopilot_vorgaenge;
begin
  if not public.ln_autopilot_1214_an() then
    raise exception 'LN-Autopilot ist nicht eingeschaltet' using errcode = '55000';
  end if;
  if not public.ln_autopilot_darf() then
    raise exception 'Keine Berechtigung für den LN-Autopiloten' using errcode = '42501';
  end if;
  if char_length(coalesce(btrim(p_grund), '')) not between 3 and 500 then raise exception 'form' using errcode = '22023'; end if;
  update public.ln_autopilot_vorgaenge x set stand = 'entfallen', erledigt_am = pg_catalog.now(),
         ergebnis = jsonb_build_object('entfallen', btrim(p_grund))
   where x.id = p_id and x.stand = 'vorgemerkt'
  returning * into v;
  if not found then return jsonb_build_object('ok', false); end if;
  perform public.ln_autopilot_glocke_weg(v.id);
  return public.ln_autopilot_zeile(v) || jsonb_build_object('ok', true);
end;
$$;
revoke all on function public.ln_autopilot_entfallen(bigint, text) from public, anon;
grant execute on function public.ln_autopilot_entfallen(bigint, text) to authenticated, service_role;

-- l'Einspruch : un HUMAIN (session obligatoire), pendant le délai seulement
create or replace function public.ln_autopilot_einspruch(p_id bigint, p_grund text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare v public.ln_autopilot_vorgaenge;
begin
  if not public.ln_autopilot_1214_an() then
    raise exception 'LN-Autopilot ist nicht eingeschaltet' using errcode = '55000';
  end if;
  if auth.uid() is null or not public.ln_autopilot_darf() then
    raise exception 'Keine Berechtigung für den LN-Autopiloten' using errcode = '42501';
  end if;
  if char_length(coalesce(btrim(p_grund), '')) not between 3 and 500 then raise exception 'grund' using errcode = '22023'; end if;
  update public.ln_autopilot_vorgaenge x set stand = 'widersprochen', erledigt_am = pg_catalog.now(),
         einspruch_von = auth.uid(), einspruch_grund = btrim(p_grund)
   where x.id = p_id and x.stand = 'vorgemerkt' and not x.sofort and x.faellig_ab > pg_catalog.now()
  returning * into v;
  if not found then
    select * into v from public.ln_autopilot_vorgaenge x where x.id = p_id;
    if not found then raise exception 'unbekannt' using errcode = 'P0002'; end if;
    return public.ln_autopilot_zeile(v) || jsonb_build_object('ok', false,
      'grund', case when v.stand <> 'vorgemerkt' then v.stand when v.sofort then 'sofort' else 'frist_abgelaufen' end);
  end if;
  perform public.ln_autopilot_glocke_weg(v.id);
  perform public.ln_autopilot_verlauf(v, 'ln_autopilot_gestoppt', 'gestoppt (Einspruch): ' || v.titel, auth.uid());
  return public.ln_autopilot_zeile(v) || jsonb_build_object('ok', true);
end;
$$;
revoke all on function public.ln_autopilot_einspruch(bigint, text) from public, anon;
grant execute on function public.ln_autopilot_einspruch(bigint, text) to authenticated;

-- la carte : ce qui a été fait seul aujourd'hui (jour de Berlin) et ce qui attend son délai
create or replace function public.ln_autopilot_heute(p_art text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_von timestamptz; v_bis timestamptz;
begin
  if not public.ln_autopilot_1214_an() then
    raise exception 'LN-Autopilot ist nicht eingeschaltet' using errcode = '55000';
  end if;
  if not public.ln_autopilot_darf() then
    raise exception 'Keine Berechtigung für den LN-Autopiloten' using errcode = '42501';
  end if;
  v_von := ((pg_catalog.now() at time zone 'Europe/Berlin')::date)::timestamp at time zone 'Europe/Berlin';
  v_bis := v_von + interval '1 day';
  return jsonb_build_object(
    'erledigt_heute', (select count(*) from public.ln_autopilot_vorgaenge x
                        where x.stand = 'ausgefuehrt' and x.erledigt_am >= v_von and x.erledigt_am < v_bis
                          and (p_art is null or x.art = p_art)),
    'je_art', coalesce((select jsonb_object_agg(art, n) from (select x.art, count(*) n from public.ln_autopilot_vorgaenge x
                        where x.stand = 'ausgefuehrt' and x.erledigt_am >= v_von and x.erledigt_am < v_bis group by x.art) s), '{}'::jsonb),
    'einspruch_offen', coalesce((select jsonb_agg(public.ln_autopilot_zeile(x) order by x.faellig_ab, x.id)
                        from public.ln_autopilot_vorgaenge x
                        where x.stand = 'vorgemerkt' and not x.sofort and x.faellig_ab > pg_catalog.now()
                          and (p_art is null or x.art = p_art)), '[]'::jsonb),
    'faellig', coalesce((select jsonb_agg(public.ln_autopilot_zeile(x) order by x.faellig_ab, x.id)
                        from public.ln_autopilot_vorgaenge x
                        where x.stand = 'vorgemerkt' and x.faellig_ab <= pg_catalog.now()
                          and (p_art is null or x.art = p_art)), '[]'::jsonb));
end;
$$;
revoke all on function public.ln_autopilot_heute(text) from public, anon;
grant execute on function public.ln_autopilot_heute(text) to authenticated, service_role;
