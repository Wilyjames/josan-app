-- =============================================================================
-- 20261214140100 · AUTO-TERRAIN lot 2 (14.12.2026) — Meldungen des Mitarbeiters und Check-in, von allein.
-- CLÉS : les mêmes que le lot 1 (autopilot_terrain_1214_an : zwilling:autopilot_1214 ET autopilot:terrain_1214 = « an »).
-- AUS (l'une ou l'autre) = l'app d'aujourd'hui : le lauf B rend { "aus": true } sans rien lire d'autre ni écrire.
--
-- CE QUI DEVIENT AUTOMATIQUE — chaque geste laisse une ligne « automatisch » au journal du lot 1, avec sa raison :
--  A3 · « Kann nicht (Absage) » et « Problem melden » : les destinataires restent ceux du droit schreiben.plan (Q-141,
--       maMeldung.js ; rien en dur ici). Si la Meldung reste ungelesen (Regel nach_std, 2 Std.)
--       chez TOUS ceux qui l'ont reçue, elle va (concept §10 règle 11) à la VERTRETUNG de l'Einsatzleiter s'il est
--       absent ce jour (zwilling_vertretung + zwilling_profil_abwesend). Au profil Geschäftsführung (chefin) SEULEMENT si
--       la GF a allumé l'interrupteur « Ungelesene Meldungen nach 2 Std. an die Geschäftsführung » (ÉTEINT par défaut,
--       ⓪b) : alors gf_nach_std (2 Std.) après la Vertretung, ou d'emblée sans Vertretung. Comptes du PROFIL seulement
--       (zwilling_verteil_konten) : jamais un master hors profil. Lue là où elle est montée : elle s'arrête. Meldungen
--       de plus de bis_std (24 h) ignorées (aucune vague sur l'historique). Le Notfall n'est pas touché.
--  A4 · Check-in « vor Ort » manquant : Schicht du plan (tables plan_wochen / schichten / schicht_zeilen),
--       commencée depuis nach_min (15 min), ni stornée ni Ausfall, le Mitarbeiter a un compte et n'a pas annoncé
--       « vor Ort » (ma_checkin_status, même référence « <semaine>:<bloc>:<jour>:<maId> » que ma_status_melden) → une
--       cloche au Mitarbeiter lui-même, une fois. Après 45 min toujours rien → une cloche au Sakra de la même Schicht
--       (ist_sakra_funktion, compte actif, pas lui-même) ; sans Sakra joignable, au profil Einsatzleiter (ou à sa
--       Vertretung s'il est absent). Schichten de plus de bis_std (4 h) : laissées.
--       QUI A DIT « KANN NICHT » POUR CETTE SCHICHT ne reçoit rien et ne fait sonner personne : les Absagen sont lues
--       par la voie où planGesten.kannNicht les écrit (KV state:msgs, en LECTURE seule) et dans mitteilungen ; une
--       Absage vaut pour la Schicht si elle porte sa date (TT.MM.JJ ou TT/MM/JJ), ou, sans date, sa Baustelle dans la
--       semaine précédente. Ce statut INFORME (ma_checkin_status ne compte aucune heure) : rien de la Zeiterfassung
--       ni de la paie n'est lu ou écrit (pas state:anwesen, pas zeitbefund, pas state:ist).
--  Délais : autopilot_terrain_1214_regel (20261214140000), une ligne par geste ; NIVEAU : le réglage unique d'AUTO
--  (autopilot_terrain_1214_darf → autopilot_darf('terrain', noetig)). L'interrupteur GF (⓪b) s'affiche sur la page
--  Selbstständigkeit d'AUTO (src/modules/maHeute/autopilotTerrain.js, selbstSchalterRegistrieren).
--  A5 · Feierabend : Schicht finie depuis nach_std (1 Std., fenêtre bis_std 12 Std.), « vor Ort » annoncé, pas de
--       « Feierabend » (ma_checkin_status) → UN rappel au Mitarbeiter (Feierabend melden, Zeit eintragen). C'est le
--       « Ist-Zeit non saisie » de la liste, SANS lire state:ist ni zeitbefund (donnée de la paie) : rappel seul.
-- RESTE HUMAIN : remplacer la personne qui a dit « kann nicht » (Tausch / Ersatz → AUTO-PLAN), répondre au Problem.
-- PLAFONDS : ceux du Netz, comme le lot 1 (glocken_pro_lauf, glocken_pro_empfaenger_tag, aktionen_pro_lauf).
-- ÉCRAN : autopilot_terrain_1214_heute redéfinie : « heute_automatisch » = les gestes du jour qui ME concernent ; pour
--  un profil qui écrit le plan (schreiben.plan), tous les gestes du domaine du jour. « wartet » inchangé.
-- SÉCURITÉ : SECURITY DEFINER, search_path '' ; lauf B, vertretung, absagen = service_role seulement ; REVOKE public/anon. Aucun DELETE,
--  aucune table neuve (le journal du lot 1 porte les traces : ses valeurs d'art sont déjà prévues par 140000).
-- Takt : aucun Takt propre ; autopilot_terrain_1214_takt() (lot 1), appelé par la relance existante team_anforderung_auto_erinnern().
-- INVERSE : supabase/rollback/20261214140100_autopilot_terrain_lot2_inverse.sql (Takt désarmé, lauf B inerte, journal gardé).
-- =============================================================================

-- ⓪ deux lectures d'aide (service_role) ---------------------------------------------------------------------------
-- La Vertretung d'un profil CE JOUR : le profil n'a aucun compte présent (zwilling_profil_abwesend) et une Vertretung est
-- posée (zwilling_vertretung) → ce profil ; sinon null.
create or replace function public.autopilot_terrain_1214_vertretung(p_profil text, p_tag date)
returns text language plpgsql stable security definer set search_path = '' as $$ begin   -- plpgsql : corps lu à l'appel (monde sans Zwilling : création sans erreur)
  return (select v.vertretung from public.zwilling_vertretung v
   where v.profil = p_profil and v.vertretung is not null and public.zwilling_profil_abwesend(p_profil, p_tag) limit 1); end
$$;
revoke all on function public.autopilot_terrain_1214_vertretung(text, date) from public, anon, authenticated;
grant execute on function public.autopilot_terrain_1214_vertretung(text, date) to service_role;

-- Les Absagen des Mitarbeiter depuis p_seit, par la voie même où « Kann nicht » les écrit (planGesten.kannNicht →
-- setMsgs → KV state:msgs : { maId, from: "ma", text: "✋ ABSAGE · <Baustelle> · <Tag> <TT.MM.JJ>: …", ts }) et leur
-- copie éventuelle dans mitteilungen. Rend [{ ma, ts, text }]. Une valeur KV illisible : ignorée (jamais d'erreur).
create or replace function public.autopilot_terrain_1214_absagen(p_seit timestamptz)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v jsonb;
  v_out jsonb := '[]'::jsonb;
begin
  begin
    select s.value::jsonb into v from public.app_state s where s.key = 'state:msgs';
  exception when others then
    v := null;
  end;
  if jsonb_typeof(v) = 'array' then
    select coalesce(jsonb_agg(jsonb_build_object('ma', e ->> 'maId', 'ts', e ->> 'ts', 'text', e ->> 'text')), '[]'::jsonb) into v_out
      from jsonb_array_elements(v) e
     where jsonb_typeof(e) = 'object' and e ->> 'from' = 'ma' and nullif(e ->> 'maId', '') is not null
       and (e ->> 'text') like '✋ ABSAGE%'
       and (e ->> 'ts') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T'
       and (e ->> 'ts')::timestamptz >= p_seit;
  end if;
  if to_regclass('public.mitteilungen') is not null then
    select v_out || coalesce(jsonb_agg(jsonb_build_object('ma', m.mitarbeiter_source_id, 'ts', m.gesendet_am, 'text', m.text)), '[]'::jsonb)
      into v_out
      from public.mitteilungen m
     where m.richtung::text = 'ma' and m.text like '✋ ABSAGE%' and m.gesendet_am >= p_seit
       and nullif(m.mitarbeiter_source_id, '') is not null;
  end if;
  return v_out;
end;
$$;
revoke all on function public.autopilot_terrain_1214_absagen(timestamptz) from public, anon, authenticated;
grant execute on function public.autopilot_terrain_1214_absagen(timestamptz) to service_role;

-- ⓪b L'INTERRUPTEUR « Ungelesene Meldungen nach 2 Std. an die Geschäftsführung » (décision de la propriétaire,
--  14.12 via DOK : « Non pour l'instant. Mais on doit pouvoir einstellen. ») : ÉTEINT par défaut. Une seule valeur,
--  app_config « autopilot_terrain_1214:meldung_gf » = { "an": true|false }, posée par la Geschäftsführung seule
--  (autopilot_terrain_1214_meldung_gf_setzen), lue par le serveur. Absente ou illisible = éteint.
create or replace function public.autopilot_terrain_1214_meldung_gf_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select (c.value ->> 'an') = 'true' from public.app_config c
                    where c.key = 'autopilot_terrain_1214:meldung_gf' and jsonb_typeof(c.value) = 'object'), false);
$$;
revoke all on function public.autopilot_terrain_1214_meldung_gf_an() from public, anon, authenticated;
grant execute on function public.autopilot_terrain_1214_meldung_gf_an() to service_role;

-- la Geschäftsführung (profil chefin, compte actif) et elle seule
create or replace function public.autopilot_terrain_1214_ist_gf(p_uid uuid)
returns boolean language plpgsql stable security definer set search_path = '' as $$ begin   -- plpgsql : idem
  return exists (select 1 from public.profiles p
                  where p.id = p_uid and coalesce(p.aktiv, false) and p.role = 'disposition'
                    and p_uid = any (coalesce(public.zwilling_verteil_konten('chefin'), '{}'::uuid[]))); end
$$;
revoke all on function public.autopilot_terrain_1214_ist_gf(uuid) from public, anon, authenticated;
grant execute on function public.autopilot_terrain_1214_ist_gf(uuid) to service_role;

create or replace function public.autopilot_terrain_1214_meldung_gf_setzen(p_an boolean)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if not public.autopilot_terrain_1214_an() then
    raise exception 'Diese Funktion ist noch nicht freigeschaltet' using errcode = '55000';
  end if;
  if ich is null or not public.autopilot_terrain_1214_ist_gf(ich) then
    raise exception 'Nur die Geschäftsführung kann das einstellen' using errcode = '42501';
  end if;
  if p_an is null then
    raise exception 'Ein oder aus?' using errcode = '22023';
  end if;
  insert into public.app_config (key, value, geaendert_von, geaendert_am)
  values ('autopilot_terrain_1214:meldung_gf', jsonb_build_object('an', p_an), ich, now())
  on conflict (key) do update set value = excluded.value, geaendert_von = excluded.geaendert_von, geaendert_am = excluded.geaendert_am;
  return p_an;
end;
$$;
revoke all on function public.autopilot_terrain_1214_meldung_gf_setzen(boolean) from public, anon;
grant execute on function public.autopilot_terrain_1214_meldung_gf_setzen(boolean) to authenticated;

-- la lecture pour la page Selbstständigkeit d'AUTO (lesen de selbstSchalterRegistrieren) : profil actif connecté
create or replace function public.autopilot_terrain_1214_meldung_gf_lesen()
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.autopilot_terrain_1214_an() then
    raise exception 'Diese Funktion ist noch nicht freigeschaltet' using errcode = '55000';
  end if;
  if auth.uid() is null or not exists (select 1 from public.profiles p where p.id = auth.uid() and coalesce(p.aktiv, false)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return public.autopilot_terrain_1214_meldung_gf_an();
end;
$$;
revoke all on function public.autopilot_terrain_1214_meldung_gf_lesen() from public, anon;
grant execute on function public.autopilot_terrain_1214_meldung_gf_lesen() to authenticated;

-- ① le lauf B (service_role, Takt 15 min) -------------------------------------------------------------------------
create or replace function public.autopilot_terrain_1214_lauf_b(p_jetzt timestamptz default now())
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
  v_emp uuid;
  v_empf uuid[];
  v_ziel text;
  v_stufe text;
  v_vertretung text;
  v_absagen jsonb;
  v_r3 jsonb := public.autopilot_terrain_1214_regel('terrain:meldung_eskalation');
  v_r4 jsonb := public.autopilot_terrain_1214_regel('terrain:checkin_ma');
  v_r5 jsonb := public.autopilot_terrain_1214_regel('terrain:checkin_sakra');
  v_r6 jsonb := public.autopilot_terrain_1214_regel('terrain:feierabend_ma');
begin
  if not public.autopilot_terrain_1214_an() then
    return jsonb_build_object('aus', true);
  end if;
  v_glocken_lauf := public.autopilot_terrain_1214_grenze('glocken_pro_lauf', 10);
  v_glocken_tag := public.autopilot_terrain_1214_grenze('glocken_pro_empfaenger_tag', 3);
  v_aktionen := public.autopilot_terrain_1214_grenze('aktionen_pro_lauf', 25);
  v_tag_von := ((p_jetzt at time zone 'Europe/Berlin')::date)::timestamp at time zone 'Europe/Berlin';

  -- A3 · Absage / Problem ungelesen (Regel nach_std) → d'abord la VERTRETUNG de l'Einsatzleiter s'il est absent
  --      aujourd'hui (zwilling_vertretung) ; puis, après gf_nach_std de plus (ou d'emblée sans Vertretung),
  --      la Geschäftsführung. Comptes du PROFIL seulement (zwilling_verteil_konten : jamais un master hors profil).
  for r in
    select m.msg, min(m.created_at) as am, min(m.typ) as typ, min(m.text) as text
      from (select substring(n.quelle_id from '^ma-meldung:(.+):dispo:[a-z_]+$') as msg, n.created_at, n.typ, n.text, n.gelesen_am
              from public.notifications n
             where n.typ in ('ma_absage', 'ma_problem') and n.quelle_id like 'ma-meldung:%'
               and n.zurueckgezogen_am is null) m
     where m.msg is not null
     group by m.msg
    having bool_and(m.gelesen_am is null)
       and public.autopilot_terrain_1214_darf((v_r3 ->> 'noetig')::int)
       and min(m.created_at) <= p_jetzt - make_interval(hours => (v_r3 ->> 'nach_std')::int)
       and min(m.created_at) > p_jetzt - make_interval(hours => (v_r3 ->> 'bis_std')::int)
       and not exists (select 1 from public.notifications x   -- weitergeleitet und dort gelesen : erledigt
                        where x.quelle_id = 'auto-terrain:meldung:' || m.msg and x.gelesen_am is not null)
     order by min(m.created_at), m.msg
  loop
    exit when v_schritte >= v_aktionen;
    v_vertretung := public.autopilot_terrain_1214_vertretung('einsatzleiter', (p_jetzt at time zone 'Europe/Berlin')::date);
    v_stufe := null;
    if v_vertretung is not null
       and not exists (select 1 from public.autopilot_terrain_1214_journal j   -- une étape franchie ne se rejoue pas,
                        where j.art = 'meldung_eskalation'                       -- et jamais la Vertretung après la GF
                          and (j.ref like left(r.msg, 120) || '@vertretung@%' or j.ref like left(r.msg, 120) || '@gf@%')) then
      v_stufe := 'vertretung';
      v_empf := public.zwilling_verteil_konten(v_vertretung);
    elsif public.autopilot_terrain_1214_meldung_gf_an()   -- l'interrupteur de la GF, éteint par défaut
      and (v_vertretung is null
           or r.am <= p_jetzt - make_interval(hours => (v_r3 ->> 'nach_std')::int + (v_r3 ->> 'gf_nach_std')::int)) then
      v_stufe := 'gf';
      v_empf := public.zwilling_verteil_konten('chefin');
    end if;
    if v_stufe is null then
      continue;   -- personne à prévenir : Einsatzleiter présent et interrupteur GF éteint, ou délai GF pas encore échu
    end if;
    select coalesce(array_agg(e.id order by e.id), '{}') into v_empf
      from (select distinct x as id from unnest(coalesce(v_empf, '{}'::uuid[])) x) e
     where not exists (select 1 from public.notifications x
                        where x.empfaenger_id = e.id
                          and (x.quelle_id like 'ma-meldung:' || r.msg || ':%' or x.quelle_id = 'auto-terrain:meldung:' || r.msg))
       and not exists (select 1 from public.autopilot_terrain_1214_journal j
                        where j.art = 'meldung_eskalation' and j.ref = left(r.msg, 120) || '@' || v_stufe || '@' || e.id::text);
    if cardinality(v_empf) = 0 then
      if v_stufe = 'vertretung' then   -- die Vertretung hat sie schon : die Stufe gilt als getan
        insert into public.autopilot_terrain_1214_journal (art, ref, empfaenger, grund, stand, am, erledigt_am)
        values ('meldung_eskalation', left(r.msg, 120) || '@vertretung@-', null,
                'Die Vertretung der Einsatzleitung hatte die Meldung schon', 'hinfaellig', p_jetzt, p_jetzt)
        on conflict (art, ref) do nothing;
      end if;
      continue;
    end if;
    if v_glocken + cardinality(v_empf) > v_glocken_lauf then
      v_gekappt := v_gekappt + 1;
      continue;
    end if;
    foreach v_emp in array v_empf loop
      if (select count(*) from public.autopilot_terrain_1214_journal j where j.empfaenger = v_emp and j.am >= v_tag_von) >= v_glocken_tag then
        v_gekappt := v_gekappt + 1;
        continue;
      end if;
      perform public.notification_upsert(v_emp, r.typ, 'wichtig'::public.notification_prioritaet,
        case when r.typ = 'ma_absage' then 'Automatisch weitergeleitet: Absage einer Schicht'
             else 'Automatisch weitergeleitet: Problem auf der Baustelle' end,
        left('Seit über ' || (v_r3 ->> 'nach_std') || ' Std. ungelesen bei der Einsatzleitung · ' || coalesce(r.text, ''), 500),
        jsonb_build_object('view', 'msgs'), 'auto-terrain:meldung:' || r.msg, null);
      insert into public.autopilot_terrain_1214_journal (art, ref, empfaenger, grund, stand, am, erledigt_am)
      values ('meldung_eskalation', left(r.msg, 120) || '@' || v_stufe || '@' || v_emp::text, v_emp,
              case when r.typ = 'ma_absage' then 'Absage' else 'Problem-Meldung' end
                || ' ungelesen bei der Einsatzleitung — '
                || case when v_stufe = 'vertretung' then 'an ihre Vertretung weitergeleitet' else 'an die Geschäftsführung weitergeleitet' end,
              'erledigt', p_jetzt, p_jetzt);
      v_glocken := v_glocken + 1;
    end loop;
    v_schritte := v_schritte + 1;
  end loop;

  -- A4 · Check-in « vor Ort » fehlt : 15 min → der Mitarbeiter ; 45 min → der Sakra der Schicht (sonst Einsatzleitung)
  --      Wer für diese Schicht « kann nicht » gesagt hat (Absage, KV state:msgs oder mitteilungen), bekommt NICHTS.
  v_absagen := public.autopilot_terrain_1214_absagen(p_jetzt - interval '14 days');
  for r in
    select w.tag || ':' || s.block_index || ':' || s.wochentag || ':' || p.mitarbeiter_id as zref,
           p.id as ma_profil, s.id as schicht, coalesce(nullif(btrim(sz.gemeldet_name), ''), 'Mitarbeiter') as name,
           left(coalesce(b.name, 'Baustelle'), 120) as baustelle,
           (s.datum + s.von) at time zone 'Europe/Berlin' as beginn
      from public.plan_wochen w
      join public.schichten s on s.woche_id = w.id
      join public.schicht_zeilen sz on sz.schicht_id = s.id
      join public.profiles p on p.role = 'mitarbeiter' and coalesce(p.aktiv, false)
                            and nullif(btrim(p.mitarbeiter_id), '') is not null
                            and (p.mitarbeiter_uuid = sz.gemeldet_mitarbeiter_id or p.mitarbeiter_id = sz.gemeldet_kv_id)
      left join public.baustellen b on b.id = s.baustelle_id
     where public.autopilot_terrain_1214_darf((v_r4 ->> 'noetig')::int)
       and w.deleted_at is null
       and s.von is not null
       and s.datum between (p_jetzt at time zone 'Europe/Berlin')::date - 1 and (p_jetzt at time zone 'Europe/Berlin')::date
       and s.status::text not in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt')
       and (s.datum + s.von) at time zone 'Europe/Berlin' <= p_jetzt - make_interval(mins => (v_r4 ->> 'nach_min')::int)
       and (s.datum + s.von) at time zone 'Europe/Berlin' > p_jetzt - make_interval(hours => (v_r4 ->> 'bis_std')::int)
       and not exists (select 1 from public.ma_checkin_status t
                        where t.profile_id = p.id
                          and t.zuweisung_ref = w.tag || ':' || s.block_index || ':' || s.wochentag || ':' || p.mitarbeiter_id
                          and t.vor_ort_am is not null)
       and not exists (select 1 from jsonb_array_elements(v_absagen) a
                        where a ->> 'ma' = p.mitarbeiter_id
                          and (position(to_char(s.datum, 'DD.MM.YY') in a ->> 'text') > 0
                               or position(to_char(s.datum, 'DD/MM/YY') in a ->> 'text') > 0
                               or ((a ->> 'text') !~ '[0-9]{2}[./][0-9]{2}[./][0-9]{2}'   -- Absage ohne Datum : Baustelle + Woche
                                   and b.name is not null and position(b.name in a ->> 'text') > 0
                                   and (a ->> 'ts')::timestamptz >= (s.datum - 7)::timestamp at time zone 'Europe/Berlin')))
     order by 6, 1
  loop
    exit when v_schritte >= v_aktionen;
    -- ① le Mitarbeiter lui-même, une fois
    if not exists (select 1 from public.autopilot_terrain_1214_journal j where j.art = 'checkin_ma' and j.ref = left(r.zref, 200)) then
      if v_glocken >= v_glocken_lauf
         or (select count(*) from public.autopilot_terrain_1214_journal j where j.empfaenger = r.ma_profil and j.am >= v_tag_von) >= v_glocken_tag then
        v_gekappt := v_gekappt + 1;
        continue;
      end if;
      perform public.notification_upsert(r.ma_profil, 'ma_checkin_erinnerung', 'wichtig'::public.notification_prioritaet,
        'Automatisch: Bist du vor Ort?',
        r.baustelle || ' · Schichtbeginn ' || to_char(r.beginn at time zone 'Europe/Berlin', 'HH24:MI') || ' Uhr · bitte „vor Ort“ melden',
        jsonb_build_object('view', 'heute'), 'auto-terrain:checkin-ma:' || r.zref, null);
      insert into public.autopilot_terrain_1214_journal (art, ref, empfaenger, grund, stand, am, erledigt_am)
      values ('checkin_ma', left(r.zref, 200), r.ma_profil,
              'Schicht seit ' || (v_r4 ->> 'nach_min') || ' Min. begonnen, kein „vor Ort“ gemeldet — der Mitarbeiter wurde erinnert', 'erledigt', p_jetzt, p_jetzt);
      v_glocken := v_glocken + 1;
      v_schritte := v_schritte + 1;
      continue;
    end if;
    -- ② 45 min : le Sakra de la même Schicht (un compte actif, pas lui-même) ; sinon l'Einsatzleitung
    if not public.autopilot_terrain_1214_darf((v_r5 ->> 'noetig')::int) or r.beginn > p_jetzt - make_interval(mins => (v_r5 ->> 'nach_min')::int) then
      continue;
    end if;
    select coalesce(array_agg(distinct sp.id), '{}') into v_empf
      from public.schicht_zeilen z
      join public.profiles sp on sp.role = 'mitarbeiter' and coalesce(sp.aktiv, false)
                             and (sp.mitarbeiter_uuid = z.gemeldet_mitarbeiter_id or sp.mitarbeiter_id = z.gemeldet_kv_id)
     where z.schicht_id = r.schicht and public.ist_sakra_funktion(z.funktion) and sp.id <> r.ma_profil;
    v_ziel := 'sakra';
    if cardinality(v_empf) = 0 then
      v_empf := public.zwilling_verteil_konten(coalesce(
                  public.autopilot_terrain_1214_vertretung('einsatzleiter', (p_jetzt at time zone 'Europe/Berlin')::date), 'einsatzleiter'));
      v_ziel := 'einsatzleitung';
    end if;
    select coalesce(array_agg(x), '{}') into v_empf from unnest(v_empf) x
     where not exists (select 1 from public.autopilot_terrain_1214_journal j
                        where j.art = 'checkin_sakra' and j.ref = left(r.zref, 160) || '@' || x::text);
    if cardinality(v_empf) = 0 then
      continue;   -- schon informiert
    end if;
    if v_glocken + cardinality(v_empf) > v_glocken_lauf then
      v_gekappt := v_gekappt + 1;
      continue;
    end if;
    foreach v_emp in array v_empf loop
      if (select count(*) from public.autopilot_terrain_1214_journal j where j.empfaenger = v_emp and j.am >= v_tag_von) >= v_glocken_tag then
        v_gekappt := v_gekappt + 1;
        continue;
      end if;
      perform public.notification_upsert(v_emp, 'ma_checkin_fehlt', 'wichtig'::public.notification_prioritaet,
        'Automatisch: Check-in fehlt',
        left(r.name || ' · ' || r.baustelle || ' · Beginn ' || to_char(r.beginn at time zone 'Europe/Berlin', 'HH24:MI')
             || ' Uhr · noch nicht „vor Ort“ gemeldet', 500),
        jsonb_build_object('view', case when v_ziel = 'sakra' then 'heute' else 'dispo' end), 'auto-terrain:checkin-' || v_ziel || ':' || r.zref, null);
      insert into public.autopilot_terrain_1214_journal (art, ref, empfaenger, grund, stand, am, erledigt_am)
      values ('checkin_sakra', left(r.zref, 160) || '@' || v_emp::text, v_emp,
              'Schicht seit ' || (v_r5 ->> 'nach_min') || ' Min. begonnen, kein „vor Ort“ gemeldet — '
                || case when v_ziel = 'sakra' then 'der Sakra der Schicht wurde informiert' else 'die Einsatzleitung wurde informiert (kein Sakra mit App-Konto)' end,
              'erledigt', p_jetzt, p_jetzt);
      v_glocken := v_glocken + 1;
    end loop;
    v_schritte := v_schritte + 1;
  end loop;

  -- A5 · Schicht vorbei, « vor Ort » gemeldet, kein « Feierabend » → EIN Rappel an den Mitarbeiter (Feierabend melden,
  --      Zeit eintragen). Liest KEINE Stunden (nicht state:ist, nicht zeitbefund), schreibt keine : nur ma_checkin_status.
  for r in
    select w.tag || ':' || s.block_index || ':' || s.wochentag || ':' || p.mitarbeiter_id as zref,
           p.id as ma_profil, left(coalesce(b.name, 'Baustelle'), 120) as baustelle,
           (s.datum + s.bis + case when s.bis <= s.von then interval '1 day' else interval '0' end) at time zone 'Europe/Berlin' as ende
      from public.plan_wochen w
      join public.schichten s on s.woche_id = w.id
      join public.ma_checkin_status t on t.vor_ort_am is not null and t.feierabend_am is null
      join public.profiles p on p.id = t.profile_id and p.role = 'mitarbeiter' and coalesce(p.aktiv, false)
                            and t.zuweisung_ref = w.tag || ':' || s.block_index || ':' || s.wochentag || ':' || p.mitarbeiter_id
      left join public.baustellen b on b.id = s.baustelle_id
     where public.autopilot_terrain_1214_darf((v_r6 ->> 'noetig')::int)
       and w.deleted_at is null and s.von is not null and s.bis is not null
       and s.datum between (p_jetzt at time zone 'Europe/Berlin')::date - 1 and (p_jetzt at time zone 'Europe/Berlin')::date
       and s.status::text not in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt')
       and (s.datum + s.bis + case when s.bis <= s.von then interval '1 day' else interval '0' end) at time zone 'Europe/Berlin'
           <= p_jetzt - make_interval(hours => (v_r6 ->> 'nach_std')::int)
       and (s.datum + s.bis + case when s.bis <= s.von then interval '1 day' else interval '0' end) at time zone 'Europe/Berlin'
           > p_jetzt - make_interval(hours => (v_r6 ->> 'bis_std')::int)
       and not exists (select 1 from public.autopilot_terrain_1214_journal j
                        where j.art = 'feierabend_ma' and j.ref = left(w.tag || ':' || s.block_index || ':' || s.wochentag || ':' || p.mitarbeiter_id, 200))
     order by 4, 1
  loop
    exit when v_schritte >= v_aktionen;
    if v_glocken >= v_glocken_lauf
       or (select count(*) from public.autopilot_terrain_1214_journal j where j.empfaenger = r.ma_profil and j.am >= v_tag_von) >= v_glocken_tag then
      v_gekappt := v_gekappt + 1;
      continue;
    end if;
    perform public.notification_upsert(r.ma_profil, 'ma_feierabend_erinnerung', 'info'::public.notification_prioritaet,
      'Automatisch: Feierabend melden',
      r.baustelle || ' · Schichtende ' || to_char(r.ende at time zone 'Europe/Berlin', 'HH24:MI') || ' Uhr · bitte „Feierabend“ melden und deine Zeit eintragen',
      jsonb_build_object('view', 'heute'), 'auto-terrain:feierabend-ma:' || r.zref, null);
    insert into public.autopilot_terrain_1214_journal (art, ref, empfaenger, grund, stand, am, erledigt_am)
    values ('feierabend_ma', left(r.zref, 200), r.ma_profil,
            'Schicht seit ' || (v_r6 ->> 'nach_std') || ' Std. vorbei, „vor Ort“ gemeldet, kein „Feierabend“ — der Mitarbeiter wurde erinnert',
            'erledigt', p_jetzt, p_jetzt);
    v_glocken := v_glocken + 1;
    v_schritte := v_schritte + 1;
  end loop;

  return jsonb_build_object('aus', false, 'schritte', v_schritte, 'glocken', v_glocken, 'gekappt', v_gekappt);
end;
$$;
revoke all on function public.autopilot_terrain_1214_lauf_b(timestamptz) from public, anon, authenticated;
grant execute on function public.autopilot_terrain_1214_lauf_b(timestamptz) to service_role;

-- ② l'écran : « Heute automatisch erledigt » — mes gestes ; pour qui écrit le plan, ceux du domaine ---------------------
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
  v_alle boolean;
begin
  if not public.autopilot_terrain_1214_an() then
    raise exception 'Diese Funktion ist noch nicht freigeschaltet' using errcode = '55000';
  end if;
  if ich is null or not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, false)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  v_alle := public.hat_recht('schreiben.plan');
  return jsonb_build_object(
    'heute_automatisch', (select count(*) from public.autopilot_terrain_1214_journal j
                           where (j.empfaenger = ich or v_alle) and j.stand = 'erledigt' and j.erledigt_am >= v_von),
    'wartet', coalesce((select jsonb_agg(jsonb_build_object('id', j.id, 'art', j.art, 'ref', j.ref, 'grund', j.grund,
                                                            'faellig_am', j.faellig_am) order by j.faellig_am, j.id)
                          from public.autopilot_terrain_1214_journal j
                         where j.empfaenger = ich and j.stand = 'einspruch' and j.faellig_am > now()), '[]'::jsonb));
end;
$$;
revoke all on function public.autopilot_terrain_1214_heute() from public, anon;
grant execute on function public.autopilot_terrain_1214_heute() to authenticated;

-- ③ pas de Takt propre : autopilot_terrain_1214_takt() (20261214140000 ⑦), appelé par le job existant, lance aussi ce lauf B.
