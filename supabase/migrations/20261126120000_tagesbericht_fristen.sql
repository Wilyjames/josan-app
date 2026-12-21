-- =============================================================================
-- 20261126120000 · TAGESBERICHT — ÉTAPE D, LOT D5 : FRISTEN (échéances récurrentes par tâche).
-- Concept TB.2 v7 §4 D (« Fristen par tâche, récurrentes, calculées (pas stockées), seule l'exécution l'est ;
-- responsable = porteur du jour ; week-end/férié RP → Werktag précédent »), axe T3 §2.4, §4, runbook D5 ;
-- ordre de la propriétaire du 26.11 (« D5 Fristen … Programme ça maintenant »).
-- EXIGE D1 (20261125200000, tagesbericht_traeger_am), le calendrier RP (20261124230000, tagesbericht_feiertage_rp),
-- l'Auskunft de 20261125380000 et la purge de 20261125430000 : la garde ⓪ refuse la pose sans elles.
-- Aucune migration existante n'est modifiée ; aucune fonction de D1 n'est redéfinie (elle est APPELÉE).
-- =============================================================================
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée ; AUCUN droit neuf ou retiré ; aucune
-- écriture dans event_log ni app_state ; AUCUN DELETE hors de la purge de conservation, exception nommée Q5) :
--  ⓪ gardes : tagesbericht_traeger_am(text, date), tagesbericht_feiertage_rp(int), l'Auskunft de 380000 (section
--    « zielgespraeche ») et la purge de 430000 (« tagesbericht_ablauf_verlauf ») doivent exister, sinon P0001.
--  ① deux tables, RLS ACTIVÉE, AUCUNE policy, tout REVOKÉ ; service_role : SELECT, INSERT, UPDATE seulement
--    (ni DELETE ni TRUNCATE : « archiver, jamais supprimer ») :
--    · tagesbericht_fristen        la RÈGLE d'échéance d'une tâche (tagesbericht_themen), une active par tâche :
--      regel jsonb dans une LISTE FERMÉE — { art:'monatlich', tag:1…31 } (29–31 : le dernier jour d'un mois plus
--      court), { art:'monatlich_letzter' } (le dernier Werktag du mois), { art:'woechentlich', wochentag:1…7 }
--      (ISO, 1 = lundi), { art:'quartalsweise', monat:1…3 (mois dans le trimestre), tag:1…31 },
--      { art:'jaehrlich', monat:1…12, tag } (29.02 : le 28.02 d'une année non bissextile ; 30.02, 31.04 refusés) ;
--      gueltig_ab, version, korrekturen { feld, vorher, am } (des données du référentiel, JAMAIS un uuid),
--      archiviert_am. AUCUNE donnée de personne.
--    · tagesbericht_frist_erledigt  l'EXÉCUTION d'une occurrence : (frist_id, faellig_am) unique parmi les lignes
--      vivantes, erledigt_am, erledigt_von (le profil qui l'a faite) ; « doch nicht erledigt » = archivée, jamais
--      supprimée hors purge.
--    Les OCCURRENCES ne sont jamais stockées : tagesbericht_frist_termine(regel, von, bis) les calcule (pure,
--    IMMUTABLE) — la date nominale, puis, si elle tombe un samedi, un dimanche ou un férié de Rhénanie-Palatinat
--    (tagesbericht_feiertage_rp de 20261124230000, Pâques de Meeus, la MÊME fonction que la règle de D1 : une
--    règle, une fois), le Werktag précédent. Jumelle pure côté client : src/modules/tagesbericht/fristen.js
--    (banc : mêmes dates 2026–2030).
--  ② l'interrupteur PROPRE read_from["tagesbericht:fristen"] = "an", EN PLUS de tagesbericht:modul ; l'une absente
--    (ou autre valeur) = AUS : toutes les RPC de ce fichier refusent (42501), rien n'est lu ni écrit ; aucune
--    lecture existante ne change (tagesbericht_lesen, _stamm_lesen, _stamm_schreiben NE SONT PAS touchées).
--  ③ QUI : tagesbericht_konto() (module, anon, compte inactif, Mitarbeiter → 42501), puis la clé ②.
--    · le RESPONSABLE d'une occurrence = le porteur effectif de la fonction de la tâche LE JOUR D'ÉCHÉANCE
--      (tagesbericht_traeger_am de D1 : titulaire présent, sinon le remplaçant de plus petit rang présent, fonction
--      partagée comprise) : il la voit et la coche ; un remplaçant seulement pour les jours où il porte la
--      fonction ; un titulaire absent ce jour-là ne la voit pas ;
--    · la leitung (sonder.vollzugriff : GF et Administrator) pose les règles et lit la semaine PAR FONCTION,
--      JAMAIS par personne (ni profil, ni nom, ni qui a coché).
--  ④ RPC (EXECUTE authenticated, service_role ; jamais anon ni public) :
--    · tagesbericht_fristen_lesen()                         soi : ses occurrences de [heute − 28 ; heute + 7]
--    · tagesbericht_frist_erledigen(frist, faellig, zurueck) le porteur du jour d'échéance ; zurueck = archiver
--    · tagesbericht_frist_regeln()                          leitung : les règles actives (Stamm)
--    · tagesbericht_frist_schreiben(p_frist, p_version)     leitung : poser, changer, archiver une règle
--    · tagesbericht_fristen_woche(p_von)                    leitung : 7 jours, par fonction : erledigt / offen /
--                                                           ueberfaellig (+ ungedeckt), sans personne
--    internes (service_role seul) : tagesbericht_fristen_an(), tagesbericht_fristen_konto(),
--    tagesbericht_frist_zahl(jsonb, int, int), tagesbericht_frist_regel(jsonb), tagesbericht_frist_werktag(date),
--    tagesbericht_frist_termine(jsonb, date, date), tagesbericht_frist_faelle(date, date), tagesbericht_frist_json(uuid).
--    Version dépassée : PT409 (JAMAIS le code de sérialisation : PostgREST 14 le rejoue sans fin, cf. 20261021225500,
--    FIX6 20261125120000).
--  ⑤ AUSKUNFT (Art. 15) : tagesbericht_auskunft(int) redéfinie — le corps POSÉ PAR 20261125380000 MOT POUR MOT, avec
--    UNE insertion dans le sommaire : `frist_erledigungen` (ses exécutions : frist_id, thema_id, titel, faellig_am,
--    erledigt_am, archiviert) — SEULEMENT s'il y en a une : sinon, le JSON de 380000 au bit près. Indépendant de la
--    clé (Art. 15 : ce qui est stocké est rendu, comme D4, F2 et E4).
--  ⑥ PURGE (Q5, « fin d'année + 3 ans ») : tagesbericht_aufbewahrung_purgen(date, boolean) redéfinie — le corps POSÉ
--    PAR 20261125430000 MOT POUR MOT (aucune ligne ne sort, l'ordre est gardé), plus la table
--    tagesbericht_frist_erledigt dans la LISTE FERMÉE : une exécution est échue quand son jour d'échéance
--    (faellig_am) est avant grenze ; LOCK, AVANT, dû, DELETE, APRÈS comme les autres tables ; la RÈGLE
--    (tagesbericht_fristen, sans donnée de personne) reste. Commentaire de la fonction : + D5.
--
-- PAIE : aucun lien (P2, P6 = NON). Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit (module RH), de
-- Zeitbefund ou du Stundenzettel n'est lue ni écrite. Les fériés : la fonction pure du module (20261124230000).
--
-- ROLLBACK : la clé read_from["tagesbericht:fristen"] = "aus" (UPDATE ||, jamais un retrait) éteint tout (42501).
-- Complet (jamais joué d'office) : supabase/rollback/20261126120000_tagesbericht_fristen_inverse.sql (les fonctions
-- neuves tombent ; tagesbericht_auskunft reprend le corps de 380000 et tagesbericht_aufbewahrung_purgen celui de
-- 430000, À L'OCTET ; les tables RESTENT avec leurs lignes et se relisent au re-aller).
-- Fiche : docs/schalter/tagesbericht-fristen.md
-- Bancs : src/modules/tagesbericht/__tests__/fristen-pglite.test.js, fristen.test.js, fristen-ansicht.test.jsx
-- =============================================================================

-- ⓪ ---------------------------------------------------------------------------
do $garde$
begin
  if to_regprocedure('public.tagesbericht_traeger_am(text,date)') is null then
    raise exception 'D1 (20261125200000_tagesbericht_vertretung) doit être posée avant 20261126120000 : tagesbericht_traeger_am(text, date) manque'
      using errcode = 'P0001';
  end if;
  if to_regprocedure('public.tagesbericht_feiertage_rp(integer)') is null then
    raise exception '20261124230000_tagesbericht_erinnerung doit être posée avant 20261126120000 : tagesbericht_feiertage_rp(int) manque'
      using errcode = 'P0001';
  end if;
  if to_regprocedure('public.tagesbericht_auskunft(integer)') is null
     or position('''zielgespraeche''' in (select p.prosrc from pg_catalog.pg_proc p
                                           where p.oid = to_regprocedure('public.tagesbericht_auskunft(integer)'))) = 0 then
    raise exception '20261125380000_tagesbericht_auskunft_zielgespraech doit être posée avant 20261126120000 : l''Auskunft de 380000 manque'
      using errcode = 'P0001';
  end if;
  if to_regprocedure('public.tagesbericht_aufbewahrung_purgen(date,boolean)') is null
     or position('tagesbericht_ablauf_verlauf' in (select p.prosrc from pg_catalog.pg_proc p
                   where p.oid = to_regprocedure('public.tagesbericht_aufbewahrung_purgen(date,boolean)'))) = 0 then
    raise exception '20261125430000_tagesbericht_purge_ablauf_verlauf doit être posée avant 20261126120000 : la purge de 430000 manque'
      using errcode = 'P0001';
  end if;
end
$garde$;

-- ① ---------------------------------------------------------------------------
create table if not exists public.tagesbericht_fristen (
  id            uuid primary key default gen_random_uuid(),
  thema_id      uuid not null references public.tagesbericht_themen (id),
  regel         jsonb not null check (jsonb_typeof(regel) = 'object' and regel ? 'art'),
  gueltig_ab    date not null,
  version       int  not null default 1 check (version >= 1),
  erstellt_am   timestamptz not null default now(),
  geaendert_am  timestamptz not null default now(),
  korrekturen   jsonb not null default '[]'::jsonb check (jsonb_typeof(korrekturen) = 'array'),
  archiviert_am timestamptz
);
create unique index if not exists tagesbericht_fristen_aktiv_uidx
  on public.tagesbericht_fristen (thema_id) where archiviert_am is null;
comment on table public.tagesbericht_fristen is
  'Tagesbericht D5 : Frist-Regel einer Aufgabe (geschlossene Liste, wiederkehrend). Termine werden berechnet, nie gespeichert. Keine Personendaten. Nur über RPC. Nie löschen, archivieren.';

alter table public.tagesbericht_fristen enable row level security;
revoke all on public.tagesbericht_fristen from public, anon, authenticated;
revoke all on public.tagesbericht_fristen from service_role;
grant select, insert, update on public.tagesbericht_fristen to service_role;

create table if not exists public.tagesbericht_frist_erledigt (
  id            uuid primary key default gen_random_uuid(),
  frist_id      uuid not null references public.tagesbericht_fristen (id),
  faellig_am    date not null,
  erledigt_am   timestamptz not null default now(),
  erledigt_von  uuid not null references public.profiles (id),
  archiviert_am timestamptz
);
create unique index if not exists tagesbericht_frist_erledigt_aktiv_uidx
  on public.tagesbericht_frist_erledigt (frist_id, faellig_am) where archiviert_am is null;
create index if not exists tagesbericht_frist_erledigt_von_idx on public.tagesbericht_frist_erledigt (erledigt_von);
comment on table public.tagesbericht_frist_erledigt is
  'Tagesbericht D5 : Erledigung eines Frist-Termins (wer, wann). Nur über RPC. Nie löschen (außer Aufbewahrung, Ende des Jahres + 3), archivieren.';

alter table public.tagesbericht_frist_erledigt enable row level security;
revoke all on public.tagesbericht_frist_erledigt from public, anon, authenticated;
revoke all on public.tagesbericht_frist_erledigt from service_role;
grant select, insert, update on public.tagesbericht_frist_erledigt to service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('tagesbericht_fristen', 'betrieb', 'Tagesbericht D5 : Frist-Regel je Aufgabe (wiederkehrend), ohne Personendaten.', null, 0),
  ('tagesbericht_frist_erledigt', 'betrieb', 'Tagesbericht D5 : Erledigung eines Frist-Termins (wer, wann).', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ② ---------------------------------------------------------------------------
create or replace function public.tagesbericht_fristen_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'tagesbericht:fristen' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.tagesbericht_fristen_an() is
  'Tagesbericht D5 : read_from["tagesbericht:fristen"] = "an" (zusätzlich zu tagesbericht:modul). Absent = AUS.';
revoke all on function public.tagesbericht_fristen_an() from public, anon, authenticated;
grant execute on function public.tagesbericht_fristen_an() to service_role;

-- ③ 'leitung' | 'buero' : la porte du module d'abord (module, anon, inactif, Mitarbeiter → 42501), puis la clé ②.
create or replace function public.tagesbericht_fristen_konto()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k text := public.tagesbericht_konto();
begin
  if not public.tagesbericht_fristen_an() then
    raise exception 'Fristen sind ausgeschaltet' using errcode = '42501';
  end if;
  return k;
end;
$$;
revoke all on function public.tagesbericht_fristen_konto() from public, anon, authenticated;
grant execute on function public.tagesbericht_fristen_konto() to service_role;

-- ① LA RÈGLE (pure) ------------------------------------------------------------
-- Un entier de la règle : un nombre JSON entier entre lo et hi, sinon null.
create or replace function public.tagesbericht_frist_zahl(p jsonb, p_lo int, p_hi int)
returns int
language plpgsql
immutable
set search_path = ''
as $$
declare
  n int;
begin
  if p is null or jsonb_typeof(p) <> 'number' or (p #>> '{}') !~ '^[0-9]{1,3}$' then return null; end if;
  n := (p #>> '{}')::int;
  return case when n between p_lo and p_hi then n end;
end;
$$;
revoke all on function public.tagesbericht_frist_zahl(jsonb, int, int) from public, anon, authenticated;
grant execute on function public.tagesbericht_frist_zahl(jsonb, int, int) to service_role;

-- La règle dans sa forme canonique (seulement les champs de son art), ou null si elle sort de la liste fermée.
create or replace function public.tagesbericht_frist_regel(p jsonb)
returns jsonb
language plpgsql
immutable
set search_path = ''
as $$
declare
  a text;
  t int;
  m int;
begin
  if p is null or jsonb_typeof(p) <> 'object' or jsonb_typeof(p -> 'art') is distinct from 'string' then return null; end if;
  a := p ->> 'art';
  if a = 'monatlich_letzter' then
    return jsonb_build_object('art', a);
  elsif a = 'monatlich' then
    t := public.tagesbericht_frist_zahl(p -> 'tag', 1, 31);
    return case when t is not null then jsonb_build_object('art', a, 'tag', t) end;
  elsif a = 'woechentlich' then
    t := public.tagesbericht_frist_zahl(p -> 'wochentag', 1, 7);
    return case when t is not null then jsonb_build_object('art', a, 'wochentag', t) end;
  elsif a = 'quartalsweise' then
    m := public.tagesbericht_frist_zahl(p -> 'monat', 1, 3);
    t := public.tagesbericht_frist_zahl(p -> 'tag', 1, 31);
    return case when m is not null and t is not null then jsonb_build_object('art', a, 'monat', m, 'tag', t) end;
  elsif a = 'jaehrlich' then
    m := public.tagesbericht_frist_zahl(p -> 'monat', 1, 12);
    t := public.tagesbericht_frist_zahl(p -> 'tag', 1, 31);
    -- le jour doit exister dans ce mois une année bissextile (29.02 oui ; 30.02, 31.04 non)
    if m is null or t is null or t > extract(day from ((make_date(2028, m, 1) + interval '1 month')::date - 1))::int then
      return null;
    end if;
    return jsonb_build_object('art', a, 'monat', m, 'tag', t);
  end if;
  return null;
end;
$$;
revoke all on function public.tagesbericht_frist_regel(jsonb) from public, anon, authenticated;
grant execute on function public.tagesbericht_frist_regel(jsonb) to service_role;

-- Le Werktag de RP au plus tard ce jour : samedi, dimanche, férié RP → le jour ouvré précédent.
create or replace function public.tagesbericht_frist_werktag(p date)
returns date
language plpgsql
immutable
set search_path = ''
as $$
declare
  d date := p;
  i int := 0;
begin
  if d is null then return null; end if;
  while (extract(isodow from d) >= 6
         or d = any (coalesce(public.tagesbericht_feiertage_rp(extract(year from d)::int), '{}'::date[]))) and i < 14 loop
    d := d - 1;
    i := i + 1;
  end loop;
  return d;
end;
$$;
revoke all on function public.tagesbericht_frist_werktag(date) from public, anon, authenticated;
grant execute on function public.tagesbericht_frist_werktag(date) to service_role;

-- Les jours d'échéance d'une règle dans [p_von ; p_bis] (au plus 800 jours), triés, sans doublon : la date nominale
-- (jour 29–31 d'un mois plus court → son dernier jour ; 29.02 d'une année non bissextile → 28.02), ramenée au Werktag
-- précédent. Une date nominale après p_bis + 14 ne peut pas revenir dans la période (le recul est de quelques jours).
create or replace function public.tagesbericht_frist_termine(p_regel jsonb, p_von date, p_bis date)
returns date[]
language plpgsql
immutable
set search_path = ''
as $$
declare
  r jsonb := public.tagesbericht_frist_regel(p_regel);
  a text;
  t int;
  mo int;
  m date;
  d date;
  ende date;
  aus date[] := '{}'::date[];
begin
  if r is null or p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 800 then
    return '{}'::date[];
  end if;
  a := r ->> 'art';
  ende := p_bis + 14;
  if a = 'woechentlich' then
    d := p_von + (((r ->> 'wochentag')::int - extract(isodow from p_von)::int + 7) % 7);
    while d <= ende loop
      aus := aus || public.tagesbericht_frist_werktag(d);
      d := d + 7;
    end loop;
  else
    m := make_date(extract(year from p_von)::int, extract(month from p_von)::int, 1);
    while m <= ende loop
      mo := extract(month from m)::int;
      if a in ('monatlich', 'monatlich_letzter')
         or (a = 'quartalsweise' and (mo - 1) % 3 + 1 = (r ->> 'monat')::int)
         or (a = 'jaehrlich' and mo = (r ->> 'monat')::int) then
        t := case when a = 'monatlich_letzter' then 31 else (r ->> 'tag')::int end;
        d := m + (least(t, extract(day from ((m + interval '1 month')::date - 1))::int) - 1);
        aus := aus || public.tagesbericht_frist_werktag(d);
      end if;
      m := (m + interval '1 month')::date;
    end loop;
  end if;
  return coalesce((select array_agg(distinct u.x order by u.x) from unnest(aus) u(x) where u.x between p_von and p_bis),
                  '{}'::date[]);
end;
$$;
comment on function public.tagesbericht_frist_termine(jsonb, date, date) is
  'Tagesbericht D5 : Fälligkeitstage einer Frist-Regel in [von; bis] (≤ 800 Tage) — Samstag, Sonntag, Feiertag RP → vorheriger Werktag. Rein. Zwilling: src/modules/tagesbericht/fristen.js.';
revoke all on function public.tagesbericht_frist_termine(jsonb, date, date) from public, anon, authenticated;
grant execute on function public.tagesbericht_frist_termine(jsonb, date, date) to service_role;

-- Les occurrences de toutes les règles actives dans [p_von ; p_bis] : tâche et fonction non archivées, la tâche en
-- vigueur ce jour-là, le jour ≥ gueltig_ab de la règle. Interne ; ne lit aucune clé, ne nomme personne.
create or replace function public.tagesbericht_frist_faelle(p_von date, p_bis date)
returns table (frist_id uuid, thema_id uuid, funktion_id text, faellig_am date)
language sql
stable
security definer
set search_path = ''
as $$
  select f.id, t.id, t.funktion_id, d.x
    from public.tagesbericht_fristen f
    join public.tagesbericht_themen t on t.id = f.thema_id and t.archiviert_am is null
    join public.tagesbericht_funktionen fn on fn.id = t.funktion_id and fn.archiviert_am is null
    cross join lateral unnest(public.tagesbericht_frist_termine(f.regel, greatest(p_von, f.gueltig_ab, t.gueltig_ab),
                                                                least(p_bis, coalesce(t.gueltig_bis, p_bis)))) d(x)
   where f.archiviert_am is null and p_von is not null and p_bis is not null;
$$;
revoke all on function public.tagesbericht_frist_faelle(date, date) from public, anon, authenticated;
grant execute on function public.tagesbericht_frist_faelle(date, date) to service_role;

-- Une règle telle que la lit la leitung (aucune donnée de personne).
create or replace function public.tagesbericht_frist_json(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('id', f.id, 'thema_id', f.thema_id, 'regel', f.regel, 'gueltig_ab', f.gueltig_ab,
           'version', f.version, 'archiviert', f.archiviert_am is not null, 'geaendert_am', f.geaendert_am)
    from public.tagesbericht_fristen f where f.id = p_id;
$$;
revoke all on function public.tagesbericht_frist_json(uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_frist_json(uuid) to service_role;

-- ④ ---------------------------------------------------------------------------
-- SOI : les occurrences de [heute − 28 ; heute + 7] dont il/elle PORTE la fonction le jour d'échéance
-- (tagesbericht_traeger_am de D1) — les ouvertes (en retard comprises) et celles déjà faites à partir d'aujourd'hui.
-- Jamais qui a coché ; jamais une occurrence d'un jour où une autre personne porte la fonction.
create or replace function public.tagesbericht_fristen_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  k text := public.tagesbericht_fristen_konto();
  v_heute date := public.tagesbericht_heute();
  v_von date := v_heute - 28;
  v_bis date := v_heute + 7;
begin
  return jsonb_build_object('heute', v_heute, 'von', v_von, 'bis', v_bis,
    'fristen', coalesce((select jsonb_agg(jsonb_build_object('frist_id', x.frist_id, 'thema_id', x.thema_id,
                  'titel', t.titel, 'funktion_id', x.funktion_id, 'funktion', fn.name, 'faellig_am', x.faellig_am,
                  'erledigt', e.id is not null, 'erledigt_am', e.erledigt_am,
                  'ueberfaellig', e.id is null and x.faellig_am < v_heute)
                  order by x.faellig_am, fn.position, fn.id, t.position, x.frist_id)
                 from public.tagesbericht_frist_faelle(v_von, v_bis) x
                 join public.tagesbericht_themen t on t.id = x.thema_id
                 join public.tagesbericht_funktionen fn on fn.id = x.funktion_id
                 left join public.tagesbericht_frist_erledigt e
                   on e.frist_id = x.frist_id and e.faellig_am = x.faellig_am and e.archiviert_am is null
                where (e.id is null or x.faellig_am >= v_heute)
                  and public.tagesbericht_traeger_am(x.funktion_id, x.faellig_am) ->> 'traeger' = ich::text), '[]'::jsonb));
end;
$$;
revoke execute on function public.tagesbericht_fristen_lesen() from public, anon;
grant execute on function public.tagesbericht_fristen_lesen() to authenticated, service_role;

-- Cocher (« Erledigt ») ou décocher (p_zurueck : la ligne est ARCHIVÉE, jamais supprimée) une occurrence.
-- Ordre : clé/compte (42501) → forme (22023) → règle inconnue ou archivée (22023) → jour hors de
-- [heute − 28 ; heute + 7] (22023) → pas un jour d'échéance de la règle (22023) → pas le porteur de la fonction ce
-- jour-là (42501) → rejeu : l'état tel quel. Décocher la coche d'une autre personne : 42501.
create or replace function public.tagesbericht_frist_erledigen(p_frist_id uuid, p_faellig_am date, p_zurueck boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  k text := public.tagesbericht_fristen_konto();
  v_heute date := public.tagesbericht_heute();
  f public.tagesbericht_fristen;
  v_funktion text;
  e public.tagesbericht_frist_erledigt;
begin
  if p_frist_id is null or p_faellig_am is null then
    raise exception 'Eingabe ungültig — keine Frist' using errcode = '22023';
  end if;
  select * into f from public.tagesbericht_fristen x where x.id = p_frist_id;
  if f.id is null or f.archiviert_am is not null then
    raise exception 'Frist unbekannt oder archiviert' using errcode = '22023';
  end if;
  if p_faellig_am < v_heute - 28 or p_faellig_am > v_heute + 7 then
    raise exception 'Fälligkeit außerhalb von heute − 28 bis heute + 7' using errcode = '22023';
  end if;
  select x.funktion_id into v_funktion from public.tagesbericht_frist_faelle(p_faellig_am, p_faellig_am) x
   where x.frist_id = f.id;
  if v_funktion is null then
    raise exception 'Kein Fälligkeitstag dieser Frist' using errcode = '22023';
  end if;
  if (public.tagesbericht_traeger_am(v_funktion, p_faellig_am) ->> 'traeger') is distinct from ich::text then
    raise exception 'Keine Berechtigung — die Frist gehört, wer die Funktion an diesem Tag trägt' using errcode = '42501';
  end if;
  select * into e from public.tagesbericht_frist_erledigt x
   where x.frist_id = f.id and x.faellig_am = p_faellig_am and x.archiviert_am is null for update;
  if not coalesce(p_zurueck, false) then
    if e.id is null then
      insert into public.tagesbericht_frist_erledigt (frist_id, faellig_am, erledigt_von)
      values (f.id, p_faellig_am, ich)
      on conflict (frist_id, faellig_am) where archiviert_am is null do nothing;
      select * into e from public.tagesbericht_frist_erledigt x
       where x.frist_id = f.id and x.faellig_am = p_faellig_am and x.archiviert_am is null;
    end if;
    return jsonb_build_object('frist_id', f.id, 'faellig_am', p_faellig_am, 'erledigt', true, 'erledigt_am', e.erledigt_am);
  end if;
  if e.id is not null then
    if e.erledigt_von is distinct from ich then
      raise exception 'Keine Berechtigung — nur wer erledigt hat, nimmt zurück' using errcode = '42501';
    end if;
    update public.tagesbericht_frist_erledigt set archiviert_am = now() where id = e.id;
  end if;
  return jsonb_build_object('frist_id', f.id, 'faellig_am', p_faellig_am, 'erledigt', false, 'erledigt_am', null);
end;
$$;
revoke execute on function public.tagesbericht_frist_erledigen(uuid, date, boolean) from public, anon;
grant execute on function public.tagesbericht_frist_erledigen(uuid, date, boolean) to authenticated, service_role;

-- LEITUNG : les règles actives (le Stamm). Un compte bureau : 42501.
create or replace function public.tagesbericht_frist_regeln()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k text := public.tagesbericht_fristen_konto();
begin
  if k <> 'leitung' then
    raise exception 'Keine Berechtigung — Fristen legt die Leitung fest' using errcode = '42501';
  end if;
  return coalesce((select jsonb_agg(public.tagesbericht_frist_json(f.id) order by f.thema_id, f.id)
                     from public.tagesbericht_fristen f where f.archiviert_am is null), '[]'::jsonb);
end;
$$;
revoke execute on function public.tagesbericht_frist_regeln() from public, anon;
grant execute on function public.tagesbericht_frist_regeln() to authenticated, service_role;

-- LEITUNG : poser, changer ou archiver la règle d'une tâche. p_frist =
--   { thema_id, regel, gueltig_ab? }   poser (aucune règle active : p_version ignorée) ou changer la règle active
--                                      de la tâche (p_version = la version lue) ;
--   { id, regel?, gueltig_ab? }        changer une règle connue ;
--   { id, archiviert:true }            archiver (p_version = la version lue ; rejeu d'un archivage = tel quel).
-- Ordre : clé/compte (42501) → leitung (42501) → forme (22023) → règle archivée (22023) → tâche (22023) → règle
-- hors liste (22023) → gueltig_ab (22023) → rejeu identique (rendu tel quel) → version (PT409, jamais le code de sérialisation).
-- korrekturen : { feld, vorher, am } (la règle ou le jour d'avant : du référentiel) et { art:'archiviert', am }.
create or replace function public.tagesbericht_frist_schreiben(p_frist jsonb, p_version int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  k text := public.tagesbericht_fristen_konto();
  v_heute date := public.tagesbericht_heute();
  v_id uuid;
  v_thema uuid;
  v_ab date;
  v_arch boolean;
  v_regel jsonb;
  v_neu uuid;
  v_spur jsonb := '[]'::jsonb;
  alt public.tagesbericht_fristen;
  t public.tagesbericht_themen;
begin
  if k <> 'leitung' then
    raise exception 'Keine Berechtigung — Fristen legt die Leitung fest' using errcode = '42501';
  end if;
  if p_frist is null or jsonb_typeof(p_frist) <> 'object' then
    raise exception 'Eingabe ungültig — keine Frist' using errcode = '22023';
  end if;
  begin
    v_id := nullif(p_frist ->> 'id', '')::uuid;
    v_thema := nullif(p_frist ->> 'thema_id', '')::uuid;
    v_ab := nullif(p_frist ->> 'gueltig_ab', '')::date;
    v_arch := coalesce((p_frist ->> 'archiviert')::boolean, false);
  exception when invalid_text_representation or invalid_datetime_format or datetime_field_overflow then
    raise exception 'Eingabe ungültig — keine Frist' using errcode = '22023';
  end;
  if v_id is not null then
    select * into alt from public.tagesbericht_fristen x where x.id = v_id;
    if alt.id is null then
      raise exception 'Frist unbekannt' using errcode = '22023';
    end if;
    if v_thema is not null and v_thema <> alt.thema_id then
      raise exception 'Eine Frist wechselt nie die Aufgabe' using errcode = '22023';
    end if;
  elsif v_thema is not null then
    select * into alt from public.tagesbericht_fristen x where x.thema_id = v_thema and x.archiviert_am is null;
  else
    raise exception 'Aufgabe fehlt' using errcode = '22023';
  end if;
  v_thema := coalesce(alt.thema_id, v_thema);
  if alt.id is not null and alt.archiviert_am is not null then
    if v_arch then return public.tagesbericht_frist_json(alt.id); end if;
    raise exception 'Frist ist archiviert' using errcode = '22023';
  end if;
  if v_arch then
    if alt.id is null then
      raise exception 'Frist unbekannt' using errcode = '22023';
    end if;
    if p_version is distinct from alt.version then
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
    end if;
    update public.tagesbericht_fristen
       set archiviert_am = now(), version = version + 1, geaendert_am = now(),
           korrekturen = korrekturen || jsonb_build_array(jsonb_build_object('art', 'archiviert', 'am', now()))
     where id = alt.id;
    return public.tagesbericht_frist_json(alt.id);
  end if;
  select * into t from public.tagesbericht_themen x where x.id = v_thema;
  if t.id is null or t.archiviert_am is not null or (t.gueltig_bis is not null and t.gueltig_bis < v_heute)
     or not exists (select 1 from public.tagesbericht_funktionen fn where fn.id = t.funktion_id and fn.archiviert_am is null) then
    raise exception 'Aufgabe unbekannt oder nicht mehr aktuell' using errcode = '22023';
  end if;
  if p_frist ? 'regel' or alt.id is null then
    v_regel := public.tagesbericht_frist_regel(p_frist -> 'regel');
    if v_regel is null then
      raise exception 'Regel ungültig — monatlich (Tag 1–31), letzter Werktag, wöchentlich (Wochentag), quartalsweise oder jährlich (TT.MM.)'
        using errcode = '22023';
    end if;
  else
    v_regel := alt.regel;
  end if;
  v_ab := coalesce(v_ab, alt.gueltig_ab, v_heute);
  if v_ab < date '2026-01-01' or v_ab > v_heute + 366 then
    raise exception 'gültig ab: zwischen 01.01.2026 und heute + 366 Tagen' using errcode = '22023';
  end if;
  if alt.id is null then
    insert into public.tagesbericht_fristen (thema_id, regel, gueltig_ab) values (v_thema, v_regel, v_ab)
    returning id into v_neu;
    return public.tagesbericht_frist_json(v_neu);
  end if;
  if alt.regel = v_regel and alt.gueltig_ab = v_ab then
    return public.tagesbericht_frist_json(alt.id);   -- rejeu identique
  end if;
  if p_version is distinct from alt.version then
    raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
  end if;
  if alt.regel <> v_regel then
    v_spur := v_spur || jsonb_build_array(jsonb_build_object('feld', 'regel', 'vorher', alt.regel, 'am', now()));
  end if;
  if alt.gueltig_ab <> v_ab then
    v_spur := v_spur || jsonb_build_array(jsonb_build_object('feld', 'gueltig_ab', 'vorher', alt.gueltig_ab, 'am', now()));
  end if;
  update public.tagesbericht_fristen
     set regel = v_regel, gueltig_ab = v_ab, version = version + 1, geaendert_am = now(),
         korrekturen = korrekturen || v_spur
   where id = alt.id;
  return public.tagesbericht_frist_json(alt.id);
end;
$$;
revoke execute on function public.tagesbericht_frist_schreiben(jsonb, int) from public, anon;
grant execute on function public.tagesbericht_frist_schreiben(jsonb, int) to authenticated, service_role;

-- LEITUNG : les occurrences de 7 jours à partir de p_von, PAR FONCTION, JAMAIS par personne : erledigt (une
-- exécution vivante), ueberfaellig (avant aujourd'hui, pas faite), offen ; ungedeckt quand personne ne porte la
-- fonction ce jour-là. Ni profil, ni nom, ni qui a coché. p_von dans [heute − 366 ; heute + 366].
create or replace function public.tagesbericht_fristen_woche(p_von date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k text := public.tagesbericht_fristen_konto();
  v_heute date := public.tagesbericht_heute();
  v_bis date;
begin
  if k <> 'leitung' then
    raise exception 'Keine Berechtigung — die Fristen-Übersicht gehört der Leitung' using errcode = '42501';
  end if;
  if p_von is null or p_von < v_heute - 366 or p_von > v_heute + 366 then
    raise exception 'Woche ungültig' using errcode = '22023';
  end if;
  v_bis := p_von + 6;
  return jsonb_build_object('von', p_von, 'bis', v_bis, 'heute', v_heute,
    'funktionen', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', g.funktion_id, 'funktion', g.name,
                     'termine', g.termine) order by g.position, g.funktion_id)
                    from (select x.funktion_id, fn.name, fn.position,
                                 jsonb_agg(jsonb_build_object('frist_id', x.frist_id, 'thema_id', x.thema_id,
                                   'titel', t.titel, 'faellig_am', x.faellig_am,
                                   'zustand', case when e.id is not null then 'erledigt'
                                                   when x.faellig_am < v_heute then 'ueberfaellig' else 'offen' end,
                                   'ungedeckt', public.tagesbericht_traeger_am(x.funktion_id, x.faellig_am) ->> 'art' = 'ungedeckt')
                                   order by x.faellig_am, t.position, x.frist_id) termine
                            from public.tagesbericht_frist_faelle(p_von, v_bis) x
                            join public.tagesbericht_themen t on t.id = x.thema_id
                            join public.tagesbericht_funktionen fn on fn.id = x.funktion_id
                            left join public.tagesbericht_frist_erledigt e
                              on e.frist_id = x.frist_id and e.faellig_am = x.faellig_am and e.archiviert_am is null
                           group by x.funktion_id, fn.name, fn.position) g), '[]'::jsonb));
end;
$$;
revoke execute on function public.tagesbericht_fristen_woche(date) from public, anon;
grant execute on function public.tagesbericht_fristen_woche(date) to authenticated, service_role;

-- ⑤ ---------------------------------------------------------------------------
-- tagesbericht_auskunft : corps POSÉ PAR 20261125380000 MOT POUR MOT, + la seule section D5 du sommaire.
create or replace function public.tagesbericht_auskunft(p_jahr int default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  v_aus jsonb;
  v_marke constant text := '— geschwärzt —';
begin
  perform public.tagesbericht_datenschutz_konto();
  if p_jahr is not null and (p_jahr < 2000 or p_jahr > extract(year from public.tagesbericht_heute())::int) then
    raise exception 'Jahr ungültig' using errcode = '22023';
  end if;
  if p_jahr is null then
    v_aus := jsonb_build_object(
      -- geaendert_von = l'uuid du compte de la leitung qui a posé l'heure standard : jamais rendu
      'person', (select to_jsonb(x) - 'geaendert_von' from public.tagesbericht_personen x where x.profil_id = ich),
      'zuordnungen', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', z.funktion_id, 'funktion', f.name,
                         'art', z.art, 'gueltig_ab', z.gueltig_ab, 'gueltig_bis', z.gueltig_bis,
                         'archiviert', z.archiviert_am is not null) order by z.gueltig_ab, z.funktion_id)
                        from public.tagesbericht_zuordnungen z
                        join public.tagesbericht_funktionen f on f.id = z.funktion_id
                       where z.profil_id = ich), '[]'::jsonb),
      'jahre', coalesce((select jsonb_agg(jsonb_build_object('jahr', s.j, 'tage', s.n) order by s.j)
                           from (select extract(year from g.datum)::int j, count(*)::int n
                                   from public.tagesbericht_tage g where g.profil_id = ich group by 1) s), '[]'::jsonb),
      -- jamais von_profil (qui a rappelé) : seulement quand, pour quels jours, par quel canal
      'erinnerungen', coalesce((select jsonb_agg(jsonb_build_object('tag', e.tag, 'tage', e.tage,
                           'gesendet_am', e.gesendet_am, 'kanal', e.kanal, 'archiviert', e.archiviert_am is not null)
                           order by e.gesendet_am)
                          from public.tagesbericht_erinnerungen e where e.an_profil = ich), '[]'::jsonb));

    -- B · Dialog (tagesbericht:dialog) ------------------------------------------------------------------------
    if public.tagesbericht_dialog_an() then
      v_aus := v_aus || jsonb_build_object('dialog', jsonb_build_object(
        -- ce qui est dans SON rapport, et ce qu'elle a écrit ailleurs (la GF) ; l'auteur : un rôle, jamais un uuid
        'nachrichten', coalesce((select jsonb_agg(jsonb_build_object(
                           'id', r.id, 'datum', r.datum, 'thema_id', r.thema_id,
                           'titel', (select t.titel from public.tagesbericht_themen t where t.id = r.thema_id),
                           'art', r.art, 'eigener_bericht', r.profil_id = ich,
                           'von_rolle', case when r.von = ich then 'selbst' else 'leitung' end,
                           'text', case when r.zurueckgezogen_am is null
                                         and not (r.korrekturen @> '[{"art":"geschwaerzt"}]'::jsonb) then r.text end,
                           'zitat_feld', r.zitat_feld, 'erstellt_am', r.erstellt_am, 'korrekturen', r.korrekturen,
                           'zurueckgezogen', r.zurueckgezogen_am is not null,
                           'geschwaerzt', r.korrekturen @> '[{"art":"geschwaerzt"}]'::jsonb,
                           'version', public.tagesbericht_stufen_version('rueckmeldung', r.id),
                           'schwaerzbar', r.von = ich and r.zurueckgezogen_am is null
                                          and not (r.korrekturen @> '[{"art":"geschwaerzt"}]'::jsonb))
                           order by r.datum, r.erstellt_am, r.id)
                          from public.tagesbericht_rueckmeldungen r
                         where r.profil_id = ich or r.von = ich), '[]'::jsonb),
        -- « Braucht GF » : jamais qui l'a clos (erledigt_von)
        'punkte', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'datum', k.datum, 'thema_id', k.thema_id,
                       'titel', (select t.titel from public.tagesbericht_themen t where t.id = k.thema_id),
                       'dringend', k.dringend, 'gesetzt_am', k.gesetzt_am,
                       'status', case when k.zurueckgezogen_am is not null then 'zurueckgezogen'
                                      when k.erledigt_am is not null then 'erledigt' else 'offen' end,
                       'erledigt_am', k.erledigt_am, 'ohne_antwort', k.ohne_antwort) order by k.gesetzt_am, k.id)
                      from public.tagesbericht_gf_punkte k where k.profil_id = ich), '[]'::jsonb),
        'weitergaben', jsonb_build_object(
          -- données : jamais le destinataire
          'gegeben', coalesce((select jsonb_agg(jsonb_build_object('id', w.id, 'datum', w.datum, 'thema_id', w.thema_id,
                         'titel', t.titel, 'notiz', case when w.notiz = v_marke then null else w.notiz end,
                         'status', w.status, 'erstellt_am', w.erstellt_am, 'entschieden_am', w.entschieden_am,
                         'korrekturen', w.korrekturen, 'geschwaerzt', w.korrekturen @> '[{"art":"geschwaerzt"}]'::jsonb,
                         'version', public.tagesbericht_stufen_version('weitergabe', w.id),
                         'schwaerzbar', w.notiz is not null and w.notiz <> v_marke) order by w.datum, w.erstellt_am, w.id)
                        from public.tagesbericht_weitergaben w join public.tagesbericht_themen t on t.id = w.thema_id
                       where w.von = ich), '[]'::jsonb),
          -- reçues : jamais le donneur
          'erhalten', coalesce((select jsonb_agg(jsonb_build_object('id', w.id, 'datum', w.datum, 'thema_id', w.thema_id,
                          'titel', t.titel, 'notiz', case when w.notiz = v_marke then null else w.notiz end,
                          'status', w.status, 'erstellt_am', w.erstellt_am, 'entschieden_am', w.entschieden_am,
                          'geschwaerzt', w.korrekturen @> '[{"art":"geschwaerzt"}]'::jsonb)
                          order by w.datum, w.erstellt_am, w.id)
                         from public.tagesbericht_weitergaben w join public.tagesbericht_themen t on t.id = w.thema_id
                        where w.an = ich), '[]'::jsonb)),
        -- ses marques de lecture (le rapport d'un autre : sans son profil)
        'gelesen', coalesce((select jsonb_agg(jsonb_build_object('datum', g.datum, 'gelesen_am', g.gelesen_am,
                        'eigener_bericht', g.profil_id = ich) order by g.datum, g.gelesen_am)
                       from public.tagesbericht_faden_gelesen g where g.leser = ich), '[]'::jsonb)));
    end if;

    -- E · Ziele (tagesbericht:ziele) --------------------------------------------------------------------------
    if public.tagesbericht_ziele_an() then
      v_aus := v_aus || jsonb_build_object('ziele', jsonb_build_object(
        -- SES Entwicklungsziele : jamais gesetzt_von ni geaendert_von (des uuid de la leitung)
        'entwicklungsziele', coalesce((select jsonb_agg(jsonb_build_object('id', z.id, 'titel', z.titel,
                                 'beschreibung', z.beschreibung, 'von', z.von, 'bis', z.bis, 'messart', z.messart,
                                 'status', z.status, 'stand', z.stand, 'stand_notiz', z.stand_notiz,
                                 'erstellt_am', z.erstellt_am, 'geaendert_am', z.geaendert_am,
                                 'archiviert', z.archiviert_am is not null, 'korrekturen', z.korrekturen,
                                 'version', z.version,
                                 'schwaerzbar', z.stand_notiz is not null and z.stand_notiz <> v_marke,
                                 'schritte', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'titel', s.titel,
                                                 'position', s.position, 'erledigt_am', s.erledigt_am,
                                                 'archiviert', s.archiviert_am is not null,
                                                 'schwaerzbar', s.titel <> v_marke) order by s.position, s.id)
                                                from public.tagesbericht_ziel_schritte s where s.ziel_id = z.id), '[]'::jsonb))
                                 order by z.von, z.id)
                                from public.tagesbericht_ziele z where z.art = 'person' and z.profil_id = ich), '[]'::jsonb),
        -- les notes de Messpunkt qu'elle a saisies (le titre de l'objectif : une donnée du référentiel)
        'messpunkt_notizen', coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'ziel_id', m.ziel_id,
                                 'ziel_titel', z.titel, 'datum', m.datum, 'wert', m.wert,
                                 'notiz', case when m.notiz = v_marke then null else m.notiz end,
                                 'erfasst_am', m.erfasst_am,
                                 'geschwaerzt', m.korrekturen @> '[{"art":"geschwaerzt"}]'::jsonb,
                                 'version', public.tagesbericht_stufen_version('messpunkt', m.id),
                                 'schwaerzbar', m.notiz <> v_marke) order by m.datum, m.id)
                                from public.tagesbericht_ziel_messpunkte m join public.tagesbericht_ziele z on z.id = m.ziel_id
                               where m.erfasst_von = ich and m.notiz is not null), '[]'::jsonb)));
    end if;

    -- D · Vertretung (tagesbericht:vertretung) ---------------------------------------------------------------
    if public.tagesbericht_vertretung_an() then
      v_aus := v_aus || jsonb_build_object('vertretung', jsonb_build_object(
        'fenster', coalesce((select jsonb_agg(jsonb_build_object('id', w.id, 'von', w.von, 'bis', w.bis,
                       'quelle', w.quelle, 'rueckwirkend', w.rueckwirkend, 'version', w.version,
                       'erstellt_am', w.erstellt_am, 'geaendert_am', w.geaendert_am,
                       'archiviert', w.archiviert_am is not null, 'korrekturen', w.korrekturen) order by w.von, w.id)
                      from public.tagesbericht_fenster w where w.profil_id = ich), '[]'::jsonb),
        'absagen', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', a.funktion_id, 'funktion', f.name,
                       'datum', a.datum, 'erstellt_am', a.erstellt_am, 'archiviert', a.archiviert_am is not null)
                       order by a.datum, a.funktion_id, a.erstellt_am)
                      from public.tagesbericht_absagen a join public.tagesbericht_funktionen f on f.id = a.funktion_id
                     where a.profil_id = ich), '[]'::jsonb),
        'zuordnungen', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', z.funktion_id, 'art', z.art,
                           'gueltig_ab', z.gueltig_ab, 'rang', z.rang, 'korrekturen', z.korrekturen)
                           order by z.gueltig_ab, z.funktion_id)
                          from public.tagesbericht_zuordnungen z where z.profil_id = ich), '[]'::jsonb)));
    end if;
    -- D4 (20261125320000) : ses Übergabe-Notizen, archivées comprises, avec leurs korrekturen (un rôle, jamais un uuid
    -- ni un ancien texte) — seulement s'il y en a : sinon, le JSON d'A+3 au bit près
    if exists (select 1 from public.tagesbericht_uebergaben n where n.profil_id = ich) then
      v_aus := v_aus || jsonb_build_object(
        'uebergaben', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'fenster_id', n.fenster_id,
                          'funktion_id', n.funktion_id, 'funktion', f.name, 'text', n.text, 'version', n.version,
                          'erstellt_am', n.erstellt_am, 'geaendert_am', n.geaendert_am, 'korrekturen', n.korrekturen,
                          'archiviert', n.archiviert_am is not null) order by n.erstellt_am, n.id)
                         from public.tagesbericht_uebergaben n
                         join public.tagesbericht_funktionen f on f.id = n.funktion_id
                        where n.profil_id = ich), '[]'::jsonb));
    end if;
    -- G1 (20261125260000 ; fusion 20261125340000) : ses quittances d'Aufträge — l'Auftrag, la fonction, l'Abteilung,
    -- son rôle (art haupt | vertretung), le jour et l'heure, la Frist ; JAMAIS le motif (grund : il dirait l'absence
    -- d'un tiers), jamais qui a envoyé l'Auftrag — seulement s'il y en a : sinon, le JSON de D4 au bit près
    if exists (select 1 from public.tagesbericht_auftrag_empfang q where q.profil_id = ich) then
      v_aus := v_aus || jsonb_build_object(
        'auftrag_quittungen', coalesce((select jsonb_agg(jsonb_build_object('auftrag_id', q.auftrag_id,
                                  'funktion_id', a.funktion_id, 'funktion', f.name, 'rolle', a.rolle, 'art', q.art,
                                  'datum', q.datum, 'am', q.am, 'frist', a.frist) order by q.am, q.auftrag_id)
                                 from public.tagesbericht_auftrag_empfang q
                                 join public.tagesbericht_auftraege a on a.id = q.auftrag_id
                                 join public.tagesbericht_funktionen f on f.id = a.funktion_id
                                where q.profil_id = ich), '[]'::jsonb));
    end if;
    -- F2 (20261125280000 ; Auskunft 20261125350000) : son opposition au Vorschlag (vorschlag_aus, Art. 21) et la
    -- provenance de SES champs repris d'un Vorschlag (herkunft ; la marque d'un champ vide n'est jamais rendue,
    -- comme tagesbericht_herkunft_lesen) — seulement s'il y en a : sinon, le JSON de G1 au bit près
    if exists (select 1 from public.tagesbericht_personen x where x.profil_id = ich and x.vorschlag_aus)
       or exists (select 1 from public.tagesbericht_tage g
                    join public.tagesbericht_eintraege e on e.tag_id = g.id
                   where g.profil_id = ich
                     and ((e.erledigt is not null and e.herkunft ->> 'erledigt' is not null)
                       or (e.geplant is not null and e.herkunft ->> 'geplant' is not null)
                       or (e.zielbezug is not null and e.herkunft ->> 'zielbezug' is not null))) then
      v_aus := v_aus || jsonb_build_object('vorschlag', jsonb_build_object(
        'vorschlag_aus', coalesce((select x.vorschlag_aus from public.tagesbericht_personen x where x.profil_id = ich), false),
        'herkunft', coalesce((select jsonb_agg(jsonb_build_object('datum', g.datum, 'thema_id', e.thema_id,
                       'herkunft', h.wert, 'archiviert', g.archiviert_am is not null)
                       order by g.datum, g.erstellt_am, e.thema_id)
                      from public.tagesbericht_tage g
                      join public.tagesbericht_eintraege e on e.tag_id = g.id
                      cross join lateral (select jsonb_strip_nulls(jsonb_build_object(
                               'erledigt', case when e.erledigt is not null then e.herkunft ->> 'erledigt' end,
                               'geplant', case when e.geplant is not null then e.herkunft ->> 'geplant' end,
                               'zielbezug', case when e.zielbezug is not null then e.herkunft ->> 'zielbezug' end)) wert) h
                     where g.profil_id = ich and h.wert <> '{}'::jsonb), '[]'::jsonb)));
    end if;
    -- E4 (20261125300000 ; Auskunft 20261125380000) : SES Zielgespräche (ceux où elle est la personne concernée,
    -- annulés et archivés compris), avec leurs liens vers les objectifs nés de l'entretien — la préparation (la
    -- sienne), le protocole SEULEMENT clos (gefuehrt, bestaetigt, stellungnahme : le brouillon de la GF ne lui est
    -- jamais montré, comme tagesbericht_zielgespraech_json), sa Stellungnahme, les dates et le statut ; JAMAIS
    -- gf_id (l'uuid de la GF) — seulement s'il y en a : sinon, le JSON de F2 au bit près
    if exists (select 1 from public.tagesbericht_zielgespraeche zg where zg.profil_id = ich) then
      v_aus := v_aus || jsonb_build_object(
        'zielgespraeche', coalesce((select jsonb_agg(jsonb_build_object('id', zg.id, 'datum', zg.datum,
                              'termin_ref', zg.termin_ref, 'status', zg.status, 'version', zg.version,
                              'vorbereitung', zg.vorbereitung, 'freigegeben_am', zg.freigegeben_am,
                              'protokoll', case when zg.status in ('gefuehrt', 'bestaetigt', 'stellungnahme')
                                                then zg.protokoll end,
                              'gefuehrt_am', zg.gefuehrt_am, 'bestaetigt_am', zg.bestaetigt_am,
                              'stellungnahme', zg.stellungnahme, 'stellungnahme_am', zg.stellungnahme_am,
                              'erstellt_am', zg.erstellt_am, 'geaendert_am', zg.geaendert_am,
                              'archiviert', zg.archiviert_am is not null, 'korrekturen', zg.korrekturen,
                              'ziele', coalesce((select jsonb_agg(jsonb_build_object('ziel_id', l.ziel_id,
                                             'titel', z.titel, 'erstellt_am', l.erstellt_am)
                                             order by l.erstellt_am, l.ziel_id)
                                            from public.tagesbericht_zielgespraech_ziele l
                                            join public.tagesbericht_ziele z on z.id = l.ziel_id
                                           where l.gespraech_id = zg.id), '[]'::jsonb))
                              order by zg.datum, zg.erstellt_am, zg.id)
                             from public.tagesbericht_zielgespraeche zg
                            where zg.profil_id = ich), '[]'::jsonb));
    end if;
    -- D5 (20261126120000) : SES exécutions de Fristen (quelle tâche, quel jour d'échéance, quand cochée ; archivées
    -- comprises) — jamais une autre personne, jamais le porteur d'un autre jour — seulement s'il y en a : sinon, le
    -- JSON de 380000 au bit près
    if exists (select 1 from public.tagesbericht_frist_erledigt fe where fe.erledigt_von = ich) then
      v_aus := v_aus || jsonb_build_object(
        'frist_erledigungen', coalesce((select jsonb_agg(jsonb_build_object('frist_id', fe.frist_id,
                                  'thema_id', fr.thema_id, 'titel', th.titel, 'faellig_am', fe.faellig_am,
                                  'erledigt_am', fe.erledigt_am, 'archiviert', fe.archiviert_am is not null)
                                  order by fe.faellig_am, fe.erledigt_am, fe.id)
                                 from public.tagesbericht_frist_erledigt fe
                                 join public.tagesbericht_fristen fr on fr.id = fe.frist_id
                                 join public.tagesbericht_themen th on th.id = fr.thema_id
                                where fe.erledigt_von = ich), '[]'::jsonb));
    end if;
    return v_aus;
  end if;
  v_aus := jsonb_build_object(
    'jahr', p_jahr,
    'tage', coalesce((select jsonb_agg(public.tagesbericht_tag_json(g.id)
                         || jsonb_build_object('korrekturen', g.korrekturen, 'erstellt_am', g.erstellt_am,
                                               'archiviert', g.archiviert_am is not null)
                         order by g.datum, g.erstellt_am)
                        from public.tagesbericht_tage g
                       where g.profil_id = ich
                         and g.datum between make_date(p_jahr, 1, 1) and make_date(p_jahr, 12, 31)), '[]'::jsonb),
    'themen', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'funktion_id', t.funktion_id, 'titel', t.titel)
                           order by t.funktion_id, t.position, t.id)
                          from public.tagesbericht_themen t
                         where t.id in (select e.thema_id from public.tagesbericht_eintraege e
                                          join public.tagesbericht_tage g on g.id = e.tag_id
                                         where g.profil_id = ich
                                           and g.datum between make_date(p_jahr, 1, 1) and make_date(p_jahr, 12, 31))), '[]'::jsonb));
  -- E · « Bezug zu Ziel » et « Hindernis » de SES entrées de l'année
  if public.tagesbericht_ziele_an() then
    v_aus := v_aus || jsonb_build_object('zielbezuege', coalesce((select jsonb_agg(jsonb_build_object(
                         'datum', g.datum, 'thema_id', e.thema_id, 'ziel_id', e.ziel_id,
                         'ziel_titel', (select z.titel from public.tagesbericht_ziele z where z.id = e.ziel_id),
                         'hindernis_art', e.hindernis_art) order by g.datum, e.thema_id)
                        from public.tagesbericht_eintraege e
                        join public.tagesbericht_tage g on g.id = e.tag_id
                       where g.profil_id = ich
                         and g.datum between make_date(p_jahr, 1, 1) and make_date(p_jahr, 12, 31)
                         and (e.ziel_id is not null or e.hindernis_art is not null)), '[]'::jsonb));
  end if;
  return v_aus;
end;
$$;
revoke execute on function public.tagesbericht_auskunft(int) from public, anon;
grant execute on function public.tagesbericht_auskunft(int) to authenticated, service_role;

-- ⑥ ---------------------------------------------------------------------------
-- tagesbericht_aufbewahrung_purgen : corps POSÉ PAR 20261125430000 MOT POUR MOT, + les exécutions de Fristen (D5).
create or replace function public.tagesbericht_aufbewahrung_purgen(p_stichtag date default null,
  p_ausfuehren boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  heute date := public.tagesbericht_heute();
  s date := coalesce(p_stichtag, public.tagesbericht_heute());
  aus boolean := coalesce(p_ausfuehren, false);
  grenze date;
  v_ziele uuid[];
  vorher jsonb;
  faellig jsonb;
  nachher jsonb;
  geloescht jsonb;
  n int;
  t text;
  z jsonb;
  -- G2 (20261125410000) : les dossiers Ablauf (funktion_folge) de state:ketten
  v_ketten record;
  v_kliste jsonb;
  v_kroh text;
  v_kroh_da boolean;
  v_kparse jsonb;
  v_todos jsonb;
  v_d jsonb;
  v_i bigint;
  v_pre text;
  v_fin date;
  v_beginn date;
  v_ablauf int := 0;
  v_weg bigint[] := '{}'::bigint[];
  v_neu jsonb;
  -- G2b (20261125420000) : les tâches des étapes des dossiers Ablauf effacés (state:koordination)
  v_kver bigint;
  v_wegids text[] := '{}'::text[];
  v_aufg_alle int := 0;
  v_aufg_weg int := 0;
  v_tneu jsonb;
  -- G2c (20261125430000) : le Verlauf et les rappels des dossiers Ablauf effacés
  v_vb record;
  v_varr jsonb;
  v_vneu jsonb;
  v_va int;
  v_vw int;
  v_vn int;
  v_j int;
  v_wkeys text[] := '{}'::text[];
  v_wvers bigint[] := '{}'::bigint[];
  v_wwerte text[] := '{}'::text[];
  v_akeys text[] := '{}'::text[];
  v_awerte text[] := '{}'::text[];
  v_verl_alle int := 0;
  v_verl_weg int := 0;
  v_verl_nach int := 0;
  v_arch_alle int := 0;
  v_arch_weg int := 0;
  v_arch_nach int := 0;
  v_erin_alle int := 0;
  v_erin_weg int := 0;
  v_erin_nach int := 0;
begin
  if s > heute then
    raise exception 'Stichtag liegt in der Zukunft' using errcode = '22023';
  end if;
  if s < date '2026-01-01' then
    raise exception 'Stichtag vor dem 01.01.2026 (vor dem Tagesbericht)' using errcode = '22023';
  end if;
  grenze := make_date(extract(year from s)::int - 3, 1, 1);
  if aus and not coalesce((select c.value ->> 'tagesbericht:aufbewahrung_loeschen' = 'an'
                             from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Löschen nur mit tagesbericht:aufbewahrung_loeschen = an' using errcode = '42501';
  end if;
  if aus then
    -- RÉEL seulement : les tables de la LISTE FERMÉE, et elles seules ; aucune écriture entre AVANT et APRÈS
    lock table public.tagesbericht_eintraege, public.tagesbericht_tage, public.tagesbericht_erinnerungen,
      public.tagesbericht_rueckmeldungen, public.tagesbericht_faden_gelesen, public.tagesbericht_gf_punkte,
      public.tagesbericht_weitergaben, public.tagesbericht_ziel_messpunkte, public.tagesbericht_ziel_schritte,
      public.tagesbericht_zielgespraech_ziele, public.tagesbericht_zielgespraeche,
      public.tagesbericht_auftrag_empfang,
      public.tagesbericht_frist_erledigt,
      public.tagesbericht_ziele, public.tagesbericht_absagen, public.tagesbericht_uebergaben, public.tagesbericht_fenster
      in share row exclusive mode;
  end if;
  -- G2 (20261125270000 ; purge 20261125410000) : un Ablauf est un dossier `funktion_folge` de state:ketten (id
  -- « funktion_folge:… »), PARMI les dossiers des autres chaînes — eux ne sont jamais touchés. Au réel, la ligne
  -- state:ketten est verrouillée (FOR UPDATE) et state:koordination partagée (FOR SHARE) jusqu'à la fin.
  -- FIN DU DÉROULÉ = le dernier fait daté de l'Ablauf, jour de Berlin : interruption (abgebrochen.am), dernière
  -- écriture du dossier (geaendertAm), relais et oui de chaque étape (schritte[].am, schritte[].freigabe.am), tâche de
  -- chaque étape (state:koordination, id kette:<dossier>:folge_<n> : erledigtAm, updatedAt) ; un Ablauf fini se clôt
  -- par la tâche de sa dernière étape. À défaut de tout fait daté : le début (eroeffnetAm). ÉCHU quand
  -- coalesce(fin, début) < grenze (la règle de R4). Une date illisible : le dossier est GARDÉ (jamais effacé à tort).
  -- state:ketten illisible : rien n'est compté ni effacé. state:koordination illisible : AUCUN Ablauf n'est effacé
  -- (les tâches peuvent porter une fin plus tardive — non lu = bloquant).
  if aus then
    select a.value, a.version into v_ketten from public.app_state a where a.key = 'state:ketten' for update;
    -- G2b (20261125420000) : state:koordination VERROUILLÉE aussi (FOR UPDATE : ses tâches d'étape peuvent partir),
    -- sa version gardée pour l'écriture ; l'ordre des verrous : state:ketten, puis state:koordination
    select a.version into v_kver from public.app_state a where a.key = 'state:koordination' for update;
    perform 1 from public.app_state a where a.key = 'state:koordination' for share;
  else
    select a.value, a.version into v_ketten from public.app_state a where a.key = 'state:ketten';
  end if;
  begin
    v_kliste := coalesce(nullif(v_ketten.value, ''), '[]')::jsonb;
  exception when others then
    v_kliste := null;
  end;
  if jsonb_typeof(v_kliste) is distinct from 'array' then
    v_kliste := null;
  end if;
  select a.value, true into v_kroh, v_kroh_da from public.app_state a where a.key = 'state:koordination';
  if coalesce(v_kroh_da, false) is false or coalesce(v_kroh, '') = '' then
    v_todos := '[]'::jsonb;
  else
    begin
      v_kparse := v_kroh::jsonb;
    exception when others then
      v_kparse := null;
    end;
    v_todos := case when jsonb_typeof(v_kparse) = 'object' then coalesce(v_kparse -> 'todos', '[]'::jsonb) end;
    if jsonb_typeof(v_todos) is distinct from 'array' then
      v_todos := null;
    end if;
  end if;
  if v_kliste is not null then
    for v_d, v_i in select o.d, o.i from jsonb_array_elements(v_kliste) with ordinality o(d, i) loop
      continue when jsonb_typeof(v_d) is distinct from 'object' or v_d ->> 'kette' is distinct from 'funktion_folge'
        or left(coalesce(v_d ->> 'id', ''), 15) <> 'funktion_folge:';
      v_ablauf := v_ablauf + 1;
      continue when v_todos is null;
      v_pre := 'kette:' || (v_d ->> 'id') || ':folge_';
      begin
        with stempel(t) as (
          select v_d #>> '{abgebrochen,am}'
          union all select v_d ->> 'geaendertAm'
          union all select s.value ->> 'am' from jsonb_array_elements(
            case when jsonb_typeof(v_d -> 'schritte') = 'array' then v_d -> 'schritte' else '[]'::jsonb end) s(value)
          union all select s.value #>> '{freigabe,am}' from jsonb_array_elements(
            case when jsonb_typeof(v_d -> 'schritte') = 'array' then v_d -> 'schritte' else '[]'::jsonb end) s(value)
          union all select x.t from jsonb_array_elements(v_todos) a(value)
            cross join lateral (values (a.value ->> 'erledigtAm'), (a.value ->> 'updatedAt')) x(t)
           where jsonb_typeof(a.value) = 'object' and left(coalesce(a.value ->> 'id', ''), length(v_pre)) = v_pre
             and substr(a.value ->> 'id', length(v_pre) + 1) ~ '^[0-9]+$'
        )
        select max((st.t::timestamptz at time zone 'Europe/Berlin')::date) into v_fin
          from stempel st where st.t is not null and btrim(st.t) <> '';
        v_beginn := case when coalesce(btrim(v_d ->> 'eroeffnetAm'), '') <> ''
                         then ((v_d ->> 'eroeffnetAm')::timestamptz at time zone 'Europe/Berlin')::date end;
      exception when others then
        continue;   -- une date illisible : le dossier est gardé
      end;
      if coalesce(v_fin, v_beginn) < grenze then
        v_weg := v_weg || v_i;
      end if;
    end loop;
  end if;
  -- E : les objectifs échus (bis < grenze), SAUF ceux qu'un objectif gardé cite (folgt_auf) ou qu'une entrée gardée
  -- cite (ziel_id) — fermeture récursive ; rien n'est réécrit pour en libérer un
  -- E4 (20261125300000 ; purge 20261125360000) : ni ceux qu'un entretien GARDÉ cite (zielgespraech_ziele.ziel_id)
  with recursive bleibt(id) as (
    select x.id from public.tagesbericht_ziele x
     where x.bis >= grenze
        or exists (select 1 from public.tagesbericht_eintraege e join public.tagesbericht_tage g on g.id = e.tag_id
                    where e.ziel_id = x.id and g.datum >= grenze)
        or exists (select 1 from public.tagesbericht_zielgespraech_ziele l join public.tagesbericht_zielgespraeche zg
                     on zg.id = l.gespraech_id where l.ziel_id = x.id and zg.datum >= grenze)
    union
    select x.folgt_auf from public.tagesbericht_ziele x join bleibt b on b.id = x.id where x.folgt_auf is not null
  )
  select coalesce(array_agg(x.id), '{}'::uuid[]) into v_ziele
    from public.tagesbericht_ziele x where x.id not in (select b.id from bleibt b);
  -- AVANT et dû : UNE requête (à blanc, sans verrou, les deux restent cohérents)
  select jsonb_build_object(
           'tagesbericht_eintraege', (select count(*) from public.tagesbericht_eintraege),
           'tagesbericht_tage', (select count(*) from public.tagesbericht_tage),
           'tagesbericht_erinnerungen', (select count(*) from public.tagesbericht_erinnerungen),
           'tagesbericht_rueckmeldungen', (select count(*) from public.tagesbericht_rueckmeldungen),
           'tagesbericht_faden_gelesen', (select count(*) from public.tagesbericht_faden_gelesen),
           'tagesbericht_gf_punkte', (select count(*) from public.tagesbericht_gf_punkte),
           'tagesbericht_weitergaben', (select count(*) from public.tagesbericht_weitergaben),
           'tagesbericht_ziel_messpunkte', (select count(*) from public.tagesbericht_ziel_messpunkte),
           'tagesbericht_ziel_schritte', (select count(*) from public.tagesbericht_ziel_schritte),
           'tagesbericht_zielgespraech_ziele', (select count(*) from public.tagesbericht_zielgespraech_ziele),
           'tagesbericht_zielgespraeche', (select count(*) from public.tagesbericht_zielgespraeche),
           'tagesbericht_auftrag_empfang', (select count(*) from public.tagesbericht_auftrag_empfang),
           'tagesbericht_frist_erledigt', (select count(*) from public.tagesbericht_frist_erledigt),
           'tagesbericht_ziele', (select count(*) from public.tagesbericht_ziele),
           'tagesbericht_absagen', (select count(*) from public.tagesbericht_absagen),
           'tagesbericht_uebergaben', (select count(*) from public.tagesbericht_uebergaben),
           'tagesbericht_fenster', (select count(*) from public.tagesbericht_fenster)),
         jsonb_build_object(
           'tagesbericht_eintraege', (select count(*) from public.tagesbericht_eintraege e
                                        join public.tagesbericht_tage g on g.id = e.tag_id where g.datum < grenze),
           'tagesbericht_tage', (select count(*) from public.tagesbericht_tage g where g.datum < grenze),
           'tagesbericht_erinnerungen', (select count(*) from public.tagesbericht_erinnerungen r where r.tag < grenze),
           'tagesbericht_rueckmeldungen', (select count(*) from public.tagesbericht_rueckmeldungen r where r.datum < grenze),
           'tagesbericht_faden_gelesen', (select count(*) from public.tagesbericht_faden_gelesen r where r.datum < grenze),
           'tagesbericht_gf_punkte', (select count(*) from public.tagesbericht_gf_punkte r where r.datum < grenze),
           'tagesbericht_weitergaben', (select count(*) from public.tagesbericht_weitergaben r where r.datum < grenze),
           'tagesbericht_ziel_messpunkte', (select count(*) from public.tagesbericht_ziel_messpunkte r
                                              where r.datum < grenze or r.ziel_id = any (v_ziele)),
           'tagesbericht_ziel_schritte', (select count(*) from public.tagesbericht_ziel_schritte r where r.ziel_id = any (v_ziele)),
           'tagesbericht_zielgespraech_ziele', (select count(*) from public.tagesbericht_zielgespraech_ziele l
                                                  join public.tagesbericht_zielgespraeche zg on zg.id = l.gespraech_id
                                                 where zg.datum < grenze),
           'tagesbericht_zielgespraeche', (select count(*) from public.tagesbericht_zielgespraeche zg where zg.datum < grenze),
           'tagesbericht_auftrag_empfang', (select count(*) from public.tagesbericht_auftrag_empfang r where r.datum < grenze),
           'tagesbericht_frist_erledigt', (select count(*) from public.tagesbericht_frist_erledigt r where r.faellig_am < grenze),
           'tagesbericht_ziele', cardinality(v_ziele),
           'tagesbericht_absagen', (select count(*) from public.tagesbericht_absagen r where r.datum < grenze),
           'tagesbericht_uebergaben', (select count(*) from public.tagesbericht_uebergaben u
                                         join public.tagesbericht_fenster w on w.id = u.fenster_id
                                        where coalesce(w.bis, (w.archiviert_am at time zone 'Europe/Berlin')::date) < grenze
                                           or coalesce(w.bis, w.von) < grenze),
           'tagesbericht_fenster', (select count(*) from public.tagesbericht_fenster r where coalesce(r.bis, r.von) < grenze))
    into vorher, faellig;
  vorher := vorher || jsonb_build_object('tagesbericht_ablauf_dossiers', v_ablauf);
  faellig := faellig || jsonb_build_object('tagesbericht_ablauf_dossiers', cardinality(v_weg));
  -- G2b (20261125420000) : les TÂCHES des étapes des dossiers effacés par CE lancement (v_weg) — id
  -- « kette:<dossier>:folge_<n> » (folgeAufgabeId, src/modules/tagesbericht/ablauf.js), exactement celles qui ont
  -- daté leur fin ci-dessus (même préfixe, même suffixe numérique) : toutes antérieures à la limite. Un id de dossier
  -- qu'une entrée GARDÉE de state:ketten porte encore ne libère aucune tâche. Les autres tâches restent.
  -- Comptés : vorher = toutes les tâches d'étape d'Ablauf (kette:funktion_folge:…:folge_<n>), faellig = celles des
  -- dossiers effacés. state:koordination absente, illisible, ou todos null : 0 (v_todos vide ou nul, rien effacé).
  if cardinality(v_weg) > 0 then
    select coalesce(array_agg(distinct o.d ->> 'id'), '{}'::text[]) into v_wegids
      from jsonb_array_elements(v_kliste) with ordinality o(d, i)
     where o.i = any (v_weg)
       and not exists (select 1 from jsonb_array_elements(v_kliste) with ordinality b(d, i)
                        where not (b.i = any (v_weg)) and jsonb_typeof(b.d) = 'object' and b.d ->> 'id' = o.d ->> 'id');
  end if;
  select count(*) filter (where coalesce(a.value ->> 'id', '') ~ '^kette:funktion_folge:.*:folge_[0-9]+$'),
         count(*) filter (where jsonb_typeof(a.value) = 'object' and exists (select 1 from unnest(v_wegids) w(id)
          where left(coalesce(a.value ->> 'id', ''), length('kette:' || w.id || ':folge_')) = 'kette:' || w.id || ':folge_'
            and substr(a.value ->> 'id', length('kette:' || w.id || ':folge_') + 1) ~ '^[0-9]+$'))
    into v_aufg_alle, v_aufg_weg
    from jsonb_array_elements(case when jsonb_typeof(v_todos) = 'array' then v_todos else '[]'::jsonb end) a(value)
   where jsonb_typeof(a.value) = 'object';
  vorher := vorher || jsonb_build_object('tagesbericht_ablauf_aufgaben', v_aufg_alle);
  faellig := faellig || jsonb_build_object('tagesbericht_ablauf_aufgaben', v_aufg_weg);
  -- G2c (20261125430000) : le VERLAUF des dossiers effacés par CE lancement (v_wegids, ceux de G2b), et lui seul —
  -- extension NOMMÉE et ÉTROITE de l'exception de DELETE. Une entrée du Verlauf part quand elle porte sur un de ces
  -- dossiers ou sur une tâche de ses étapes :
  --  · aktion kette_* et ref = l'id du dossier (eroeffnet, kontext_geaendert, schritt_freigegeben, schritt_blockiert,
  --    schritt_erledigt, schritt_fehlgeschlagen, schritt_zurueckgezogen, abgebrochen — src/lib/ketten/repository.js) ;
  --  · aktion aufgabe_* et ref = « kette:<dossier>:folge_<n> » (angelegt, geaendert, status_geaendert, blockiert,
  --    unzureichend, erinnert, erinnerung_zurueckgenommen, nachricht_gesendet, geloescht, organisation_*, … —
  --    koordination/repository.js, todo/repository.js) ;
  --  · aufgabe_erinnert sans ref dont TOUTES les tâches (details.aufgaben) sont de ces dossiers ; un rappel groupé qui
  --    nomme aussi une autre tâche RESTE (il est aussi celui de l'autre tâche).
  -- Où : les tranches du journal dans app_state (state:eventlog, state:eventlog_tag_*, state:eventlog_archiv,
  -- state:eventlog_archiv_tag_*), et leur copie archiv.eventlog_kv_tage (une tranche évincée n'est que là) ; seules
  -- les tranches qui contiennent « funktion_folge: » sont lues. La table public.event_log n'est PAS touchée (S2 la
  -- purge à 6 mois, et la chaîne audit_kette interdit d'en retirer une ligne).
  -- Avec eux : les rappels de ces tâches (state:aufgabenerinnerung, state:aufgabenerinnerung-zurueck : clé = id de
  -- tâche ; des données des tâches effacées par G2b). Les avis (public.notifications, state:notifv2) NE sont PAS
  -- touchés : l'autorisation de la propriétaire ne les couvre pas (décision M8) ; ils suivent leur règle (S2).
  -- Comptés (des nombres) : vorher = ce qui porte sur un Ablauf quelconque, faellig = ce qui porte sur un dossier
  -- effacé. PRUDENCE : une valeur absente, illisible ou d'une autre forme compte 0 et n'est jamais écrite.
  -- VERROUS (au réel, après state:ketten et state:koordination) : les deux registres de rappels, les tranches du
  -- journal (ordre des clés), leur copie d'archive ; chaque clé d'app_state écrite l'est sous sa version lue
  -- (version + 1, PT409).
  if aus then
    perform 1 from public.app_state a
     where a.key in ('state:aufgabenerinnerung', 'state:aufgabenerinnerung-zurueck')
     order by a.key for update;
    if cardinality(v_wegids) > 0 then
      perform 1 from public.app_state a
       where (a.key in ('state:eventlog', 'state:eventlog_archiv') or a.key like 'state:eventlog\_tag\_%'
              or a.key like 'state:eventlog\_archiv\_tag\_%')
         and strpos(coalesce(a.value, ''), 'funktion_folge:') > 0
       order by a.key for update;
      if to_regclass('archiv.eventlog_kv_tage') is not null then
        perform 1 from archiv.eventlog_kv_tage e
         where e.key like 'state:eventlog\_archiv\_tag\_%' and strpos(coalesce(e.value, ''), 'funktion_folge:') > 0
         order by e.key for update;
      end if;
    end if;
  end if;
  -- les deux registres de rappels : { <id de tâche> : <jour> }
  for v_vb in select a.key, a.value, a.version from public.app_state a
               where a.key in ('state:aufgabenerinnerung', 'state:aufgabenerinnerung-zurueck') order by a.key loop
    begin
      v_varr := nullif(v_vb.value, '')::jsonb;
    exception when others then
      continue;   -- illisible : 0
    end;
    continue when jsonb_typeof(v_varr) is distinct from 'object';
    select count(*) filter (where left(coalesce(substring(o.key from '^kette:(.*):folge_[0-9]+$'), ''), 15) = 'funktion_folge:'),
           count(*) filter (where coalesce(substring(o.key from '^kette:(.*):folge_[0-9]+$') = any (v_wegids), false)),
           coalesce(jsonb_object_agg(o.key, o.value) filter (where not coalesce(substring(o.key from '^kette:(.*):folge_[0-9]+$') = any (v_wegids), false)),
                    '{}'::jsonb)
      into v_va, v_vw, v_vneu
      from jsonb_each(v_varr) o;
    v_erin_alle := v_erin_alle + v_va;
    v_erin_weg := v_erin_weg + v_vw;
    v_erin_nach := v_erin_nach + (select count(*)::int from jsonb_object_keys(v_vneu) o(key)
                                   where left(coalesce(substring(o.key from '^kette:(.*):folge_[0-9]+$'), ''), 15) = 'funktion_folge:');
    if v_vw > 0 then
      v_wkeys := v_wkeys || v_vb.key::text; v_wvers := v_wvers || v_vb.version::bigint; v_wwerte := v_wwerte || v_vneu::text;
    end if;
  end loop;
  -- le Verlauf dans app_state : chaque tranche est un tableau d'entrées ; un renvoi (tranche évincée) n'en est pas un
  for v_vb in select a.key, a.value, a.version from public.app_state a
               where (a.key in ('state:eventlog', 'state:eventlog_archiv') or a.key like 'state:eventlog\_tag\_%'
              or a.key like 'state:eventlog\_archiv\_tag\_%')
                 and strpos(coalesce(a.value, ''), 'funktion_folge:') > 0
               order by a.key loop
    begin
      v_varr := v_vb.value::jsonb;
    exception when others then
      continue;   -- illisible : 0
    end;
    continue when jsonb_typeof(v_varr) is distinct from 'array';
    select count(*) filter (where z.a), count(*) filter (where z.w),
           coalesce(jsonb_agg(x.e order by x.i) filter (where not z.w), '[]'::jsonb)
      into v_va, v_vw, v_vneu
      from jsonb_array_elements(v_varr) with ordinality x(e, i)
      cross join lateral (select jsonb_typeof(x.e) = 'object' and (
          (x.e ->> 'aktion' like 'kette\_%' and left(coalesce(x.e ->> 'ref', ''), 15) = 'funktion_folge:')
          or (x.e ->> 'aktion' like 'aufgabe\_%'
              and left(coalesce(substring(x.e ->> 'ref' from '^kette:(.*):folge_[0-9]+$'), ''), 15) = 'funktion_folge:')
          or (x.e ->> 'aktion' = 'aufgabe_erinnert' and x.e ->> 'ref' is null
              and jsonb_typeof(x.e #> '{details,aufgaben}') = 'array' and jsonb_array_length(x.e #> '{details,aufgaben}') > 0
              and not exists (select 1 from jsonb_array_elements(x.e #> '{details,aufgaben}') t(v)
                               where left(coalesce(substring(t.v #>> '{}' from '^kette:(.*):folge_[0-9]+$'), ''), 15)
                                     <> 'funktion_folge:'))) as a,
        coalesce(jsonb_typeof(x.e) = 'object' and (
          (x.e ->> 'aktion' like 'kette\_%' and x.e ->> 'ref' = any (v_wegids))
          or (x.e ->> 'aktion' like 'aufgabe\_%' and substring(x.e ->> 'ref' from '^kette:(.*):folge_[0-9]+$') = any (v_wegids))
          or (x.e ->> 'aktion' = 'aufgabe_erinnert' and x.e ->> 'ref' is null
              and jsonb_typeof(x.e #> '{details,aufgaben}') = 'array' and jsonb_array_length(x.e #> '{details,aufgaben}') > 0
              and not exists (select 1 from jsonb_array_elements(x.e #> '{details,aufgaben}') t(v)
                               where (substring(t.v #>> '{}' from '^kette:(.*):folge_[0-9]+$') = any (v_wegids)) is not true))), false) as w) z;
    v_verl_alle := v_verl_alle + v_va;
    v_verl_weg := v_verl_weg + v_vw;
    v_verl_nach := v_verl_nach + (select count(*)::int from jsonb_array_elements(v_vneu) x(e) where jsonb_typeof(x.e) = 'object' and (
          (x.e ->> 'aktion' like 'kette\_%' and left(coalesce(x.e ->> 'ref', ''), 15) = 'funktion_folge:')
          or (x.e ->> 'aktion' like 'aufgabe\_%'
              and left(coalesce(substring(x.e ->> 'ref' from '^kette:(.*):folge_[0-9]+$'), ''), 15) = 'funktion_folge:')
          or (x.e ->> 'aktion' = 'aufgabe_erinnert' and x.e ->> 'ref' is null
              and jsonb_typeof(x.e #> '{details,aufgaben}') = 'array' and jsonb_array_length(x.e #> '{details,aufgaben}') > 0
              and not exists (select 1 from jsonb_array_elements(x.e #> '{details,aufgaben}') t(v)
                               where left(coalesce(substring(t.v #>> '{}' from '^kette:(.*):folge_[0-9]+$'), ''), 15)
                                     <> 'funktion_folge:'))));
    if v_vw > 0 then
      v_wkeys := v_wkeys || v_vb.key::text; v_wvers := v_wvers || v_vb.version::bigint; v_wwerte := v_wwerte || v_vneu::text;
    end if;
  end loop;
  -- la copie d'archive des tranches (archiv.eventlog_kv_tage, H6/T20) : même règle, même tableau
  if to_regclass('archiv.eventlog_kv_tage') is not null then
    for v_vb in select e.key, e.value from archiv.eventlog_kv_tage e
                 where e.key like 'state:eventlog\_archiv\_tag\_%' and strpos(coalesce(e.value, ''), 'funktion_folge:') > 0
                 order by e.key loop
      begin
        v_varr := v_vb.value::jsonb;
      exception when others then
        continue;   -- illisible : 0
      end;
      continue when jsonb_typeof(v_varr) is distinct from 'array';
      select count(*) filter (where z.a), count(*) filter (where z.w),
             coalesce(jsonb_agg(x.e order by x.i) filter (where not z.w), '[]'::jsonb)
        into v_va, v_vw, v_vneu
        from jsonb_array_elements(v_varr) with ordinality x(e, i)
        cross join lateral (select jsonb_typeof(x.e) = 'object' and (
          (x.e ->> 'aktion' like 'kette\_%' and left(coalesce(x.e ->> 'ref', ''), 15) = 'funktion_folge:')
          or (x.e ->> 'aktion' like 'aufgabe\_%'
              and left(coalesce(substring(x.e ->> 'ref' from '^kette:(.*):folge_[0-9]+$'), ''), 15) = 'funktion_folge:')
          or (x.e ->> 'aktion' = 'aufgabe_erinnert' and x.e ->> 'ref' is null
              and jsonb_typeof(x.e #> '{details,aufgaben}') = 'array' and jsonb_array_length(x.e #> '{details,aufgaben}') > 0
              and not exists (select 1 from jsonb_array_elements(x.e #> '{details,aufgaben}') t(v)
                               where left(coalesce(substring(t.v #>> '{}' from '^kette:(.*):folge_[0-9]+$'), ''), 15)
                                     <> 'funktion_folge:'))) as a,
          coalesce(jsonb_typeof(x.e) = 'object' and (
          (x.e ->> 'aktion' like 'kette\_%' and x.e ->> 'ref' = any (v_wegids))
          or (x.e ->> 'aktion' like 'aufgabe\_%' and substring(x.e ->> 'ref' from '^kette:(.*):folge_[0-9]+$') = any (v_wegids))
          or (x.e ->> 'aktion' = 'aufgabe_erinnert' and x.e ->> 'ref' is null
              and jsonb_typeof(x.e #> '{details,aufgaben}') = 'array' and jsonb_array_length(x.e #> '{details,aufgaben}') > 0
              and not exists (select 1 from jsonb_array_elements(x.e #> '{details,aufgaben}') t(v)
                               where (substring(t.v #>> '{}' from '^kette:(.*):folge_[0-9]+$') = any (v_wegids)) is not true))), false) as w) z;
      v_arch_alle := v_arch_alle + v_va;
      v_arch_weg := v_arch_weg + v_vw;
      v_arch_nach := v_arch_nach + (select count(*)::int from jsonb_array_elements(v_vneu) x(e) where jsonb_typeof(x.e) = 'object' and (
          (x.e ->> 'aktion' like 'kette\_%' and left(coalesce(x.e ->> 'ref', ''), 15) = 'funktion_folge:')
          or (x.e ->> 'aktion' like 'aufgabe\_%'
              and left(coalesce(substring(x.e ->> 'ref' from '^kette:(.*):folge_[0-9]+$'), ''), 15) = 'funktion_folge:')
          or (x.e ->> 'aktion' = 'aufgabe_erinnert' and x.e ->> 'ref' is null
              and jsonb_typeof(x.e #> '{details,aufgaben}') = 'array' and jsonb_array_length(x.e #> '{details,aufgaben}') > 0
              and not exists (select 1 from jsonb_array_elements(x.e #> '{details,aufgaben}') t(v)
                               where left(coalesce(substring(t.v #>> '{}' from '^kette:(.*):folge_[0-9]+$'), ''), 15)
                                     <> 'funktion_folge:'))));
      if v_vw > 0 then
        v_akeys := v_akeys || v_vb.key::text; v_awerte := v_awerte || v_vneu::text;
      end if;
    end loop;
  end if;
  vorher := vorher || jsonb_build_object('tagesbericht_ablauf_verlauf', v_verl_alle,
    'tagesbericht_ablauf_verlauf_archiv', v_arch_alle, 'tagesbericht_ablauf_erinnerungen', v_erin_alle);
  faellig := faellig || jsonb_build_object('tagesbericht_ablauf_verlauf', v_verl_weg,
    'tagesbericht_ablauf_verlauf_archiv', v_arch_weg, 'tagesbericht_ablauf_erinnerungen', v_erin_weg);
  nachher := vorher;   -- à blanc : rien effacé, APRÈS = AVANT par construction (aucune fausse alarme sans verrou)
  geloescht := (select jsonb_object_agg(x.key, 0) from jsonb_each(vorher) x);
  if aus then
    -- EXCEPTION NOMMÉE (Q5) : chaque table de la liste fermée, les lignes qui citent d'abord
    delete from public.tagesbericht_eintraege e using public.tagesbericht_tage g
     where e.tag_id = g.id and g.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_eintraege', n);
    delete from public.tagesbericht_tage g where g.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_tage', n);
    delete from public.tagesbericht_erinnerungen r where r.tag < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_erinnerungen', n);
    delete from public.tagesbericht_rueckmeldungen r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_rueckmeldungen', n);
    delete from public.tagesbericht_faden_gelesen r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_faden_gelesen', n);
    delete from public.tagesbericht_gf_punkte r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_gf_punkte', n);
    delete from public.tagesbericht_weitergaben r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_weitergaben', n);
    delete from public.tagesbericht_ziel_messpunkte r where r.datum < grenze or r.ziel_id = any (v_ziele);
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_ziel_messpunkte', n);
    delete from public.tagesbericht_ziel_schritte r where r.ziel_id = any (v_ziele);
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_ziel_schritte', n);
    -- E4 (20261125300000 ; purge 20261125360000) : un entretien est échu quand son jour (datum) est avant grenze ;
    -- ses liens partent AVANT lui (gespraech_id) et AVANT les objectifs (ziel_id → ziele, sans ON DELETE) ;
    -- un objectif cité par un entretien gardé est dans `bleibt` : jamais 23503
    delete from public.tagesbericht_zielgespraech_ziele l using public.tagesbericht_zielgespraeche zg
     where zg.id = l.gespraech_id and zg.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_zielgespraech_ziele', n);
    delete from public.tagesbericht_zielgespraeche zg where zg.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_zielgespraeche', n);
    -- G1 (20261125260000 ; purge 20261125370000) : le journal de réception (qui a quittancé quel Auftrag, quel jour)
    -- est échu quand son jour (datum) est avant grenze ; aucune table ne le cite ; l'Auftrag lui-même reste
    delete from public.tagesbericht_auftrag_empfang r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_auftrag_empfang', n);
    -- D5 (20261126120000) : une exécution de Frist est échue quand son jour d'échéance (faellig_am) est avant
    -- grenze ; aucune table ne la cite ; la règle (tagesbericht_fristen, sans donnée de personne) reste
    delete from public.tagesbericht_frist_erledigt r where r.faellig_am < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_frist_erledigt', n);
    delete from public.tagesbericht_ziele r where r.id = any (v_ziele);
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_ziele', n);
    delete from public.tagesbericht_absagen r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_absagen', n);
    -- D4 : les Übergabe-Notizen échues AVANT les fenêtres (clé étrangère uebergaben.fenster_id → fenster, sans
    -- ON DELETE) ; toute fenêtre échue (bis < grenze) a ses notes échues aussi (dernier jour = bis)
    -- R4 (20261125390000) : une fenêtre sans fin est échue 3 ans après son DÉBUT (coalesce(bis, von) < grenze) ;
    -- ses notes partent avec elle, quelle que soit leur règle d'avant (aucune fenêtre effacée ne garde de note)
    delete from public.tagesbericht_uebergaben u using public.tagesbericht_fenster w
     where w.id = u.fenster_id and (coalesce(w.bis, (w.archiviert_am at time zone 'Europe/Berlin')::date) < grenze
                                    or coalesce(w.bis, w.von) < grenze);
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_uebergaben', n);
    delete from public.tagesbericht_fenster r where coalesce(r.bis, r.von) < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_fenster', n);
    nachher := jsonb_build_object(
      'tagesbericht_eintraege', (select count(*) from public.tagesbericht_eintraege),
      'tagesbericht_tage', (select count(*) from public.tagesbericht_tage),
      'tagesbericht_erinnerungen', (select count(*) from public.tagesbericht_erinnerungen),
      'tagesbericht_rueckmeldungen', (select count(*) from public.tagesbericht_rueckmeldungen),
      'tagesbericht_faden_gelesen', (select count(*) from public.tagesbericht_faden_gelesen),
      'tagesbericht_gf_punkte', (select count(*) from public.tagesbericht_gf_punkte),
      'tagesbericht_weitergaben', (select count(*) from public.tagesbericht_weitergaben),
      'tagesbericht_ziel_messpunkte', (select count(*) from public.tagesbericht_ziel_messpunkte),
      'tagesbericht_ziel_schritte', (select count(*) from public.tagesbericht_ziel_schritte),
      'tagesbericht_zielgespraech_ziele', (select count(*) from public.tagesbericht_zielgespraech_ziele),
      'tagesbericht_zielgespraeche', (select count(*) from public.tagesbericht_zielgespraeche),
      'tagesbericht_auftrag_empfang', (select count(*) from public.tagesbericht_auftrag_empfang),
      'tagesbericht_frist_erledigt', (select count(*) from public.tagesbericht_frist_erledigt),
      'tagesbericht_ziele', (select count(*) from public.tagesbericht_ziele),
      'tagesbericht_absagen', (select count(*) from public.tagesbericht_absagen),
      'tagesbericht_uebergaben', (select count(*) from public.tagesbericht_uebergaben),
      'tagesbericht_fenster', (select count(*) from public.tagesbericht_fenster));
    -- G2 (20261125410000) : les dossiers Ablauf échus quittent state:ketten, et eux seuls ; les autres entrées
    -- restent, dans leur ordre ; une version de plus (un client qui écrivait sur l'ancienne recharge)
    if cardinality(v_weg) > 0 then
      select coalesce(jsonb_agg(o.d order by o.i), '[]'::jsonb) into v_neu
        from jsonb_array_elements(v_kliste) with ordinality o(d, i) where not (o.i = any (v_weg));
      update public.app_state
         set value = v_neu::text, version = coalesce(v_ketten.version, 0) + 1, updated_at = now()
       where key = 'state:ketten' and version is not distinct from v_ketten.version;
      if not found then
        raise exception 'Ein anderes Gerät war schneller — nichts gelöscht' using errcode = 'PT409';
      end if;
    end if;
    geloescht := geloescht || jsonb_build_object('tagesbericht_ablauf_dossiers', cardinality(v_weg));
    nachher := nachher || jsonb_build_object('tagesbericht_ablauf_dossiers',
      (select count(*) from jsonb_array_elements(coalesce(v_neu, v_kliste, '[]'::jsonb)) o(d)
        where jsonb_typeof(o.d) = 'object' and o.d ->> 'kette' = 'funktion_folge'
          and left(coalesce(o.d ->> 'id', ''), 15) = 'funktion_folge:'));
    -- G2b (20261125420000) : les tâches des étapes des dossiers effacés quittent state:koordination, ELLES SEULES ;
    -- les autres tâches restent, dans leur ordre, et toutes les autres parts de la clé (ziele, berichte, …) aussi ;
    -- une version de plus, sous la version lue FOR UPDATE (un client qui écrivait sur l'ancienne recharge) ; PT409
    if v_aufg_weg > 0 then
      select coalesce(jsonb_agg(a.value order by a.i), '[]'::jsonb) into v_tneu
        from jsonb_array_elements(v_todos) with ordinality a(value, i)
       where not coalesce(jsonb_typeof(a.value) = 'object' and exists (select 1 from unnest(v_wegids) w(id)
             where left(coalesce(a.value ->> 'id', ''), length('kette:' || w.id || ':folge_')) = 'kette:' || w.id || ':folge_'
               and substr(a.value ->> 'id', length('kette:' || w.id || ':folge_') + 1) ~ '^[0-9]+$'), false);
      update public.app_state
         set value = jsonb_set(v_kparse, '{todos}', v_tneu)::text, version = coalesce(v_kver, 0) + 1, updated_at = now()
       where key = 'state:koordination' and version is not distinct from v_kver;
      if not found then
        raise exception 'Ein anderes Gerät war schneller — nichts gelöscht' using errcode = 'PT409';
      end if;
    end if;
    geloescht := geloescht || jsonb_build_object('tagesbericht_ablauf_aufgaben', v_aufg_weg);
    nachher := nachher || jsonb_build_object('tagesbericht_ablauf_aufgaben',
      (select count(*) from jsonb_array_elements(case when jsonb_typeof(coalesce(v_tneu, v_todos)) = 'array'
                                                      then coalesce(v_tneu, v_todos) else '[]'::jsonb end) a(value)
        where jsonb_typeof(a.value) = 'object' and coalesce(a.value ->> 'id', '') ~ '^kette:funktion_folge:.*:folge_[0-9]+$'));
    -- G2c (20261125430000) : le Verlauf et les rappels des dossiers effacés partent, EUX SEULS ; chaque clé
    -- d'app_state sous sa version lue FOR UPDATE (version + 1 ; PT409 si elle a bougé) ; les autres entrées restent,
    -- dans leur ordre ; la copie d'archive suit sa tranche
    for v_j in 1 .. coalesce(array_length(v_wkeys, 1), 0) loop
      update public.app_state
         set value = v_wwerte[v_j], version = coalesce(v_wvers[v_j], 0) + 1, updated_at = now()
       where key = v_wkeys[v_j] and version is not distinct from v_wvers[v_j];
      if not found then
        raise exception 'Ein anderes Gerät war schneller — nichts gelöscht' using errcode = 'PT409';
      end if;
    end loop;
    for v_j in 1 .. coalesce(array_length(v_akeys, 1), 0) loop
      update archiv.eventlog_kv_tage
         set value = v_awerte[v_j], octets = octet_length(v_awerte[v_j]), md5 = md5(v_awerte[v_j])
       where key = v_akeys[v_j];
    end loop;
    geloescht := geloescht || jsonb_build_object('tagesbericht_ablauf_verlauf', v_verl_weg,
      'tagesbericht_ablauf_verlauf_archiv', v_arch_weg, 'tagesbericht_ablauf_erinnerungen', v_erin_weg);
    nachher := nachher || jsonb_build_object('tagesbericht_ablauf_verlauf', v_verl_nach,
      'tagesbericht_ablauf_verlauf_archiv', v_arch_nach, 'tagesbericht_ablauf_erinnerungen', v_erin_nach);
  end if;
  -- COMPTE AVANT / APRÈS, table par table : vorher − geloescht = nachher, et au réel geloescht = faellig
  for t in select x.key from jsonb_each(vorher) x loop
    if (vorher ->> t)::int - (geloescht ->> t)::int <> (nachher ->> t)::int
       or (aus and (geloescht ->> t)::int <> (faellig ->> t)::int) then
      raise exception 'Zählung vor/nach stimmt nicht — nichts gelöscht' using errcode = 'P0001';   -- tout est annulé
    end if;
  end loop;
  z := jsonb_build_object('stichtag', s, 'grenze', grenze, 'ausgefuehrt', aus, 'vorher', vorher,
    'faellig', faellig, 'geloescht', geloescht, 'nachher', nachher);
  insert into public.tagesbericht_loeschprotokoll (stichtag, grenze, ausgefuehrt, zahlen)
  values (s, grenze, aus, z);
  return z;
end;
$$;
comment on function public.tagesbericht_aufbewahrung_purgen(date, boolean) is
  'Tagesbericht A+ (Q5) + A+3 : Aufbewahrungslöschung, GESCHLOSSENE LISTE (tagesbericht_eintraege, _tage, _erinnerungen, _rueckmeldungen, _faden_gelesen, _gf_punkte, _weitergaben, _ziel_messpunkte, _ziel_schritte, _zielgespraech_ziele, _zielgespraeche, _auftrag_empfang, _ziele, _absagen, _fenster, _uebergaben — D4 20261125320000, vor _fenster gelöscht ; E4 20261125360000 : Zielgespräch mit datum vor der Grenze, Verknüpfungen zuerst, vor _ziele ; ein von einem behaltenen Zielgespräch zitiertes Ziel bleibt ; G1 20261125370000 : Empfangsjournal mit datum vor der Grenze, der Auftrag bleibt ; R4 20261125390000 : ein Fenster ohne bis (bis auf Weiteres) mit von vor der Grenze, samt seinen Übergabe-Notizen ; G2 20261125410000 : Ablauf-Dossiers (funktion_folge in state:ketten, sonst nichts dort) mit Ende vor der Grenze — Ende = letzte datierte Tatsache des Ablaufs, sonst sein Beginn ; G2b 20261125420000 : mit jedem gelöschten Ablauf-Dossier die Aufgaben seiner Schritte (state:koordination, kette:<Dossier>:folge_<n>), sonst keine Aufgabe ; G2c 20261125430000 : mit jedem gelöschten Ablauf-Dossier seine Verlaufseinträge (kette_* zum Dossier, aufgabe_* zu seinen Aufgaben ; state:eventlog*, archiv.eventlog_kv_tage — nicht event_log), und die Erinnerungen seiner Aufgaben (state:aufgabenerinnerung, -zurueck) ; keine Benachrichtigung ; D5 20261126120000 : Frist-Erledigungen (tagesbericht_frist_erledigt) mit faellig_am vor der Grenze, die Frist-Regel bleibt), Tag des Jahres J bis 31.12.(J+3); Übergabe-Notiz: letzter Tag ihres Fensters. Standard: Probelauf (ohne Sperre). Echt nur mit read_from tagesbericht:aufbewahrung_loeschen = an. Stichtag 01.01.2026 bis heute. Nur service_role.';
revoke all on function public.tagesbericht_aufbewahrung_purgen(date, boolean) from public, anon, authenticated;
grant execute on function public.tagesbericht_aufbewahrung_purgen(date, boolean) to service_role;
