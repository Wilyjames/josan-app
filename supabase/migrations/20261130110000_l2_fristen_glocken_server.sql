-- =============================================================================
-- 20261130110000 · M3 LOT L2 (30.11.2026) — DEUX FAMILLES DE RAPPELS POSÉES PAR LE SERVEUR, SANS NAVIGATEUR OUVERT.
-- =============================================================================
-- CONSTAT (code de train49 + prod en lecture seule, agrégats, 30.11) :
--  C15 · Mietmaterial : l'écran (material/miete.js#mieteHinweise) élève une location à « Rückgabe fällig »
--    (≤ 3 jours avant la date prévue, ou date passée) et tient la liste « Kaution offen »
--    (mieteKaution.js#kautionOffenListe) — mais AUCUNE cloche ne part, ni pour le retour, ni pour une
--    Kaution jamais remboursée. Il faut ouvrir l'onglet « Miete » pour le voir.
--  C39 · Stellungnahme : la demande au MA (stellungnahme_offen, notation/repository.js#bitteUmStellungnahme)
--    part UNE fois ; sans réponse, rien ne relance le MA, rien ne prévient l'Einsatzleitung.
--  Prod 30.11 : waechter_uhr.aktiv = true (20261120233000), uebernommen = {} ; 0 location dans
--    state:material.miete, 0 Stellungnahme dans state:notation (aucune cloche ne partirait aujourd'hui).
--
-- POURQUOI PAS DANS waechter_uhr_ticken() : son tick tourne toutes les 5 min (≈ 11 s en prod, voir
--  m3/perf-timeouts) ; ces rappels sont à la journée. Même modèle que l'audit A2 (fuhrpark_glocken_ticken) :
--  un job à part, INERTE tant que waechter_uhr.aktiv = false (le schalter des cloches serveur), et une clé
--  read_from par famille. Les deux familles sont NEUVES : aucune n'a de jumeau dans le navigateur
--  (pas d'entrée dans waechter_uhr.uebernommen, pas de CHECK à élargir).
--
-- CE QUE POSE CETTE MIGRATION (rejouable : create or replace ; cron.schedule remplace le job du même nom) :
--  ⓪ public._l2_tag(text), public._l2_berliner_tag(text) — les dates SÛRES : un jour impossible
--    (2026-02-30) ou un instant illisible vaut NULL et ne fait sauter que SA ligne, jamais le tick.
--  ① public._l2_miete_soll(p_s jsonb, p_jetzt timestamptz) — la RÈGLE, pure. Pour chaque location ni archivée
--    ni rendue (rueckgabeIst vide et status ≠ zurueckgegeben), avec une date prévue lisible :
--      · J-3 … J (jour de Berlin) → « bald »         · après J → « ueberfaellig »
--    une cloche dispo:material (typ material_miete_rueckgabe_faellig, wichtig), id
--    material-miete-faellig:<id>:<rueckgabeGeplant>:<stufe>. Le signal « Baustelle beendet » (lu dans le
--    plan) reste à l'écran seul.
--    Pour chaque location RENDUE depuis ≥ 14 jours avec Kaution > 0 non erstattet : une cloche dispo:material
--    (typ material_miete_kaution_offen, wichtig), id material-miete-kaution:<id>:<rueckgabeIst>, SANS montant.
--  ② public._l2_stellungnahme_soll(p_s jsonb, p_jetzt timestamptz) — la RÈGLE, pure. Pour chaque Stellungnahme
--    « offen », chaque Mitarbeiter nommé, sans réponse (antworten[maId].text vide) et dont la Schuldfrage
--    n'est pas tranchée :
--      · ≥ 3 jours (Berlin) après createdAt → ma:<maId>, typ stellungnahme_erinnerung, wichtig,
--        id stellungnahme-erinnerung:<st>:<maId>, ziel comme la demande (notation:bitte_zur_karte) ;
--      · ≥ 7 jours → dispo:<erstelltVon> (le profil qui l'a ouverte ; einsatzleiter à défaut),
--        typ stellungnahme_ohne_antwort, info, id stellungnahme-ohne-antwort:<st>:<maId>, ziel notation.
--  ③ public.l2_fristen_glocken_ticken(p_jetzt timestamptz) — le TICK :
--    · inerte si waechter_uhr.aktiv = false ;
--    · chaque famille sous SA clé read_from (AUS = la famille ne lit, ne pose, ne retire RIEN) :
--        read_from["material:miete_glocke_server_1130"] = "an"
--        read_from["notation:stellungnahme_erinnerung_1130"] = "an"
--    · POSE (seulement de 07:00 à 19:59, Berlin) chaque cloche de ①② chez chaque profil de
--      glocke_empfaenger(an), `an` renseigné, `on conflict (empfaenger_id, quelle_id) do nothing` :
--      idempotent, jamais de doublon, jamais de résurrection d'une cloche retirée ;
--    · destinataires dispo:* : la Kaution ne va QU'AUX comptes qui ont material.miete_geld (l'état de la
--      Kaution est réservé à ces profils, mieteKaution.js) ; sous read_from["waechter:glocken_recht"]="an"
--      (A17), le retour ne va qu'aux comptes avec schreiben.material et la relance Dispo qu'aux comptes avec
--      schreiben.notation. Les adresses ma:* ne sont pas filtrées (le MA reçoit SA relance) ;
--    · RETIRE (zurueckgezogen_am, jamais de DELETE, à toute heure) les cloches de SA famille (préfixe d'id
--      ET typ) qui ne sont plus dues : location rendue, archivée, date déplacée, palier passé, Kaution
--      erstattet ; Stellungnahme répondue, close, tranchée, supprimée, MA retiré.
--  ④ pg_cron « l2-fristen-glocken » '41 * * * *' (horaire).
--
-- CE QU'ELLE NE FAIT PAS : aucune donnée métier écrite (app_state seulement LU) ; aucun droit nouveau ;
--  aucune fonction existante modifiée (waechter_uhr_ticken, dokumente_ablauf_pruefen intouchées) ;
--  aucune clé read_from posée (les deux clés restent ABSENTES = AUS) ; aucun DELETE ; rien de la paie.
-- DROITS : ①②③ SECURITY DEFINER, ⓪ SQL simple ; tous search_path '' ; exécutables par PERSONNE (revoke public, anon,
--  authenticated, service_role) ; seul le job les appelle.
-- ALLUMAGE (après la pose, décision de la propriétaire) :
--   update public.app_config set value = coalesce(value, '{}'::jsonb)
--     || '{"material:miete_glocke_server_1130":"an","notation:stellungnahme_erinnerung_1130":"an"}'::jsonb
--    where key = 'read_from';
-- ROLLBACK : supabase/rollback/20261130110000_l2_fristen_glocken_server_inverse.sql
-- Banc : src/__tests__/m3-l2-1130/l2-fristen-glocken-pglite.test.js
-- =============================================================================

-- ------------------------------------------------------------
-- ⓪ LES DATES SÛRES : une date au bon format mais impossible (2026-02-30) ne fait pas tomber le tick ;
--    elle vaut NULL et seule sa ligne saute. Sans exception : CASE évalue ses branches dans l'ordre.
--    Même juge que l'écran (material/miete.js#mieteTag : AAAA-MM-JJ exact, année ≥ 1000, jour réel).
-- ------------------------------------------------------------
create or replace function public._l2_tag(p text)
returns date
language sql
immutable
set search_path = ''
as $$
  select case
    when x.t is null or x.t !~ '^\d{4}-\d{2}-\d{2}$' then null
    when substr(x.t, 1, 4)::int < 1000 or substr(x.t, 6, 2)::int not between 1 and 12 then null
    when substr(x.t, 9, 2)::int < 1
      or substr(x.t, 9, 2)::int > extract(day from (pg_catalog.make_date(substr(x.t, 1, 4)::int, substr(x.t, 6, 2)::int, 1)
                                                    + interval '1 month - 1 day'))::int then null
    else pg_catalog.make_date(substr(x.t, 1, 4)::int, substr(x.t, 6, 2)::int, substr(x.t, 9, 2)::int)
  end
  from (select pg_catalog.btrim(p) as t) x   -- mieteTag : String(v).trim()
$$;
comment on function public._l2_tag(text) is
  'M3 L2 (30.11.2026) : « AAAA-MM-JJ » → date, ou NULL si le texte n''est pas un jour réel. Jamais d''exception.';
revoke execute on function public._l2_tag(text) from public, anon, authenticated, service_role;

-- Un instant ISO (createdAt) → son jour de Berlin, ou NULL. Le cast n'a lieu qu'après la preuve de forme :
-- jour réel (_l2_tag), heure 00–23, minute et seconde 00–59, décalage ±00:00…±14:59 ou Z.
create or replace function public._l2_berliner_tag(p text)
returns date
language sql
stable
set search_path = ''
as $$
  select case
    when p is null or p !~ '^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d{1,6})?)?(Z|[+-](0\d|1[0-4]):?[0-5]\d)?$' then null
    when public._l2_tag(substr(p, 1, 10)) is null then null
    else (p::timestamptz at time zone 'Europe/Berlin')::date
  end
$$;
comment on function public._l2_berliner_tag(text) is
  'M3 L2 (30.11.2026) : instant ISO → jour de Berlin, ou NULL si le texte n''est pas un instant valide. Jamais d''exception.';
revoke execute on function public._l2_berliner_tag(text) from public, anon, authenticated, service_role;

-- ------------------------------------------------------------
-- ① MIETE : la règle (pure : le magasin et l'heure entrent, la liste « soll » sort)
-- ------------------------------------------------------------
create or replace function public._l2_miete_soll(p_s jsonb, p_jetzt timestamptz default now())
returns table (o_an text, o_quelle text, o_typ text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  m        jsonb;
  v_heute  date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_id     text;
  v_geplant date;
  v_ist    date;
  v_tage   int;
  v_kaution numeric;
  v_bez    text;
  v_bs     text;
  v_was    text;
begin
  if p_s is null or jsonb_typeof(p_s -> 'miete') is distinct from 'array' then
    return;
  end if;
  for m in select x from jsonb_array_elements(p_s -> 'miete') x loop
    continue when jsonb_typeof(m) is distinct from 'object';
    v_id := btrim(coalesce(m ->> 'id', ''));
    continue when v_id = '';
    continue when jsonb_typeof(m -> 'archiv') = 'object' and coalesce(btrim(m -> 'archiv' ->> 'art'), '') <> '';
    v_bez := coalesce(nullif(btrim(m ->> 'bezeichnung'), ''), 'Mietmaterial');
    v_bs  := coalesce(nullif(btrim(m ->> 'baustelle'), ''), '—');
    v_was := v_bez || ' · ' || v_bs;
    v_geplant := public._l2_tag(m ->> 'rueckgabeGeplant');   -- date impossible : NULL, cette ligne seule saute
    v_ist := public._l2_tag(m ->> 'rueckgabeIst');

    if v_ist is null and coalesce(m ->> 'status', '') <> 'zurueckgegeben' then
      -- le retour
      continue when v_geplant is null;
      v_tage := v_geplant - v_heute;
      if v_tage < 0 then
        o_an := 'dispo:material'; o_typ := 'material_miete_rueckgabe_faellig'; o_prio := 'wichtig';
        o_quelle := 'material-miete-faellig:' || v_id || ':' || (m ->> 'rueckgabeGeplant') || ':ueberfaellig';
        o_titel := 'Mietmaterial: Rückgabe überfällig';
        o_text := v_was || ' — Rückgabe seit ' || (-v_tage) || case when v_tage = -1 then ' Tag' else ' Tagen' end
                  || ' überfällig. Zurückgeben oder Rückgabe bestätigen.';
        o_ziel := '{"view":"material"}'::jsonb;
        return next;
      elsif v_tage <= 3 then
        o_an := 'dispo:material'; o_typ := 'material_miete_rueckgabe_faellig'; o_prio := 'wichtig';
        o_quelle := 'material-miete-faellig:' || v_id || ':' || (m ->> 'rueckgabeGeplant') || ':bald';
        o_titel := 'Mietmaterial: Rückgabe fällig';
        o_text := v_was || ' — Rückgabe geplant am ' || to_char(v_geplant, 'DD.MM.YYYY') || '.';
        o_ziel := '{"view":"material"}'::jsonb;
        return next;
      end if;
    else
      -- la Kaution d'une location rendue
      continue when v_ist is null;
      continue when jsonb_typeof(m -> 'kautionErstattet') = 'object'
                    and public._l2_tag(m -> 'kautionErstattet' ->> 'am') is not null;   -- kautionStand : mieteTag(am)
      select coalesce(sum(case when coalesce(n ->> 'betrag', '') ~ '^\s*-?\d+(\.\d+)?\s*$' then (n ->> 'betrag')::numeric else 0 end), 0)
        into v_kaution
        from jsonb_array_elements(case when jsonb_typeof(m -> 'nebenkosten') = 'array' then m -> 'nebenkosten' else '[]'::jsonb end) n
       where jsonb_typeof(n) = 'object' and n ->> 'art' = 'kaution';
      continue when not (v_kaution > 0);
      continue when v_heute - v_ist < 14;
      o_an := 'dispo:material'; o_typ := 'material_miete_kaution_offen'; o_prio := 'wichtig';
      o_quelle := 'material-miete-kaution:' || v_id || ':' || (m ->> 'rueckgabeIst');
      o_titel := 'Mietmaterial: Kaution offen';
      o_text := v_was || ' — seit ' || to_char(v_ist, 'DD.MM.YYYY')
                || ' zurückgegeben, die Kaution ist noch nicht als erstattet erfasst.';
      o_ziel := '{"view":"material"}'::jsonb;
      return next;
    end if;
  end loop;
end $$;
comment on function public._l2_miete_soll(jsonb, timestamptz) is
  'M3 L2 (30.11.2026) : les cloches dues pour le Mietmaterial (retour J-3…J et überfällig ; Kaution offen 14 jours après le retour). Pure.';
revoke execute on function public._l2_miete_soll(jsonb, timestamptz) from public, anon, authenticated, service_role;

-- ------------------------------------------------------------
-- ② STELLUNGNAHME : la règle (pure)
-- ------------------------------------------------------------
create or replace function public._l2_stellungnahme_soll(p_s jsonb, p_jetzt timestamptz default now(), p_zur_karte boolean default false)
returns table (o_an text, o_quelle text, o_typ text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  s        jsonb;
  v_heute  date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_st     text;
  v_ma     text;
  v_ab     date;
  v_tage   int;
  v_was    text;
  v_von    text;
begin
  if p_s is null or jsonb_typeof(p_s -> 'stellungnahmen') is distinct from 'array' then
    return;
  end if;
  for s in select x from jsonb_array_elements(p_s -> 'stellungnahmen') x loop
    continue when jsonb_typeof(s) is distinct from 'object';
    continue when coalesce(s ->> 'status', '') <> 'offen';
    v_st := btrim(coalesce(s ->> 'id', ''));
    continue when v_st = '';
    continue when jsonb_typeof(s -> 'verursacher') is distinct from 'array';
    v_ab := public._l2_berliner_tag(s ->> 'createdAt');   -- instant illisible : NULL, cette affaire seule saute
    continue when v_ab is null;
    v_tage := v_heute - v_ab;
    continue when v_tage < 3;
    v_was := coalesce(nullif(btrim(s ->> 'betreff'), ''), 'Stellungnahme')
             || coalesce(' · ' || nullif(btrim(s ->> 'baustelle'), ''), '');
    v_von := case when coalesce(s ->> 'erstelltVon', '') ~ '^[a-z_]+$' then s ->> 'erstelltVon' else 'einsatzleiter' end;
    for v_ma in select distinct btrim(e) from jsonb_array_elements_text(s -> 'verursacher') e where btrim(e) <> '' loop
      continue when coalesce(btrim(s -> 'antworten' -> v_ma ->> 'text'), '') <> '';
      continue when coalesce(s -> 'schuldfrage' -> v_ma ->> 'status', 'offen') <> 'offen';
      o_an := 'ma:' || v_ma; o_typ := 'stellungnahme_erinnerung'; o_prio := 'wichtig';
      o_quelle := 'stellungnahme-erinnerung:' || v_st || ':' || v_ma;
      o_titel := 'Erinnerung: Stellungnahme erbeten';
      o_text := v_was || ' — deine Stellungnahme fehlt noch. Bitte schildere kurz, was passiert ist — dein Text geht direkt an die Disposition.';
      o_ziel := case when p_zur_karte then '{"tab":"antr"}'::jsonb else '{"tab":"antr","modal":"gespraech"}'::jsonb end;
      return next;
      if v_tage >= 7 then
        o_an := 'dispo:' || v_von; o_typ := 'stellungnahme_ohne_antwort'; o_prio := 'info';
        o_quelle := 'stellungnahme-ohne-antwort:' || v_st || ':' || v_ma;
        o_titel := 'Stellungnahme ohne Antwort';
        o_text := v_was || ' — seit ' || v_tage || ' Tagen keine Antwort des Mitarbeiters.';
        o_ziel := '{"view":"notation"}'::jsonb;
        return next;
      end if;
    end loop;
  end loop;
end $$;
comment on function public._l2_stellungnahme_soll(jsonb, timestamptz, boolean) is
  'M3 L2 (30.11.2026) : les relances dues d''une Stellungnahme sans réponse (MA à 3 jours, Disposition à 7 jours). Pure.';
revoke execute on function public._l2_stellungnahme_soll(jsonb, timestamptz, boolean) from public, anon, authenticated, service_role;

-- ------------------------------------------------------------
-- ③ LE TICK
-- ------------------------------------------------------------
create or replace function public.l2_fristen_glocken_ticken(p_jetzt timestamptz default now())
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_miete   boolean;
  v_stell   boolean;
  v_karte   boolean;
  v_recht   boolean;
  v_setzen  boolean;
  v_roh     text;
  v_s       jsonb;
  m         record;
  e         uuid;
  v_id      uuid;
  v_n       int;
  v_soll    text[];
  v_aus     jsonb := '{}'::jsonb;
  v_gesetzt int;
  v_weg     int;
  v_famname text;
  v_praef   text[];
  v_typen   text[];
begin
  if to_regclass('public.waechter_uhr') is not null
     and not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  v_miete := coalesce((select c.value ->> 'material:miete_glocke_server_1130' = 'an' from public.app_config c where c.key = 'read_from'), false);
  v_stell := coalesce((select c.value ->> 'notation:stellungnahme_erinnerung_1130' = 'an' from public.app_config c where c.key = 'read_from'), false);
  v_karte := coalesce((select c.value ->> 'notation:bitte_zur_karte' = 'an' from public.app_config c where c.key = 'read_from'), false);
  v_recht := coalesce((select c.value ->> 'waechter:glocken_recht' = 'an' from public.app_config c where c.key = 'read_from'), false);
  v_setzen := extract(hour from (p_jetzt at time zone 'Europe/Berlin')) between 7 and 19;
  perform set_config('josan.intern', 'on', true);

  foreach v_famname in array array['miete', 'stellungnahme'] loop
    continue when v_famname = 'miete' and not v_miete;
    continue when v_famname = 'stellungnahme' and not v_stell;
    v_roh := null; v_s := null;
    select s.value::text into v_roh from public.app_state s
     where s.key = case v_famname when 'miete' then 'state:material' else 'state:notation' end;
    begin
      v_s := case when v_roh is null or btrim(v_roh) = '' then null else v_roh::jsonb end;
    exception when others then
      v_s := null;
    end;
    if v_s is null or jsonb_typeof(v_s) is distinct from 'object' then
      -- jamais balayer sur une source illisible : une source absente ressemble à « tout est réglé »
      v_aus := v_aus || jsonb_build_object(v_famname, 'ohne_quelle');
      continue;
    end if;
    if v_famname = 'miete' then
      v_praef := array['material-miete-faellig:', 'material-miete-kaution:'];
      v_typen := array['material_miete_rueckgabe_faellig', 'material_miete_kaution_offen'];
    else
      v_praef := array['stellungnahme-erinnerung:', 'stellungnahme-ohne-antwort:'];
      v_typen := array['stellungnahme_erinnerung', 'stellungnahme_ohne_antwort'];
    end if;
    v_soll := '{}'; v_gesetzt := 0;
    for m in
      select * from public._l2_miete_soll(v_s, p_jetzt) where v_famname = 'miete'
      union all
      select * from public._l2_stellungnahme_soll(v_s, p_jetzt, v_karte)
       where v_famname = 'stellungnahme'
    loop
      v_soll := v_soll || m.o_quelle;
      continue when not v_setzen;
      for e in select * from public.glocke_empfaenger(m.o_an) loop
        if m.o_an like 'dispo:%' then
          continue when m.o_typ = 'material_miete_kaution_offen' and not public.hat_recht_fuer(e, 'material.miete_geld');
          continue when v_recht and m.o_typ = 'material_miete_rueckgabe_faellig' and not public.hat_recht_fuer(e, 'schreiben.material');
          continue when v_recht and m.o_typ = 'stellungnahme_ohne_antwort' and not public.hat_recht_fuer(e, 'schreiben.notation');
        end if;
        v_id := null;
        insert into public.notifications as n
          (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
        values (e, m.o_an, m.o_typ, m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel, m.o_quelle, null)
        on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
        returning n.id into v_id;
        if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
      end loop;
    end loop;
    update public.notifications n
       set zurueckgezogen_am = now()
     where n.zurueckgezogen_am is null
       and n.typ = any (v_typen)
       and (n.quelle_id like v_praef[1] || '%' or n.quelle_id like v_praef[2] || '%')
       and not (n.quelle_id = any (v_soll));
    get diagnostics v_weg = row_count;
    v_aus := v_aus || jsonb_build_object(v_famname,
      jsonb_build_object('soll', coalesce(array_length(v_soll, 1), 0), 'gesetzt', v_gesetzt, 'zurueckgezogen', v_weg));
  end loop;

  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'setzen', v_setzen) || v_aus;
end $$;
comment on function public.l2_fristen_glocken_ticken(timestamptz) is
  'M3 L2 (30.11.2026) : rappels serveur Mietmaterial (retour, Kaution) et Stellungnahme sans réponse ; chacun sous sa clé read_from (AUS par défaut), inerte si waechter_uhr.aktiv = false. Job pg_cron l2-fristen-glocken.';
revoke execute on function public.l2_fristen_glocken_ticken(timestamptz) from public, anon, authenticated, service_role;

-- ------------------------------------------------------------
-- ④ LE TAKT : chaque heure à :41 (la pose ne se fait que de 07:00 à 19:59, Berlin)
-- ------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('l2-fristen-glocken', '41 * * * *',
      $job$ select public.l2_fristen_glocken_ticken(now()) $job$);
  else
    raise notice 'pg_cron absent — job "l2-fristen-glocken" à planifier au staging/prod.';
  end if;
end $$;
