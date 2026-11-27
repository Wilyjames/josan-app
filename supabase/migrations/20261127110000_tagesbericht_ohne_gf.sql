-- ============================================================
--  27.11.2026 · Tagesbericht : la GESCHÄFTSFÜHRUNG n'écrit pas de Tagesbericht (propriétaire, 27.11 :
--  « les Geschäftsführer … n'écrivent pas de tagesbericht »).
--
--  PROPRIÉTAIRE (27.11, confirmé) : les deux Geschäftsführer n'apparaissent NULLE PART comme rédacteurs du Tagesbericht
--  (Stand, rappels, Cockpit, Kalender, listes d'équipe, choix de Lesen) ; leurs droits de lecture et de Leitung restent.
--
--  POURQUOI : « qui doit écrire » = tout compte bureau actif (profiles.role = 'disposition') qui porte une
--  affectation non archivée (tagesbericht_zuordnungen, haupt OU vertretung) dans la période — rien d'autre. Une
--  GF posée en Vertretung d'une fonction entrait donc dans le Stand (« 1 Tag offen », « Erinnern », « Zuletzt
--  erfasst: noch nichts » : elle n'a jamais écrit), dans les rappels, et dans les lignes d'équipe (Kalender,
--  Cockpit) qui attendent des jours.
--
--  CE QUE FAIT CETTE MIGRATION (rien d'autre) :
--   ① public.tagesbericht_schreibt(uuid) — LA règle : false pour la Geschäftsführung (profiles.rolle =
--      'geschaeftsfuehrung', ou le rôle v2 'geschaeftsfuehrung' sans 'administrator', lu par rollen_von). Attributs
--      EXISTANTS : aucune colonne, aucune donnée, aucun drapeau à poser.
--   ② tagesbericht_soll_tage (corps de 20261124230000 + une ligne) : aucun jour dû pour la GF ;
--   ③ tagesbericht_stand (corps de 20261124230000 + un filtre) : la GF n'est plus une ligne du Stand ;
--   ④ tagesbericht_erinnern (corps de 20261124230000 + un refus 22023) : on ne rappelle pas la GF ;
--   ⑤ tagesbericht_team (corps de 20261126100000 + deux filtres) : la GF n'est plus une ligne d'équipe — ni par
--      une affectation, ni par un jour écrit. Tout ce que le client tire de cette lecture la perd donc aussi
--      (Team-Kalender, Cockpit, carte « Heute », choix des personnes de « Lesen ») ; la forme d'une personne qui écrit
--      ne change pas d'un octet.
--   ⑥ un déclencheur sur tagesbericht_zuordnungen : aucune affectation active neuve (ni réactivée) pour la GF — 22023
--      « Zuordnung: die Geschäftsführung schreibt keinen Tagesbericht » (tagesbericht_stamm_schreiben le rend tel quel) ;
--      archiver reste permis.
--  INCHANGÉS : tagesbericht_tag_erfasst (20261127100000, Schulung), droits, lecture et Leitung de la GF
--  (tagesbericht_konto, dialog_gf, sonder.*), Vertretung (tagesbericht_traeger_am lit les affectations ; la GF n'en a plus
--  d'active, ⑥ l'empêche d'en recevoir une). Mêmes droits, SECURITY DEFINER, search_path ''.
--  Aucune table, aucune colonne, aucune donnée, aucun DELETE.
--  Paie : aucun lien. Aucune table ni fonction de Lohn, Urlaub-Daten, Abwesenheit, Zeitbefund ni Stundenzettel n'est
--  lue ni écrite.
--  Inverse : supabase/rollback/20261127110000_tagesbericht_ohne_gf_inverse.sql (les corps d'avant, à l'octet).
--  Banc : src/modules/tagesbericht/__tests__/ohne-gf-pglite.test.js
--  À appliquer à la main (staging puis prod).
-- ============================================================

-- ⓪ la garde : Kompakt (20261126100000, tagesbericht_team avec le Geplant du jour) et les rôles v2 (rollen_von)
do $garde$
begin
  if to_regprocedure('public.rollen_von(uuid)') is null
     or to_regprocedure('public.tagesbericht_soll_tage(uuid, date, date)') is null
     or to_regprocedure('public.tagesbericht_team(date, date)') is null
     or position('g.geplant' in (select p.prosrc from pg_proc p where p.oid = to_regprocedure('public.tagesbericht_team(date, date)'))) = 0 then
    raise exception '20261127110000 exige 20261124230000, 20261126100000 (tagesbericht_team Kompakt) et rollen_von' using errcode = 'P0001';
  end if;
end;
$garde$;

-- ① ---------------------------------------------------------------------------
-- LA RÈGLE, une seule écriture : écrit un Tagesbericht = n'est PAS de la Geschäftsführung. La Geschäftsführung =
--   profiles.rolle = 'geschaeftsfuehrung' (propriétaire, 27.11 : « rolle = geschaeftsfuehrung n'est jamais attendu »),
--   OU le rôle v2 'geschaeftsfuehrung' sans 'administrator' (rollen_von : rolle ∪ drole/droles, 'chefin' →
--   geschaeftsfuehrung) — une GF qui passe à son autre profil (C13 : rolle suit drole) reste ainsi hors du Tagesbericht ;
--   l'Administrator qui porte aussi « chefin » écrit, lui.
-- Interne (service_role) ; ne dit rien d'autre (actif, compte bureau : chaque appelant garde ses filtres).
create or replace function public.tagesbericht_schreibt(p_profil uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not coalesce((select p.rolle::text = 'geschaeftsfuehrung'
                              or ('geschaeftsfuehrung' = any (x.r) and not ('administrator' = any (x.r)))
                         from public.profiles p
                        cross join lateral (select coalesce(public.rollen_von(p.id), '{}'::text[]) as r) x
                        where p.id = p_profil), false);
$$;
comment on function public.tagesbericht_schreibt(uuid) is
  'Tagesbericht (27.11.2026) : false für die Geschäftsführung (rolle geschaeftsfuehrung, oder Rolle geschaeftsfuehrung ohne administrator) — sie schreibt keinen Tagesbericht (kein Soll, nicht im Stand, keine Erinnerung, keine Team-Zeile, keine neue Zuordnung). Lese- und Leitungsrechte unverändert.';
revoke all on function public.tagesbericht_schreibt(uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_schreibt(uuid) to service_role;

-- ② les jours dus (corps de 20261124230000 + une ligne) -----------------------
create or replace function public.tagesbericht_soll_tage(p_profil uuid, p_von date, p_bis date)
returns table (datum date, erfasst boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_bis date := least(p_bis, public.tagesbericht_heute() - 1);
  v_fei date[];
begin
  if p_profil is null or p_von is null or v_bis is null or v_bis < p_von then return; end if;
  -- 20261127110000 : la Geschäftsführung n'écrit pas de Tagesbericht — aucun jour dû
  if not public.tagesbericht_schreibt(p_profil) then return; end if;
  v_fei := public.tagesbericht_feiertage_rp(extract(year from p_von)::int)
        || public.tagesbericht_feiertage_rp(extract(year from v_bis)::int);
  return query
    select t.d,
           coalesce((select public.tagesbericht_tag_erfasst(g.id) from public.tagesbericht_tage g
                      where g.profil_id = p_profil and g.datum = t.d and g.archiviert_am is null), false)
      from (select p_von + n as d from generate_series(0, v_bis - p_von) n) t
     where extract(isodow from t.d) < 6
       and not (t.d = any (v_fei))
       and exists (select 1 from public.tagesbericht_zuordnungen z
                     join public.tagesbericht_funktionen f on f.id = z.funktion_id
                    where z.profil_id = p_profil and z.archiviert_am is null
                      and z.gueltig_ab <= t.d and (z.gueltig_bis is null or z.gueltig_bis >= t.d)
                      -- N4 : une fonction archivée clôt ses jours dus au jour (Berlin) de l'archivage ; ceux d'avant restent dus
                      and (f.archiviert_am is null or (f.archiviert_am at time zone 'Europe/Berlin')::date >= t.d))
       and not exists (select 1 from public.tagesbericht_tage g
                        where g.profil_id = p_profil and g.datum = t.d and g.archiviert_am is null and g.status = 'feiertag')
     order by t.d;
end;
$$;
revoke all on function public.tagesbericht_soll_tage(uuid, date, date) from public, anon, authenticated;
grant execute on function public.tagesbericht_soll_tage(uuid, date, date) to service_role;

-- ③ le Stand (corps de 20261124230000 + un filtre) ------------------------------
create or replace function public.tagesbericht_stand(p_von date, p_bis date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date;
begin
  perform public.tagesbericht_erinnerung_konto();
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 62 then
    raise exception 'Zeitraum ungültig (höchstens 62 Tage)' using errcode = '22023';
  end if;
  v_heute := public.tagesbericht_heute();
  return jsonb_build_object(
    'heute', v_heute, 'von', p_von, 'bis', p_bis,
    'personen', coalesce((
      select jsonb_agg(jsonb_build_object(
               'profil_id', w.id,
               'email', w.email,
               'offen', s.offen,
               'erfasst', s.erfasst,
               'soll', s.soll,
               'letzter_tag', (select max(g.datum) from public.tagesbericht_tage g
                                where g.profil_id = w.id and g.archiviert_am is null and g.datum <= v_heute
                                  and public.tagesbericht_tag_erfasst(g.id)),
               'letzte_erinnerung', (select max(r.gesendet_am) from public.tagesbericht_erinnerungen r
                                      where r.an_profil = w.id and r.archiviert_am is null),
               'heute_erinnert', exists (select 1 from public.tagesbericht_erinnerungen r
                                          where r.an_profil = w.id and r.archiviert_am is null and r.tag = v_heute))
             order by w.id)
        from (select p.id, p.email from public.profiles p
               where p.role = 'disposition' and coalesce(p.aktiv, true)
                 and public.tagesbericht_schreibt(p.id)   -- 20261127110000 : sans la Geschäftsführung
                 and exists (select 1 from public.tagesbericht_zuordnungen z
                               join public.tagesbericht_funktionen f on f.id = z.funktion_id
                              cross join lateral (select least(z.gueltig_bis, (f.archiviert_am at time zone 'Europe/Berlin')::date) as ende) e
                              where z.profil_id = p.id and z.archiviert_am is null
                                and z.gueltig_ab <= p_bis and (e.ende is null or e.ende >= greatest(p_von, z.gueltig_ab)))) w
        cross join lateral (
          select coalesce(jsonb_agg(t.datum order by t.datum) filter (where not t.erfasst), '[]'::jsonb) as offen,
                 count(*) filter (where t.erfasst)::int as erfasst,
                 count(*)::int as soll
            from public.tagesbericht_soll_tage(w.id, p_von, p_bis) t) s), '[]'::jsonb)
  );
end;
$$;
revoke all on function public.tagesbericht_stand(date, date) from public, anon;
grant execute on function public.tagesbericht_stand(date, date) to authenticated, service_role;

-- ④ le rappel (corps de 20261124230000 + un refus) -----------------------------
create or replace function public.tagesbericht_erinnern(p_profil uuid, p_tage date[])
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.tagesbericht_erinnerung_konto();
  v_heute date := public.tagesbericht_heute();
  v_tage date[];
  v_id uuid;
begin
  if p_profil is null or p_tage is null or cardinality(p_tage) = 0 or cardinality(p_tage) > 62
     or exists (select 1 from unnest(p_tage) u(d) where u.d is null) then
    raise exception 'Tage ungültig — 1 bis 62 Tage' using errcode = '22023';
  end if;
  v_tage := array(select distinct u.d from unnest(p_tage) u(d) order by u.d);
  if v_tage[cardinality(v_tage)] - v_tage[1] > 400 then
    raise exception 'Tage ungültig — 1 bis 62 Tage' using errcode = '22023';
  end if;
  if p_profil = ich then
    raise exception 'Keine Erinnerung an dich selbst' using errcode = '22023';
  end if;
  if not exists (select 1 from public.profiles p where p.id = p_profil and p.role = 'disposition' and coalesce(p.aktiv, true)) then
    raise exception 'Person unbekannt oder kein aktives Büro-Konto' using errcode = '22023';
  end if;
  -- 20261127110000 : la Geschäftsführung n'écrit pas de Tagesbericht — on ne la rappelle pas
  if not public.tagesbericht_schreibt(p_profil) then
    raise exception 'Die Geschäftsführung schreibt keinen Tagesbericht' using errcode = '22023';
  end if;
  if exists (select 1 from public.tagesbericht_erinnerungen r
              where r.an_profil = p_profil and r.tag = v_heute and r.archiviert_am is null) then
    raise exception 'Heute schon erinnert' using errcode = '22023';
  end if;
  if exists (select 1 from unnest(v_tage) u(d)
              where u.d not in (select t.datum from public.tagesbericht_soll_tage(p_profil, v_tage[1], v_tage[cardinality(v_tage)]) t
                                 where not t.erfasst)) then
    raise exception 'Diese Tage sind nicht offen — bitte neu laden' using errcode = '22023';
  end if;
  begin
    insert into public.tagesbericht_erinnerungen (an_profil, von_profil, tage, tag)
    values (p_profil, ich, v_tage, v_heute)
    returning id into v_id;
  exception when unique_violation then
    -- deux expéditeurs au même instant : le second l'apprend
    raise exception 'Heute schon erinnert' using errcode = '22023';
  end;
  return jsonb_build_object('id', v_id, 'text', public.tagesbericht_erinnerung_text(v_tage));
end;
$$;
revoke execute on function public.tagesbericht_erinnern(uuid, date[]) from public, anon;
grant execute on function public.tagesbericht_erinnern(uuid, date[]) to authenticated, service_role;

-- ⑤ l'équipe (corps de 20261126100000 + deux filtres) --------------------------
create or replace function public.tagesbericht_team(p_von date, p_bis date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if public.tagesbericht_konto() <> 'leitung' then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 400 then
    raise exception 'Zeitraum ungültig (höchstens 400 Tage)' using errcode = '22023';
  end if;
  return jsonb_build_object(
    'standard', (select e.wert from public.tagesbericht_einstellungen e where e.schluessel = 'standardzeit'),
    'personen', coalesce((
      select jsonb_agg(jsonb_build_object(
               'profil_id', w.profil_id,
               'email', (select p.email from public.profiles p where p.id = w.profil_id),
               'person', (select jsonb_build_object('std_von', to_char(x.std_von, 'HH24:MI'), 'std_bis', to_char(x.std_bis, 'HH24:MI'), 'farbe', x.farbe)
                            from public.tagesbericht_personen x where x.profil_id = w.profil_id),
               'funktionen', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', z.funktion_id, 'art', z.art,
                                 'gueltig_ab', z.gueltig_ab, 'gueltig_bis', z.gueltig_bis) order by z.funktion_id)
                                from public.tagesbericht_zuordnungen z
                               where z.profil_id = w.profil_id and z.archiviert_am is null
                                 and z.gueltig_ab <= p_bis and (z.gueltig_bis is null or z.gueltig_bis >= p_von)), '[]'::jsonb),
               'tage', coalesce((select jsonb_agg(jsonb_build_object(
                           'datum', g.datum, 'status', g.status,
                           'von', to_char(g.von, 'HH24:MI'), 'bis', to_char(g.bis, 'HH24:MI'), 'nachgetragen', g.nachgetragen,
                           'n_erledigt', (select count(*) from public.tagesbericht_eintraege e where e.tag_id = g.id and e.erledigt is not null),
                           -- Kompakt (20261126100000) : le Geplant du jour compte comme un Geplant (vide : le compte d'hier)
                           'n_geplant', (select count(*) from public.tagesbericht_eintraege e where e.tag_id = g.id and e.geplant is not null)
                                        + case when g.geplant is not null then 1 else 0 end,
                           'n_ziel', (select count(*) from public.tagesbericht_eintraege e where e.tag_id = g.id and e.zielbezug is not null))
                           order by g.datum)
                          from public.tagesbericht_tage g
                         where g.profil_id = w.profil_id and g.archiviert_am is null and g.datum between p_von and p_bis), '[]'::jsonb))
             order by w.profil_id)
        from (select z.profil_id from public.tagesbericht_zuordnungen z
               where z.archiviert_am is null and z.gueltig_ab <= p_bis and (z.gueltig_bis is null or z.gueltig_bis >= p_von)
                 and public.tagesbericht_schreibt(z.profil_id)   -- 20261127110000 : jamais la Geschäftsführung
              union
              select g.profil_id from public.tagesbericht_tage g
               where g.archiviert_am is null and g.datum between p_von and p_bis
                 and public.tagesbericht_schreibt(g.profil_id)   -- 20261127110000 : jamais la Geschäftsführung
             ) w), '[]'::jsonb)
  );
end;
$$;
revoke execute on function public.tagesbericht_team(date, date) from public, anon;
grant execute on function public.tagesbericht_team(date, date) to authenticated, service_role;

-- ⑥ ---------------------------------------------------------------------------
-- LA GARDE DU STAMM : aucune affectation ACTIVE neuve pour la Geschäftsführung. Un déclencheur sur la table (et non une
-- réécriture de tagesbericht_stamm_schreiben) : il tient pour toute voie d'écriture, et l'upsert de stamm_schreiben
-- (insert … on conflict) le traverse avant le conflit. Refusé : insérer une affectation non archivée, réactiver une
-- affectation archivée, la passer à une GF. Permis : archiver (archiviert_am posé) — c'est ainsi qu'on retire une GF.
create or replace function public.tagesbericht_zuordnung_ohne_gf()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.archiviert_am is null and not public.tagesbericht_schreibt(new.profil_id)
     and (tg_op = 'INSERT' or old.archiviert_am is not null or old.profil_id is distinct from new.profil_id) then
    raise exception 'Zuordnung: die Geschäftsführung schreibt keinen Tagesbericht' using errcode = '22023';
  end if;
  return new;
end;
$$;
revoke all on function public.tagesbericht_zuordnung_ohne_gf() from public, anon, authenticated;
create or replace trigger tagesbericht_zuordnung_ohne_gf
  before insert or update of archiviert_am, profil_id on public.tagesbericht_zuordnungen
  for each row execute function public.tagesbericht_zuordnung_ohne_gf();
