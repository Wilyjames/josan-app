-- =============================================================================
-- 20261214140000 · AUTO-TERRAIN (Z1, 14.12.2026) — « tout le système tourne seul, von allein, sauf la paie »
-- Domaine : Mitarbeiter-App (Zeiterfassung côté terrain SANS validation de paie, Anfragen, Dokumente des MA).
-- CLÉ : autopilot:terrain_1214 (read_from = 'an'), exécutée SEULEMENT si la clé maîtresse zwilling:autopilot_1214 = 'an'.
-- Les deux AUS (ou l'une des deux) = l'app d'aujourd'hui : le lauf ne lit rien d'autre que app_config et rend
-- { "aus": true } sans rien écrire ; les lectures neuves rendent 55000.
--
-- CE QUI DEVIENT AUTOMATIQUE (lot 1) — chaque geste laisse une ligne « automatisch » au journal du domaine, avec sa raison :
--  A1 · Anforderung (Disposition → Mitarbeiter) dont la Frist est passée depuis 24 h et qui a encore des Empfänger offen :
--       l'Absender (UNE personne, celle qui l'a posée) est prévenu une fois, avec le nombre d'offen. Réversible → tout de suite.
--       Avant : le serveur relançait le Mitarbeiter (team_anforderung_auto_erinnern), puis plus rien ; l'Absender devait
--       revenir voir lui-même.
--  A2 · Anforderung morte : Frist passée depuis 7 jours, encore offen, aucune réponse ni relance depuis 7 jours →
--       « nicht mehr verfolgen » : annoncée à l'Absender, Einspruch possible 24 h (autopilot_terrain_1214_einspruch),
--       puis retirée seule (zurueckgezogen_am, cloches de cette Anforderung retirées, Verlauf « zurueckgezogen » par le
--       serveur) — exactement ce que fait team_anforderung_zurueckziehen, sans effacer une ligne.
--  Types traités : aushang_lesebestaetigung, checkliste, verfuegbarkeit_abfragen. Les autres types appartiennent à
--  d'autres fenêtres (schicht_bestaetigen, wochenplan_senden → AUTO-PLAN ; ln_anfordern → AUTO-LN ;
--  tankbeleg_anfordern → AUTO-GELD) et ne sont pas touchés ici.
--
-- RESTE HUMAIN : tout ce qui touche la paie (Ist-Zeit validée pour la paie, Abwesenheiten côté paie, Vorschuss), ce que la
-- loi réserve à une personne, les lignes eig = true du catalogue. Aucune table de paie lue.
-- PLAFONDS anti-spam : ceux du Netz (netz_motor_einstellungen.werte : glocken_pro_lauf, glocken_pro_empfaenger_tag,
-- aktionen_pro_lauf), défauts 10 / 3 / 25 s'ils manquent. Destinataires : des PROFILS de l'app, une personne à la fois.
-- Takt : pg_cron « autopilot-terrain-1214 » toutes les 15 min (sans effet tant que les clés sont AUS).
-- SÉCURITÉ : SECURITY DEFINER, search_path '' ; lauf = service_role seulement ; lectures = profil actif connecté, ses lignes
-- seulement ; REVOKE public/anon ; RLS sans politique (aucun accès direct) ; tabellen_klassen. Aucun DELETE.
-- INVERSE : supabase/rollback/20261214140000_autopilot_terrain_inverse.sql (désarme le Takt et les fonctions, garde le journal).
-- =============================================================================

-- ① les deux clés -------------------------------------------------------------------------------------------------
create or replace function public.autopilot_terrain_1214_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select (c.value ->> 'zwilling:autopilot_1214') = 'an' and (c.value ->> 'autopilot:terrain_1214') = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.autopilot_terrain_1214_an() from public, anon, authenticated;
grant execute on function public.autopilot_terrain_1214_an() to service_role;

-- ② le journal du domaine (la trace « automatisch ») ---------------------------------------------------------------
create table if not exists public.autopilot_terrain_1214_journal (
  id          bigserial primary key,
  art         text not null check (art in ('anforderung_absender', 'anforderung_schliessen', 'meldung_eskalation', 'checkin_ma', 'checkin_sakra')),
  ref         text not null check (length(ref) between 1 and 200),
  empfaenger  uuid null references public.profiles (id),
  grund       text not null check (length(grund) between 1 and 300),
  stand       text not null check (stand in ('erledigt', 'einspruch', 'zurueckgenommen', 'hinfaellig')),
  faellig_am  timestamptz null,
  am          timestamptz not null default now(),
  erledigt_am timestamptz null,
  von         uuid null,
  unique (art, ref)
);
create index if not exists autopilot_terrain_1214_journal_empf on public.autopilot_terrain_1214_journal (empfaenger, am);
create index if not exists autopilot_terrain_1214_journal_offen on public.autopilot_terrain_1214_journal (faellig_am) where stand = 'einspruch';
alter table public.autopilot_terrain_1214_journal enable row level security;
revoke all on public.autopilot_terrain_1214_journal from public, anon, authenticated;
revoke all on sequence public.autopilot_terrain_1214_journal_id_seq from public, anon, authenticated;

do $k$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('autopilot_terrain_1214_journal', 'system', 'AUTO-TERRAIN (14.12) : Journal jedes automatischen Schritts der Mitarbeiter-App (Grund, Einspruch, Stand). Nie gelöscht.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$k$;

-- ③ les plafonds du Netz (lecture seule) ------------------------------------------------------------------------
create or replace function public.autopilot_terrain_1214_grenze(p_name text, p_standard int)
returns int language sql stable security definer set search_path = '' as $$
  select coalesce((select case when jsonb_typeof(e.werte -> p_name) = 'number' then (e.werte ->> p_name)::int end
                     from public.netz_motor_einstellungen e where e.id = 1), p_standard);
$$;
revoke all on function public.autopilot_terrain_1214_grenze(text, int) from public, anon, authenticated;
grant execute on function public.autopilot_terrain_1214_grenze(text, int) to service_role;

-- ③b LES RÈGLES : UNE ligne par automatisme (identifiant stable « terrain:<geste> », classe, niveau, délais).
--  Niveau (console d'autonomie à venir) : 1 Vorschlag = le geste ne se fait pas seul ; 2 Warnung = il se fait, annoncé, avec
--  Einspruch (einspruch_std) quand il retire quelque chose ; 3 automatisch = il se fait. Aucun autre délai dans le code.
--  Le geste client « terrain:meldung_ein_profil » a sa ligne dans src/modules/maHeute/autopilotTerrain.js (TERRAIN_REGELN).
create or replace function public.autopilot_terrain_1214_regel(p_geste text)
returns jsonb language sql immutable security definer set search_path = '' as $$
  select v.r from (values
    ('terrain:anforderung_absender',   '{"klasse": "person", "stufe": 3, "nach_std": 24, "bis_tage": 7}'::jsonb),
    ('terrain:anforderung_schliessen', '{"klasse": "unumkehrbar", "stufe": 2, "still_tage": 7, "einspruch_std": 24}'::jsonb),
    ('terrain:meldung_eskalation',     '{"klasse": "plan", "stufe": 3, "nach_std": 2, "gf_nach_std": 2, "bis_std": 24}'::jsonb),
    ('terrain:checkin_ma',             '{"klasse": "person", "stufe": 3, "nach_min": 15, "bis_std": 4}'::jsonb),
    ('terrain:checkin_sakra',          '{"klasse": "person", "stufe": 3, "nach_min": 45}'::jsonb)
  ) v(g, r) where v.g = p_geste;
$$;
revoke all on function public.autopilot_terrain_1214_regel(text) from public, anon, authenticated;
grant execute on function public.autopilot_terrain_1214_regel(text) to service_role;

-- ④ le lauf (service_role, Takt 15 min) ---------------------------------------------------------------------------
create or replace function public.autopilot_terrain_1214_lauf(p_jetzt timestamptz default now())
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_glocken_lauf int;
  v_glocken_tag int;
  v_aktionen int;
  v_glocken int := 0;
  v_schritte int := 0;
  v_gekappt int := 0;
  v_tag_von timestamptz;
  r record;
  n int;
  v_id bigint;
  v_r1 jsonb := public.autopilot_terrain_1214_regel('terrain:anforderung_absender');
  v_r2 jsonb := public.autopilot_terrain_1214_regel('terrain:anforderung_schliessen');
begin
  if not public.autopilot_terrain_1214_an() then
    return jsonb_build_object('aus', true);
  end if;
  v_glocken_lauf := public.autopilot_terrain_1214_grenze('glocken_pro_lauf', 10);
  v_glocken_tag := public.autopilot_terrain_1214_grenze('glocken_pro_empfaenger_tag', 3);
  v_aktionen := public.autopilot_terrain_1214_grenze('aktionen_pro_lauf', 25);
  v_tag_von := ((p_jetzt at time zone 'Europe/Berlin')::date)::timestamp at time zone 'Europe/Berlin';

  -- A2 (zuerst) · die Einspruchsfrist ist abgelaufen → die Anforderung wird zurückgezogen, ohne Glocke ----------------
  for r in
    select j.id, j.ref from public.autopilot_terrain_1214_journal j
     where j.art = 'anforderung_schliessen' and j.stand = 'einspruch' and j.faellig_am <= p_jetzt
     order by j.faellig_am, j.id
  loop
    exit when v_schritte >= v_aktionen;
    update public.team_anforderung a set zurueckgezogen_am = p_jetzt
     where a.id = r.ref and a.zurueckgezogen_am is null
       and exists (select 1 from public.team_anforderung_empfaenger e where e.anforderung_id = a.id and e.status = 'offen');
    get diagnostics n = row_count;
    if n = 1 then
      update public.notifications x set zurueckgezogen_am = p_jetzt
       where x.typ = 'team_anforderung' and x.ziel ->> 'anforderung' = r.ref and x.zurueckgezogen_am is null;
      insert into public.team_anforderung_verlauf (anforderung_id, profil, aktion, am) values (r.ref, null, 'zurueckgezogen', p_jetzt);
      update public.autopilot_terrain_1214_journal set stand = 'erledigt', erledigt_am = p_jetzt where id = r.id;
      v_schritte := v_schritte + 1;
    else
      -- beantwortet, schon zurückgezogen : nichts mehr zu tun
      update public.autopilot_terrain_1214_journal set stand = 'hinfaellig', erledigt_am = p_jetzt where id = r.id;
    end if;
  end loop;

  -- A1 · Frist + 24 h, noch offen → das Absender-Profil erfährt es (einmal je Anforderung) ----------------------------
  for r in
    select a.id, a.typ, a.von, count(*)::int as offen
      from public.team_anforderung a
      join public.team_anforderung_empfaenger e on e.anforderung_id = a.id and e.status = 'offen'
     where coalesce((v_r1 ->> 'stufe')::int, 1) >= 2
       and a.zurueckgezogen_am is null and a.frist <= p_jetzt - make_interval(hours => (v_r1 ->> 'nach_std')::int)
       and a.frist > p_jetzt - make_interval(days => (v_r1 ->> 'bis_tage')::int)   -- plus vieille : A2 l'annonce, un seul message
       and a.typ in ('aushang_lesebestaetigung', 'checkliste', 'verfuegbarkeit_abfragen')
       and public.team_dispo_konto(a.von)
       and not exists (select 1 from public.autopilot_terrain_1214_journal j where j.art = 'anforderung_absender' and j.ref = a.id)
     group by a.id, a.typ, a.von, a.frist
     order by a.frist, a.id
  loop
    exit when v_schritte >= v_aktionen;
    if v_glocken >= v_glocken_lauf
       or (select count(*) from public.autopilot_terrain_1214_journal j where j.empfaenger = r.von and j.am >= v_tag_von) >= v_glocken_tag then
      v_gekappt := v_gekappt + 1;
      continue;   -- nächster Lauf
    end if;
    perform public.notification_upsert(r.von, 'team_anforderung', 'info'::public.notification_prioritaet,
      'Automatisch: Anforderung noch offen',
      public.team_anforderung_titel(r.typ) || ' · ' || r.offen || case when r.offen = 1 then ' Antwort fehlt' else ' Antworten fehlen' end
        || ' · Frist seit über ' || (v_r1 ->> 'nach_std') || ' Std. vorbei',
      jsonb_build_object('team', 'anforderungen', 'anforderung', r.id), 'auto-terrain:anf-absender:' || r.id, null);
    insert into public.autopilot_terrain_1214_journal (art, ref, empfaenger, grund, stand, am, erledigt_am)
    values ('anforderung_absender', r.id, r.von,
            'Frist seit über ' || (v_r1 ->> 'nach_std') || ' Std. vorbei, ' || r.offen || ' Empfänger offen — die Disposition, die angefordert hat, wurde informiert',
            'erledigt', p_jetzt, p_jetzt);
    v_glocken := v_glocken + 1;
    v_schritte := v_schritte + 1;
  end loop;

  -- A2 · Frist + 7 Tage, 7 Tage still → „nicht mehr verfolgen“ angekündigt, Einspruch 24 Std. ----------------------
  for r in
    select a.id, a.typ, a.von
      from public.team_anforderung a
     where coalesce((v_r2 ->> 'stufe')::int, 1) >= 2
       and a.zurueckgezogen_am is null and a.frist <= p_jetzt - make_interval(days => (v_r2 ->> 'still_tage')::int)
       and a.typ in ('aushang_lesebestaetigung', 'checkliste', 'verfuegbarkeit_abfragen')
       and public.team_dispo_konto(a.von)
       and exists (select 1 from public.team_anforderung_empfaenger e where e.anforderung_id = a.id and e.status = 'offen')
       and not exists (select 1 from public.team_anforderung_empfaenger e where e.anforderung_id = a.id
                        and (e.beantwortet_am > p_jetzt - make_interval(days => (v_r2 ->> 'still_tage')::int)
                             or e.zuletzt_erinnert_am > p_jetzt - make_interval(days => (v_r2 ->> 'still_tage')::int)))
       and not exists (select 1 from public.autopilot_terrain_1214_journal j where j.art = 'anforderung_schliessen' and j.ref = a.id)
     order by a.frist, a.id
  loop
    exit when v_schritte >= v_aktionen;
    if v_glocken >= v_glocken_lauf
       or (select count(*) from public.autopilot_terrain_1214_journal j where j.empfaenger = r.von and j.am >= v_tag_von) >= v_glocken_tag then
      v_gekappt := v_gekappt + 1;
      continue;
    end if;
    insert into public.autopilot_terrain_1214_journal (art, ref, empfaenger, grund, stand, faellig_am, am)
    values ('anforderung_schliessen', r.id, r.von,
            'Frist seit ' || (v_r2 ->> 'still_tage') || ' Tagen vorbei, seit ' || (v_r2 ->> 'still_tage') || ' Tagen keine Antwort — wird nicht mehr verfolgt (Einspruch '
              || (v_r2 ->> 'einspruch_std') || ' Std.)',
            'einspruch', p_jetzt + case when (v_r2 ->> 'stufe')::int >= 3 then interval '0'
                                        else make_interval(hours => (v_r2 ->> 'einspruch_std')::int) end, p_jetzt)
    returning id into v_id;
    perform public.notification_upsert(r.von, 'team_anforderung', 'info'::public.notification_prioritaet,
      'Automatisch: wird in ' || (v_r2 ->> 'einspruch_std') || ' Std. geschlossen',
      public.team_anforderung_titel(r.typ) || ' · seit ' || (v_r2 ->> 'still_tage') || ' Tagen keine Antwort · Einspruch '
        || (v_r2 ->> 'einspruch_std') || ' Std. möglich',
      jsonb_build_object('team', 'anforderungen', 'anforderung', r.id, 'autopilot_terrain', v_id), 'auto-terrain:anf-schliessen:' || r.id, null);
    v_glocken := v_glocken + 1;
    v_schritte := v_schritte + 1;
  end loop;

  return jsonb_build_object('aus', false, 'schritte', v_schritte, 'glocken', v_glocken, 'gekappt', v_gekappt);
end;
$$;
revoke all on function public.autopilot_terrain_1214_lauf(timestamptz) from public, anon, authenticated;
grant execute on function public.autopilot_terrain_1214_lauf(timestamptz) to service_role;

-- ⑤ Einspruch : la personne prévenue (et elle seule) arrête le geste pendant le délai --------------------------------
create or replace function public.autopilot_terrain_1214_einspruch(p_id bigint)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  n int;
begin
  if not public.autopilot_terrain_1214_an() then
    raise exception 'Diese Funktion ist noch nicht freigeschaltet' using errcode = '55000';
  end if;
  if ich is null or not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, false)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  update public.autopilot_terrain_1214_journal j
     set stand = 'zurueckgenommen', erledigt_am = now(), von = ich
   where j.id = p_id and j.empfaenger = ich and j.stand = 'einspruch' and j.faellig_am > now();
  get diagnostics n = row_count;
  return n = 1;
end;
$$;
revoke all on function public.autopilot_terrain_1214_einspruch(bigint) from public, anon;
grant execute on function public.autopilot_terrain_1214_einspruch(bigint) to authenticated;

-- ⑥ l'écran : « Heute automatisch erledigt: n » et « wartet auf dich » (ses lignes seulement) -----------------------
create or replace function public.autopilot_terrain_1214_heute()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  v_von timestamptz := ((now() at time zone 'Europe/Berlin')::date)::timestamp at time zone 'Europe/Berlin';
begin
  if not public.autopilot_terrain_1214_an() then
    raise exception 'Diese Funktion ist noch nicht freigeschaltet' using errcode = '55000';
  end if;
  if ich is null or not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, false)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'heute_automatisch', (select count(*) from public.autopilot_terrain_1214_journal j
                           where j.empfaenger = ich and j.stand = 'erledigt' and j.erledigt_am >= v_von),
    'wartet', coalesce((select jsonb_agg(jsonb_build_object('id', j.id, 'art', j.art, 'ref', j.ref, 'grund', j.grund,
                                                            'faellig_am', j.faellig_am) order by j.faellig_am, j.id)
                          from public.autopilot_terrain_1214_journal j
                         where j.empfaenger = ich and j.stand = 'einspruch' and j.faellig_am > now()), '[]'::jsonb));
end;
$$;
revoke all on function public.autopilot_terrain_1214_heute() from public, anon;
grant execute on function public.autopilot_terrain_1214_heute() to authenticated;

-- ⑦ le Takt (sans effet tant que les clés sont AUS) -----------------------------------------------------------------
do $t$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('autopilot-terrain-1214', '4,19,34,49 * * * *', $job$ select public.autopilot_terrain_1214_lauf() $job$);
  end if;
end
$t$;

comment on table public.autopilot_terrain_1214_journal is
  'AUTO-TERRAIN 14.12.2026 : Spur jedes automatischen Schritts der Mitarbeiter-App (Schlüssel autopilot:terrain_1214 + zwilling:autopilot_1214). Nur über autopilot_terrain_1214_* (SECURITY DEFINER). Kein DELETE.';
