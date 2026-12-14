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
-- Takt : AUCUN Takt propre ; la relance existante team_anforderung_auto_erinnern() appelle autopilot_terrain_1214_takt() (⑦).
-- SÉCURITÉ : SECURITY DEFINER, search_path '' ; lauf = service_role seulement ; lectures = profil actif connecté, ses lignes
-- seulement ; REVOKE public/anon ; RLS sans politique (aucun accès direct) ; tabellen_klassen. Aucun DELETE.
-- INVERSE : supabase/rollback/20261214140000_autopilot_terrain_inverse.sql (désarme le Takt et les fonctions, garde le journal).
-- =============================================================================

-- ① les deux clés -------------------------------------------------------------------------------------------------
create or replace function public.autopilot_terrain_1214_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select (c.value ->> 'zwilling:autopilot_1214') = 'an' from public.app_config c where c.key = 'read_from'), false)
     and coalesce((select (c.value ->> 'autopilot:terrain_1214') = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.autopilot_terrain_1214_an() from public, anon, authenticated;
grant execute on function public.autopilot_terrain_1214_an() to service_role;

-- ② le journal du domaine (la trace « automatisch ») ---------------------------------------------------------------
create table if not exists public.autopilot_terrain_1214_journal (
  id          bigserial primary key,
  art         text not null check (art in ('anforderung_absender', 'anforderung_schliessen', 'meldung_eskalation', 'checkin_ma', 'checkin_sakra', 'feierabend_ma')),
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
returns int language plpgsql stable security definer set search_path = '' as $$ declare v int; begin   -- sans Netz (to_regclass null) : p_standard
  if to_regclass('public.netz_motor_einstellungen') is null then return p_standard; end if; execute 'select case when jsonb_typeof(e.werte -> $1) = ''number'' then (e.werte ->> $1)::int end
                     from public.netz_motor_einstellungen e where e.id = 1' into v using p_name; return coalesce(v, p_standard); end
$$;
revoke all on function public.autopilot_terrain_1214_grenze(text, int) from public, anon, authenticated;
grant execute on function public.autopilot_terrain_1214_grenze(text, int) to service_role;

-- ③b LES RÈGLES : UNE ligne par automatisme (identifiant stable « terrain:<geste> », classe, niveau requis, délais).
--  Le NIVEAU n'est pas réglé ici : c'est le réglage unique « Selbstständigkeit » 1–5 d'AUTO (INTERFACE-1214.md),
--  lu par autopilot_darf('terrain', noetig). Règle d'AUTO : 1–2 proposer (une cloche au bon profil), 3 préparer et
--  attendre un Ja, 4–5 agir seul avec le délai d'opposition attaché au geste. D'où noetig : 1 pour une cloche, 4 pour
--  un retrait (A2, avec son Einspruch de 24 Std., qui n'est pas un réglage). Les délais restent ici, une ligne chacun.
create or replace function public.autopilot_terrain_1214_regel(p_geste text)
returns jsonb language sql immutable security definer set search_path = '' as $$
  select v.r from (values
    ('terrain:anforderung_absender',   '{"klasse": "person", "noetig": 1, "nach_std": 24, "bis_tage": 7}'::jsonb),
    ('terrain:anforderung_schliessen', '{"klasse": "unumkehrbar", "noetig": 4, "still_tage": 7, "einspruch_std": 24}'::jsonb),
    ('terrain:meldung_eskalation',     '{"klasse": "plan", "noetig": 1, "nach_std": 2, "gf_nach_std": 2, "bis_std": 24}'::jsonb),
    ('terrain:checkin_ma',             '{"klasse": "person", "noetig": 1, "nach_min": 15, "bis_std": 4}'::jsonb),
    ('terrain:checkin_sakra',          '{"klasse": "person", "noetig": 1, "nach_min": 45}'::jsonb),
    ('terrain:feierabend_ma',          '{"klasse": "person", "noetig": 1, "nach_std": 1, "bis_std": 12}'::jsonb)
  ) v(g, r) where v.g = p_geste;
$$;
revoke all on function public.autopilot_terrain_1214_regel(text) from public, anon, authenticated;
grant execute on function public.autopilot_terrain_1214_regel(text) to service_role;

-- Le niveau du domaine par le lecteur unique d'AUTO (autopilot_darf, 20261214120400). Tant qu'il n'est pas posé
--  (cette branche seule), la garde des deux clés, comme au lot 1 : pas de second réglage ici.
create or replace function public.autopilot_terrain_1214_darf(p_noetig int)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare
  v boolean;
begin
  if not public.autopilot_terrain_1214_an() then
    return false;
  end if;
  if to_regprocedure('public.autopilot_darf(text,integer)') is null then
    return true;
  end if;
  execute 'select public.autopilot_darf($1, $2)' into v using 'terrain', coalesce(p_noetig, 5);
  return coalesce(v, false);
end;
$$;
revoke all on function public.autopilot_terrain_1214_darf(int) from public, anon, authenticated;
grant execute on function public.autopilot_terrain_1214_darf(int) to service_role;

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
     where public.autopilot_terrain_1214_darf((v_r1 ->> 'noetig')::int)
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
     where public.autopilot_terrain_1214_darf((v_r2 ->> 'noetig')::int)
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
            'einspruch', p_jetzt + make_interval(hours => (v_r2 ->> 'einspruch_std')::int), p_jetzt)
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

-- ⑦ le Takt : PAS de Takt propre (pas de deuxième moteur, DOK 14.12). La relance qui tourne déjà toutes les 15 min
--  (team_anforderung_auto_erinnern, le job de relance des Anforderungen, 20261108203050) appelle à sa fin
--  autopilot_terrain_1214_takt() : les laufs du domaine, chacun dans son bloc d'exception (une erreur ici n'annule
--  jamais les relances d'origine), { "aus": true } tant que les clés sont AUS.
create or replace function public.autopilot_terrain_1214_takt()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_out jsonb := '{}'::jsonb;
  j jsonb;
begin
  begin
    j := public.autopilot_terrain_1214_lauf(now());
    v_out := v_out || jsonb_build_object('lauf', j);
  exception when others then
    v_out := v_out || jsonb_build_object('lauf', 'fehler: ' || sqlerrm);
  end;
  if to_regprocedure('public.autopilot_terrain_1214_lauf_b(timestamp with time zone)') is not null then
    begin
      execute 'select public.autopilot_terrain_1214_lauf_b(now())' into j;
      v_out := v_out || jsonb_build_object('lauf_b', j);
    exception when others then
      v_out := v_out || jsonb_build_object('lauf_b', 'fehler: ' || sqlerrm);
    end;
  end if;
  return v_out;
end;
$$;
revoke all on function public.autopilot_terrain_1214_takt() from public, anon, authenticated;
grant execute on function public.autopilot_terrain_1214_takt() to service_role;

-- La fonction du job : team_anforderung_auto_erinnern() (20261108203000, l.493-533), redéfinie À L'OCTET, avec UNE
--  ligne de plus avant son « return » : « perform public.autopilot_terrain_1214_takt(); ». Même signature, même
--  valeur rendue, mêmes droits ; le job et sa commande ne sont pas touchés (banc team-t2k/auto-erinnern-takt).
--  Inverse : le corps d'origine, à l'octet (rollback).
create or replace function public.team_anforderung_auto_erinnern()
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  r record;
  v_zahl integer := 0;
begin
  for r in
    update public.team_anforderung_empfaenger e set auto_vor_am = now()
      from public.team_anforderung a
     where a.id = e.anforderung_id and a.zurueckgezogen_am is null and e.status = 'offen' and e.auto_vor_am is null
       and a.frist > now() and a.frist <= now() + interval '2 hours' and public.team_ma_konto(e.profil)
    returning a.id, a.typ, a.frist, e.profil
  loop
    perform public.notification_upsert(r.profil, 'team_anforderung', 'wichtig'::public.notification_prioritaet,
      'Frist läuft bald ab', public.team_anforderung_titel(r.typ) || ' · Frist ' || public.team_frist_text(r.frist),
      jsonb_build_object('team', 'fuer_dich', 'anforderung', r.id), 'anf:' || r.id || ':vor:' || r.profil::text, null);
    insert into public.team_anforderung_verlauf (anforderung_id, profil, aktion) values (r.id, null, 'auto_vor_frist');
    v_zahl := v_zahl + 1;
  end loop;
  for r in
    update public.team_anforderung_empfaenger e set auto_nach_am = now()
      from public.team_anforderung a
     where a.id = e.anforderung_id and a.zurueckgezogen_am is null and e.status = 'offen' and e.auto_nach_am is null
       and a.frist <= now() and public.team_ma_konto(e.profil)
    returning a.id, a.typ, a.frist, e.profil
  loop
    perform public.notification_upsert(r.profil, 'team_anforderung', 'wichtig'::public.notification_prioritaet,
      'Frist abgelaufen', public.team_anforderung_titel(r.typ) || ' · Frist ' || public.team_frist_text(r.frist),
      jsonb_build_object('team', 'fuer_dich', 'anforderung', r.id), 'anf:' || r.id || ':nach:' || r.profil::text, null);
    insert into public.team_anforderung_verlauf (anforderung_id, profil, aktion) values (r.id, null, 'auto_nach_frist');
    v_zahl := v_zahl + 1;
  end loop;
  perform public.autopilot_terrain_1214_takt();
  return v_zahl;
end $$;
revoke execute on function public.team_anforderung_auto_erinnern() from public, anon, authenticated;
grant execute on function public.team_anforderung_auto_erinnern() to service_role;

comment on table public.autopilot_terrain_1214_journal is
  'AUTO-TERRAIN 14.12.2026 : Spur jedes automatischen Schritts der Mitarbeiter-App (Schlüssel autopilot:terrain_1214 + zwilling:autopilot_1214). Nur über autopilot_terrain_1214_* (SECURITY DEFINER). Kein DELETE.';
