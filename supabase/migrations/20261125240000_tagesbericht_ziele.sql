-- =============================================================================
-- 20261125240000 · TAGESBERICHT — E1 : ZIELE (Funktionsziele, Entwicklungsziele, Zielbezug, Jauges).
-- Concept v7 §4 « E » (ACCEPTÉ par le propriétaire), axe T4 (objectifs et jauges) ; décisions §0 Q4 (objectifs de
-- fonction ET objectifs personnels de développement) et « Décisions TB.2 » (E : objectifs de fonction
-- trimestriels ; petites fonctions : comptes retirés des jauges ; objectifs d'autres modules NON reliés).
-- Base : 20261124210000 (posée en prod, INCHANGÉE), 20261124220000, 20261124230000, 20261125000000,
-- 20261125100000, 20261125110000 — aucune de leurs fonctions n'est redéfinie ici.
-- Intégration TB.2 (garde K14 wortlaut-532) : le début du trimestre civil est calculé sur la DATE seule, par
-- make_date(année, (trimestre − 1) × 3 + 1, 1) — jamais « ::timestamp)::date » ; même règle, mêmes jours.
-- =============================================================================
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée ; AUCUN droit neuf ou retiré ;
-- AUCUN DELETE ; AUCUNE écriture dans event_log ni app_state) :
--  ① trois tables (RLS ACTIVÉE, AUCUNE policy, tout REVOKÉ ; classe betrieb ; jamais de DELETE : archiviert_am) :
--    · tagesbericht_ziele           art 'funktion' (Funktionsziel : une fonction, UN TRIMESTRE CIVIL, posé par la
--                                   leitung, AUCUNE colonne de personne) | art 'person' (Entwicklungsziel : une
--                                   personne bureau, SANS verdict — ni ergebnis, ni warum, ni Messpunkt — ; son
--                                   « stand » est tenu par la personne seule). Mesure : messart 'messpunkt'
--                                   (relevé MANUEL daté : richtung, startwert, zielwert), 'meilensteine', 'janein'.
--                                   Aucun branchement sur les indicateurs calculés d'autres modules dans ce lot.
--    · tagesbericht_ziel_schritte   les Meilensteine d'un objectif (sans auteur : jamais d'uuid)
--    · tagesbericht_ziel_messpunkte un relevé daté (unique par objectif et jour ; corrigé = korrekturen garde
--                                   l'ancien NOMBRE)
--    + deux colonnes NULLABLES, sans défaut, sur tagesbericht_eintraege : ziel_id (« Bezug zu Ziel », un au plus
--    par tâche et par jour) et hindernis_art (liste FERMÉE) ; un trigger (R2) remet hindernis_art à null quand le
--    texte « Zielbezug & Hindernisse » est vidé ou schwärzé. Le texte « Zielbezug & Hindernisse » reste libre ;
--    le serveur ne le lit jamais pour en déduire quoi que ce soit. La purge (20261125110000) efface ces colonnes
--    avec la ligne ; Schwärzen (20261125100000) n'y touche pas (une catégorie fermée, jamais un texte).
--  ② l'interrupteur PROPRE read_from["tagesbericht:ziele"] = "an", EN PLUS de read_from["tagesbericht:modul"] ;
--    l'une ou l'autre absente (ou autre valeur) = AUS : toute RPC de ce fichier refuse (42501), rien lu ni écrit.
--    tagesbericht_tag_schreiben, tagesbericht_lesen, tagesbericht_team : INCHANGÉS (AUS = Stufe A au bit près).
--  ③ QUI : tagesbericht_konto() (module, anon, profil inactif, Mitarbeiter → 42501 ; 'leitung' = le droit
--    EXISTANT sonder.vollzugriff | 'buero'), PUIS la clé. Aucun droit neuf.
--  ④ RPC (EXECUTE à authenticated et service_role ; jamais anon) :
--    · tagesbericht_ziele_lesen(von, bis)          leitung : tous les objectifs ; bureau : les Funktionsziele des
--                                                  fonctions qu'il tient ou remplace dans la période + SES
--                                                  Entwicklungsziele (jamais ceux d'un autre) ; ses propres Bezüge.
--    · tagesbericht_ziele_schreiben(ops)           tout ou rien ; LISTE BLANCHE des clés de chaque op (toute
--                                                  autre clé → 22023) ; ziel / schritt / abschluss / janein :
--                                                  leitung ; stand : la personne de l'Entwicklungsziel SEULE.
--    · tagesbericht_messpunkt_schreiben(ziel, datum, wert, notiz)   leitung ou titulaire (haupt) de la fonction
--                                                  ce jour-là ; date future, hors période, valeur absente → 22023.
--    · tagesbericht_zielbezug_schreiben(datum, bezuege)   SON jour : « Bezug zu Ziel » et « Hindernis » + Art
--                                                  d'une tâche qui a déjà son entrée ; objectif en vigueur ce
--                                                  jour-là, de la fonction de la tâche (ou son propre
--                                                  Entwicklungsziel) ; Hindernis sans texte → 22023 ; changement
--                                                  noté dans korrekturen (jamais un contenu) ; la version du jour
--                                                  NE CHANGE PAS (l'éditeur du jour garde la sienne).
--    · tagesbericht_ziele_jauge(von, bis)          leitung : UN trimestre civil entier (sinon 22023) ; comptes PAR
--                                                  FONCTION, agrégés AU SERVEUR ; ne rend JAMAIS profil_id ni le
--                                                  nombre d'auteurs ; moins de 2 auteurs sur une fonction dans la
--                                                  période → compte retiré (klein ; une ligne klein par fonction
--                                                  klein) ; total d'équipe TU (null) quand sa part klein vient d'une
--                                                  seule personne (R2) ; Hindernis compté seulement avec son texte ; « wiederkehrend » = même
--                                                  Art, même fonction, ≥ 3 jours ouvrés distincts dans 10 jours
--                                                  ouvrés ; les Entwicklungsziele n'entrent dans AUCUN compte.
--                                                  Correctif E (seuil PAR CASE) : une case fonction × Art de moins
--                                                  de 2 auteurs est tue comme une case vide, versée à la part
--                                                  cachée du total d'équipe (tu si une seule personne derrière).
--    · tagesbericht_hindernis_auszuege(funktion, art, von, bis)   leitung : un trimestre entier ; extraits (date,
--                                                  tâche, texte) SANS auteur ; fonction klein ou case de moins de
--                                                  2 auteurs → aucun extrait.
--  ⑤ internes (EXECUTE service_role seul) : tagesbericht_ziele_an(), tagesbericht_ziele_konto(),
--    tagesbericht_hindernis_arten(), tagesbericht_werktag_nr(date), tagesbericht_ziel_json(uuid) ; trigger
--    tagesbericht_hindernis_ohne_text() (R2) sur tagesbericht_eintraege.
--
-- GARDE (« Brandmauer ») : aucune échelle, aucune note, aucun classement, aucun lien avec une rémunération.
-- Les colonnes des trois tables sont une liste fermée (banc) ; les clés d'op aussi ; aucun objet hors du module
-- n'est lu ni écrit ; aucune fonction ni table d'un autre module n'est citée.
--
-- ROLLBACK : la clé read_from["tagesbericht:ziele"] = "aus" éteint tout (42501). Complet (jamais joué d'office) :
-- supabase/rollback/20261125240000_tagesbericht_ziele_inverse.sql (les fonctions tombent ; tables et colonnes
-- RESTENT avec leurs valeurs et se relisent au re-aller).
-- Fiche : docs/schalter/tagesbericht-ziele.md
-- Bancs : src/modules/tagesbericht/__tests__/ziele-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.tagesbericht_ziele (
  id            uuid primary key,
  art           text not null check (art in ('funktion', 'person')),
  funktion_id   text references public.tagesbericht_funktionen (id),
  profil_id     uuid references public.profiles (id),
  titel         text not null check (length(btrim(titel)) between 1 and 120),
  beschreibung  text check (beschreibung is null or length(beschreibung) <= 2000),
  von           date not null,
  bis           date not null,
  messart       text not null check (messart in ('messpunkt', 'meilensteine', 'janein')),
  richtung      text check (richtung is null or richtung in ('hoechstens', 'mindestens')),
  startwert     int  check (startwert is null or startwert between 0 and 1000000),
  zielwert      int  check (zielwert is null or zielwert between 0 and 1000000),
  einheit       text check (einheit is null or length(btrim(einheit)) between 1 and 40),
  erfuellt_am   date,
  status        text not null default 'aktiv' check (status in ('aktiv', 'abgeschlossen')),
  ergebnis      text check (ergebnis is null or ergebnis in ('erreicht', 'teilweise', 'nicht_erreicht')),
  warum         text check (warum is null or length(warum) <= 2000),
  stand         text check (stand is null or stand in ('offen', 'in_arbeit', 'erledigt', 'zurueckgestellt')),
  stand_notiz   text check (stand_notiz is null or length(stand_notiz) <= 500),
  folgt_auf     uuid references public.tagesbericht_ziele (id),
  version       int  not null default 1 check (version >= 1),
  gesetzt_von   uuid,
  erstellt_am   timestamptz not null default now(),
  geaendert_am  timestamptz not null default now(),
  geaendert_von uuid,
  archiviert_am timestamptz,
  korrekturen   jsonb not null default '[]'::jsonb,
  check (bis >= von and bis - von <= 400),
  -- Funktionsziel : une fonction, aucune personne, un trimestre civil, aucun stand
  check (art <> 'funktion' or (funktion_id is not null and profil_id is null and stand is null and stand_notiz is null
         and von = make_date(extract(year from von)::int, (extract(quarter from von)::int - 1) * 3 + 1, 1)
         and bis = (make_date(extract(year from von)::int, (extract(quarter from von)::int - 1) * 3 + 1, 1) + interval '3 months')::date - 1)),
  -- Entwicklungsziel : une personne, aucune fonction, AUCUN verdict, aucun relevé chiffré, un stand
  check (art <> 'person' or (profil_id is not null and funktion_id is null and ergebnis is null and warum is null
         and messart <> 'messpunkt' and erfuellt_am is null and status = 'aktiv' and stand is not null)),
  check ((messart = 'messpunkt') = (richtung is not null and startwert is not null and zielwert is not null)),
  check (messart = 'messpunkt' or einheit is null),
  check (messart = 'janein' or erfuellt_am is null),
  check ((status = 'abgeschlossen') = (ergebnis is not null)),
  check (ergebnis is null or ergebnis = 'erreicht' or length(btrim(coalesce(warum, ''))) > 0)
);
create index if not exists tagesbericht_ziele_funktion_idx on public.tagesbericht_ziele (funktion_id);
create index if not exists tagesbericht_ziele_profil_idx on public.tagesbericht_ziele (profil_id);

create table if not exists public.tagesbericht_ziel_schritte (
  id            uuid primary key,
  ziel_id       uuid not null references public.tagesbericht_ziele (id),
  titel         text not null check (length(btrim(titel)) between 1 and 120),
  position      int  not null default 0 check (position between 0 and 99),
  erledigt_am   date,
  geaendert_am  timestamptz not null default now(),
  archiviert_am timestamptz
);
create index if not exists tagesbericht_ziel_schritte_ziel_idx on public.tagesbericht_ziel_schritte (ziel_id);

create table if not exists public.tagesbericht_ziel_messpunkte (
  id            uuid primary key default gen_random_uuid(),
  ziel_id       uuid not null references public.tagesbericht_ziele (id),
  datum         date not null,
  wert          int  not null check (wert between 0 and 1000000),
  notiz         text check (notiz is null or length(notiz) <= 500),
  erfasst_am    timestamptz not null default now(),
  erfasst_von   uuid,
  korrekturen   jsonb not null default '[]'::jsonb,
  unique (ziel_id, datum)
);

alter table public.tagesbericht_eintraege add column if not exists ziel_id uuid references public.tagesbericht_ziele (id);
alter table public.tagesbericht_eintraege add column if not exists hindernis_art text
  check (hindernis_art is null or hindernis_art in ('rueckmeldung', 'information', 'technik', 'kapazitaet', 'extern', 'sonstiges'));
create index if not exists tagesbericht_eintraege_ziel_idx on public.tagesbericht_eintraege (ziel_id);

comment on table public.tagesbericht_ziele is
  'Tagesbericht E (25.11.2026) : Funktionsziel (Funktion, Quartal, Leitung) oder Entwicklungsziel (Person, ohne Ergebnis; Stand führt die Person). Nur über RPC. Nie löschen, archivieren.';
comment on table public.tagesbericht_ziel_schritte is
  'Tagesbericht E : Meilensteine eines Ziels (ohne Urheber). Nur über RPC.';
comment on table public.tagesbericht_ziel_messpunkte is
  'Tagesbericht E : datierter Messpunkt eines Funktionsziels (von Hand, Stand der Arbeit, nicht der Person). Nur über RPC.';
comment on column public.tagesbericht_eintraege.ziel_id is
  'Tagesbericht E : Bezug zu Ziel (höchstens eins je Aufgabe und Tag). Nur über tagesbericht_zielbezug_schreiben.';
comment on column public.tagesbericht_eintraege.hindernis_art is
  'Tagesbericht E : Art des Hindernisses (geschlossene Liste). Nur über tagesbericht_zielbezug_schreiben.';

-- R2 (relecture M3-3b, constat 2) : un Hindernis n'existe qu'avec son texte. Quand « Zielbezug & Hindernisse » est
-- vidé (tagesbericht_tag_schreiben, Stufe A, inchangée) ou schwärzé (Art. 17, 20261125100000 / 20261125120000,
-- inchangées), l'Art retombe à null dans la même écriture. Clé AUS : hindernis_art est toujours null, le trigger ne
-- change rien (Stufe A au bit près). Aucune donnée existante touchée à la pose.
create or replace function public.tagesbericht_hindernis_ohne_text()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.zielbezug is null and new.hindernis_art is not null then
    new.hindernis_art := null;
  end if;
  return new;
end;
$$;
revoke all on function public.tagesbericht_hindernis_ohne_text() from public, anon, authenticated;
grant execute on function public.tagesbericht_hindernis_ohne_text() to service_role;
create or replace trigger tagesbericht_eintraege_hindernis_ohne_text
  before insert or update of zielbezug, hindernis_art on public.tagesbericht_eintraege
  for each row execute function public.tagesbericht_hindernis_ohne_text();

do $do$
declare
  t text;
begin
  foreach t in array array['tagesbericht_ziele', 'tagesbericht_ziel_schritte', 'tagesbericht_ziel_messpunkte'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end
$do$;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('tagesbericht_ziele', 'betrieb', 'Tagesbericht E (25.11.2026) : Funktions- und Entwicklungsziele, ohne Urteil über die Person.', null, 0),
  ('tagesbericht_ziel_schritte', 'betrieb', 'Tagesbericht E : Meilensteine eines Ziels.', null, 0),
  ('tagesbericht_ziel_messpunkte', 'betrieb', 'Tagesbericht E : datierte Messpunkte eines Funktionsziels.', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ② / ③ / ⑤ -------------------------------------------------------------------
create or replace function public.tagesbericht_ziele_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'tagesbericht:ziele' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.tagesbericht_ziele_an() is
  'Tagesbericht E : read_from["tagesbericht:ziele"] = "an" (zusätzlich zu tagesbericht:modul). Absent = AUS.';
revoke all on function public.tagesbericht_ziele_an() from public, anon, authenticated;
grant execute on function public.tagesbericht_ziele_an() to service_role;

-- 'leitung' | 'buero' : tagesbericht_konto() d'abord (module, anon, inactif, non bureau → 42501), puis la clé.
create or replace function public.tagesbericht_ziele_konto()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k text := public.tagesbericht_konto();
begin
  if not public.tagesbericht_ziele_an() then
    raise exception 'Ziele sind ausgeschaltet' using errcode = '42501';
  end if;
  return k;
end;
$$;
revoke all on function public.tagesbericht_ziele_konto() from public, anon, authenticated;
grant execute on function public.tagesbericht_ziele_konto() to service_role;

-- La liste FERMÉE des Arten d'obstacle (= HINDERNIS_ARTEN de src/modules/tagesbericht/ziele.js, juge le banc).
create or replace function public.tagesbericht_hindernis_arten()
returns text[]
language sql
immutable
set search_path = ''
as $$ select array['rueckmeldung', 'information', 'technik', 'kapazitaet', 'extern', 'sonstiges']::text[] $$;
revoke all on function public.tagesbericht_hindernis_arten() from public, anon, authenticated;
grant execute on function public.tagesbericht_hindernis_arten() to service_role;

-- Le rang d'un jour ouvré (lundi–vendredi ; samedi et dimanche prennent le rang du vendredi) : deux jours
-- ouvrés distincts ont deux rangs distincts, « 10 jours ouvrés » = un écart de rang ≤ 9.
create or replace function public.tagesbericht_werktag_nr(p date)
returns int
language sql
immutable
set search_path = ''
as $$
  select (floor((p - date '2024-01-01') / 7.0))::int * 5 + least(extract(isodow from p)::int, 5) - 1;
$$;
revoke all on function public.tagesbericht_werktag_nr(date) from public, anon, authenticated;
grant execute on function public.tagesbericht_werktag_nr(date) to service_role;

-- Un objectif, tel que l'écran le lit. profil_id seulement pour un Entwicklungsziel (jamais sur un
-- Funktionsziel : il n'en a pas) ; aucun auteur de Messpunkt, aucun auteur de Meilenstein.
create or replace function public.tagesbericht_ziel_json(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
           'id', z.id, 'art', z.art, 'funktion_id', z.funktion_id,
           'profil_id', case when z.art = 'person' then z.profil_id end,
           'titel', z.titel, 'beschreibung', z.beschreibung, 'von', z.von, 'bis', z.bis,
           'messart', z.messart, 'richtung', z.richtung, 'startwert', z.startwert, 'zielwert', z.zielwert,
           'einheit', z.einheit, 'erfuellt_am', z.erfuellt_am, 'status', z.status, 'ergebnis', z.ergebnis,
           'warum', z.warum, 'stand', z.stand, 'stand_notiz', z.stand_notiz, 'folgt_auf', z.folgt_auf,
           'version', z.version,
           'faellig', z.art = 'funktion' and z.status = 'aktiv' and z.bis < public.tagesbericht_heute(),
           'schritte', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'titel', s.titel, 'position', s.position,
                           'erledigt_am', s.erledigt_am) order by s.position, s.titel)
                          from public.tagesbericht_ziel_schritte s where s.ziel_id = z.id and s.archiviert_am is null), '[]'::jsonb),
           'messpunkte', coalesce((select jsonb_agg(jsonb_build_object('datum', m.datum, 'wert', m.wert, 'notiz', m.notiz) order by m.datum)
                            from public.tagesbericht_ziel_messpunkte m where m.ziel_id = z.id), '[]'::jsonb))
    from public.tagesbericht_ziele z where z.id = p_id;
$$;
revoke all on function public.tagesbericht_ziel_json(uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_ziel_json(uuid) to service_role;

-- ④ ---------------------------------------------------------------------------
-- Lire les objectifs d'une période (≤ 400 jours) et SES propres Bezüge.
create or replace function public.tagesbericht_ziele_lesen(p_von date, p_bis date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_ziele_konto();
  ich uuid := auth.uid();
  v_funk text[];
begin
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 400 then
    raise exception 'Zeitraum ungültig (höchstens 400 Tage)' using errcode = '22023';
  end if;
  -- bureau : les fonctions qu'il tient ou remplace (affectation non archivée) dans la période
  select coalesce(array_agg(distinct z.funktion_id), '{}') into v_funk
    from public.tagesbericht_zuordnungen z
   where z.profil_id = ich and z.archiviert_am is null
     and z.gueltig_ab <= p_bis and (z.gueltig_bis is null or z.gueltig_bis >= p_von);
  -- (remarque k97p n° 1) + les fonctions des tâches REÇUES (B, Weitergabe acceptée) dans la période, par
  -- tagesbericht_themen_am (branche Weitergabe sous la clé tagesbericht:dialog ; AUS : rien de plus) : sous une tâche
  -- reçue, « Bezug zu Ziel » propose le Funktionsziel de la fonction de cette tâche (zielbezug_schreiben l'accepte)
  if v_konto <> 'leitung' then
    v_funk := v_funk || coalesce((select array_agg(distinct a.funktion_id)
                                    from generate_series(p_von, p_bis, interval '1 day') d,
                                         public.tagesbericht_themen_am(ich, d::date) a
                                   where a.art = 'weitergabe'), '{}');
  end if;
  return jsonb_build_object(
    'heute', public.tagesbericht_heute(),
    'hindernis_arten', to_jsonb(public.tagesbericht_hindernis_arten()),
    'ziele', coalesce((select jsonb_agg(public.tagesbericht_ziel_json(z.id)
                         order by z.art, (select f.position from public.tagesbericht_funktionen f where f.id = z.funktion_id),
                                  z.funktion_id, z.von, z.titel, z.id)
                         from public.tagesbericht_ziele z
                        where z.archiviert_am is null and z.von <= p_bis and z.bis >= p_von
                          and ((z.art = 'funktion' and (v_konto = 'leitung' or z.funktion_id = any (v_funk)))
                               or (z.art = 'person' and (v_konto = 'leitung' or z.profil_id = ich)))), '[]'::jsonb),
    'bezuege', coalesce((select jsonb_agg(jsonb_build_object('datum', g.datum, 'thema_id', e.thema_id,
                           'ziel_id', e.ziel_id, 'hindernis_art', e.hindernis_art) order by g.datum, e.thema_id)
                           from public.tagesbericht_eintraege e
                           join public.tagesbericht_tage g on g.id = e.tag_id
                          where g.profil_id = ich and g.archiviert_am is null and g.datum between p_von and p_bis
                            and (e.ziel_id is not null or e.hindernis_art is not null)), '[]'::jsonb)
  );
end;
$$;
revoke execute on function public.tagesbericht_ziele_lesen(date, date) from public, anon;
grant execute on function public.tagesbericht_ziele_lesen(date, date) to authenticated, service_role;

-- Tenir les objectifs : 1 à 50 opérations, EN BLOC (tout ou rien). Chaque op n'admet QUE ses clés (liste
-- blanche) : une clé de plus → 22023, rien écrit.
--   { art:'ziel', id, typ:'funktion'|'person', funktion_id | profil_id, titel, beschreibung, von, bis, messart,
--     richtung, startwert, zielwert, einheit, folgt_auf, version, archiviert }          leitung
--   { art:'schritt', id, ziel_id, titel, position, erledigt, archiviert }              leitung ; Entwicklungsziel :
--                                                                                      aussi la personne
--   { art:'stand', ziel_id, stand, notiz, version }                                     la personne SEULE
--   { art:'abschluss', ziel_id, ergebnis, warum, version }                             leitung, Funktionsziel
--   { art:'janein', ziel_id, erfuellt, version }                                       leitung, Funktionsziel Ja/Nein
create or replace function public.tagesbericht_ziele_schreiben(p_ops jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_ziele_konto();
  ich uuid := auth.uid();
  v_heute date := public.tagesbericht_heute();
  o jsonb;
  n int := 0;
  k text;
  v_erlaubt text[];
  v_id uuid;
  v_z public.tagesbericht_ziele;
  v_s public.tagesbericht_ziel_schritte;
  v_von date;
  v_bis date;
  v_typ text;
  v_mess text;
  v_felder text[];
  v_vor public.tagesbericht_ziele;
  v_ids jsonb := '[]'::jsonb;
begin
  if p_ops is null or jsonb_typeof(p_ops) <> 'array' or jsonb_array_length(p_ops) = 0 or jsonb_array_length(p_ops) > 50 then
    raise exception 'Eingabe ungültig — 1 bis 50 Änderungen' using errcode = '22023';
  end if;
  begin
  for o in select * from jsonb_array_elements(p_ops) loop
    if jsonb_typeof(o) <> 'object' then raise exception 'Änderung ungültig' using errcode = '22023'; end if;
    v_erlaubt := case o ->> 'art'
      when 'ziel' then array['art', 'id', 'typ', 'funktion_id', 'profil_id', 'titel', 'beschreibung', 'von', 'bis', 'messart',
                             'richtung', 'startwert', 'zielwert', 'einheit', 'folgt_auf', 'version', 'archiviert']
      when 'schritt' then array['art', 'id', 'ziel_id', 'titel', 'position', 'erledigt', 'archiviert']
      when 'stand' then array['art', 'ziel_id', 'stand', 'notiz', 'version']
      when 'abschluss' then array['art', 'ziel_id', 'ergebnis', 'warum', 'version']
      when 'janein' then array['art', 'ziel_id', 'erfuellt', 'version']
      else null end;
    if v_erlaubt is null then
      raise exception 'Änderung Nr. % ungültig — Art unbekannt: %', n + 1, coalesce(o ->> 'art', '—') using errcode = '22023';
    end if;
    for k in select jsonb_object_keys(o) loop
      if not k = any (v_erlaubt) then
        raise exception 'Änderung Nr. % ungültig — Feld nicht vorgesehen: %', n + 1, k using errcode = '22023';
      end if;
    end loop;

    if o ->> 'art' = 'ziel' then
      if v_konto <> 'leitung' then raise exception 'Keine Berechtigung — Ziele setzt die Leitung' using errcode = '42501'; end if;
      v_id := (o ->> 'id')::uuid;
      if v_id is null then raise exception 'Änderung Nr. % ungültig — Ziel ohne Kennung', n + 1 using errcode = '22023'; end if;
      select * into v_z from public.tagesbericht_ziele x where x.id = v_id for update;
      if v_z.id is not null then
        -- un objectif existant : jamais une autre sorte, une autre fonction, une autre personne
        if (o ? 'typ' and o ->> 'typ' is distinct from v_z.art)
           or (o ? 'funktion_id' and o ->> 'funktion_id' is distinct from v_z.funktion_id)
           or (o ? 'profil_id' and (o ->> 'profil_id')::uuid is distinct from v_z.profil_id) then
          raise exception 'Änderung Nr. % ungültig — ein Ziel wechselt nie Art, Funktion oder Person', n + 1 using errcode = '22023';
        end if;
        if (o ->> 'version')::int is distinct from v_z.version then
          raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';   -- R0 : version dépassée = PT409 (HTTP 409, jamais rejoué)
        end if;
        if v_z.status = 'abgeschlossen' and not coalesce((o ->> 'archiviert')::boolean, false) then
          raise exception 'Änderung Nr. % ungültig — das Ziel ist abgeschlossen (verlängern = neues Ziel mit „folgt auf“)', n + 1 using errcode = '22023';
        end if;
      end if;
      v_typ := coalesce(v_z.art, o ->> 'typ');
      v_mess := coalesce(o ->> 'messart', v_z.messart);
      v_von := coalesce((o ->> 'von')::date, v_z.von);
      v_bis := coalesce((o ->> 'bis')::date, v_z.bis);
      if v_typ is null or v_typ not in ('funktion', 'person') then
        raise exception 'Änderung Nr. % ungültig — Zielart: funktion oder person', n + 1 using errcode = '22023';
      end if;
      if length(btrim(coalesce(o ->> 'titel', v_z.titel, ''))) not between 1 and 120 then
        raise exception 'Änderung Nr. % ungültig — Titel (1 bis 120 Zeichen) nötig', n + 1 using errcode = '22023';
      end if;
      if v_mess is null or v_mess not in ('messpunkt', 'meilensteine', 'janein') then
        raise exception 'Änderung Nr. % ungültig — Messart: messpunkt, meilensteine oder janein', n + 1 using errcode = '22023';
      end if;
      if v_von is null or v_bis is null or v_bis < v_von then
        raise exception 'Änderung Nr. % ungültig — Zeitraum (von, bis) nötig', n + 1 using errcode = '22023';
      end if;
      if v_typ = 'funktion' then
        if v_z.id is null and not exists (select 1 from public.tagesbericht_funktionen f where f.id = o ->> 'funktion_id' and f.archiviert_am is null) then
          raise exception 'Änderung Nr. % ungültig — Funktion unbekannt', n + 1 using errcode = '22023';
        end if;
        if v_von <> make_date(extract(year from v_von)::int, (extract(quarter from v_von)::int - 1) * 3 + 1, 1) or v_bis <> (make_date(extract(year from v_von)::int, (extract(quarter from v_von)::int - 1) * 3 + 1, 1) + interval '3 months')::date - 1 then
          raise exception 'Änderung Nr. % ungültig — ein Funktionsziel gilt genau ein Quartal', n + 1 using errcode = '22023';
        end if;
        if v_mess = 'messpunkt' and (coalesce(o ->> 'richtung', v_z.richtung) is null
             or coalesce((o ->> 'startwert')::int, v_z.startwert) is null or coalesce((o ->> 'zielwert')::int, v_z.zielwert) is null) then
          raise exception 'Änderung Nr. % ungültig — Messpunkt: Richtung, Startwert und Zielwert nötig', n + 1 using errcode = '22023';
        end if;
      else
        if v_z.id is null and not exists (select 1 from public.profiles p where p.id = (o ->> 'profil_id')::uuid
                                             and p.role = 'disposition' and coalesce(p.aktiv, true)) then
          raise exception 'Änderung Nr. % ungültig — Entwicklungsziel: nur ein aktives Büro-Konto', n + 1 using errcode = '22023';
        end if;
        if v_mess = 'messpunkt' or o ? 'richtung' or o ? 'startwert' or o ? 'zielwert' or o ? 'einheit' then
          raise exception 'Änderung Nr. % ungültig — ein Entwicklungsziel hat keine Kennzahl (Meilensteine oder Ja/Nein)', n + 1 using errcode = '22023';
        end if;
        if v_bis - v_von > 400 then
          raise exception 'Änderung Nr. % ungültig — höchstens 400 Tage', n + 1 using errcode = '22023';
        end if;
      end if;
      if o ->> 'folgt_auf' is not null then
        select * into v_vor from public.tagesbericht_ziele x where x.id = (o ->> 'folgt_auf')::uuid;
        if v_vor.id is null or v_vor.id = v_id or v_vor.art <> v_typ
           or v_vor.funktion_id is distinct from coalesce(v_z.funktion_id, o ->> 'funktion_id')
           or v_vor.profil_id is distinct from coalesce(v_z.profil_id, (o ->> 'profil_id')::uuid) then
          raise exception 'Änderung Nr. % ungültig — „folgt auf“: ein Ziel derselben Funktion bzw. Person', n + 1 using errcode = '22023';
        end if;
      end if;
      if v_z.id is null then
        insert into public.tagesbericht_ziele (id, art, funktion_id, profil_id, titel, beschreibung, von, bis, messart,
          richtung, startwert, zielwert, einheit, stand, folgt_auf, gesetzt_von, geaendert_von, archiviert_am)
        values (v_id, v_typ, case when v_typ = 'funktion' then o ->> 'funktion_id' end,
          case when v_typ = 'person' then (o ->> 'profil_id')::uuid end,
          btrim(o ->> 'titel'), nullif(btrim(coalesce(o ->> 'beschreibung', '')), ''), v_von, v_bis, v_mess,
          case when v_mess = 'messpunkt' then o ->> 'richtung' end,
          case when v_mess = 'messpunkt' then (o ->> 'startwert')::int end,
          case when v_mess = 'messpunkt' then (o ->> 'zielwert')::int end,
          case when v_mess = 'messpunkt' then nullif(btrim(coalesce(o ->> 'einheit', '')), '') end,
          case when v_typ = 'person' then 'offen' end, (o ->> 'folgt_auf')::uuid, ich, ich,
          case when coalesce((o ->> 'archiviert')::boolean, false) then now() end);
      else
        -- seulement les NOMS des champs changés, jamais un contenu
        select coalesce(array_agg(k2 order by k2), '{}') into v_felder
          from jsonb_object_keys(o) k2
         where k2 in ('titel', 'beschreibung', 'von', 'bis', 'messart', 'richtung', 'startwert', 'zielwert', 'einheit', 'folgt_auf', 'archiviert');
        update public.tagesbericht_ziele z set
          titel = coalesce(btrim(o ->> 'titel'), z.titel),
          beschreibung = case when o ? 'beschreibung' then nullif(btrim(coalesce(o ->> 'beschreibung', '')), '') else z.beschreibung end,
          von = v_von, bis = v_bis, messart = v_mess,
          richtung = case when v_mess = 'messpunkt' then coalesce(o ->> 'richtung', z.richtung) end,
          startwert = case when v_mess = 'messpunkt' then coalesce((o ->> 'startwert')::int, z.startwert) end,
          zielwert = case when v_mess = 'messpunkt' then coalesce((o ->> 'zielwert')::int, z.zielwert) end,
          einheit = case when v_mess = 'messpunkt' then (case when o ? 'einheit' then nullif(btrim(coalesce(o ->> 'einheit', '')), '') else z.einheit end) end,
          erfuellt_am = case when v_mess = 'janein' then z.erfuellt_am end,
          folgt_auf = case when o ? 'folgt_auf' then (o ->> 'folgt_auf')::uuid else z.folgt_auf end,
          archiviert_am = case when o ? 'archiviert' then (case when (o ->> 'archiviert')::boolean then coalesce(z.archiviert_am, now()) end)
                               else z.archiviert_am end,
          version = z.version + 1, geaendert_am = now(), geaendert_von = ich,
          korrekturen = z.korrekturen || jsonb_build_object('art', 'geaendert', 'felder', to_jsonb(v_felder), 'am', now(), 'durch', 'leitung')
         where z.id = v_id;
      end if;
      v_ids := v_ids || to_jsonb(v_id);

    elsif o ->> 'art' = 'schritt' then
      v_id := (o ->> 'id')::uuid;
      select * into v_z from public.tagesbericht_ziele x where x.id = (o ->> 'ziel_id')::uuid for update;
      if v_id is null or v_z.id is null or v_z.archiviert_am is not null then
        raise exception 'Änderung Nr. % ungültig — Meilenstein: Kennung und Ziel nötig', n + 1 using errcode = '22023';
      end if;
      if not (v_konto = 'leitung' or (v_z.art = 'person' and v_z.profil_id = ich)) then
        raise exception 'Keine Berechtigung' using errcode = '42501';
      end if;
      if v_z.messart <> 'meilensteine' or v_z.status = 'abgeschlossen' then
        raise exception 'Änderung Nr. % ungültig — dieses Ziel hat keine offenen Meilensteine', n + 1 using errcode = '22023';
      end if;
      select * into v_s from public.tagesbericht_ziel_schritte s where s.id = v_id for update;
      if v_s.id is not null and v_s.ziel_id <> v_z.id then
        raise exception 'Änderung Nr. % ungültig — ein Meilenstein wechselt nie das Ziel', n + 1 using errcode = '22023';
      end if;
      if v_s.id is null then
        if length(btrim(coalesce(o ->> 'titel', ''))) not between 1 and 120 then
          raise exception 'Änderung Nr. % ungültig — Meilenstein: Titel (1 bis 120 Zeichen) nötig', n + 1 using errcode = '22023';
        end if;
        if (select count(*) from public.tagesbericht_ziel_schritte s where s.ziel_id = v_z.id and s.archiviert_am is null) >= 12 then
          raise exception 'Änderung Nr. % ungültig — höchstens 12 Meilensteine', n + 1 using errcode = '22023';
        end if;
        insert into public.tagesbericht_ziel_schritte (id, ziel_id, titel, position, erledigt_am, archiviert_am)
        values (v_id, v_z.id, btrim(o ->> 'titel'), coalesce((o ->> 'position')::int, 0),
                case when coalesce((o ->> 'erledigt')::boolean, false) then v_heute end,
                case when coalesce((o ->> 'archiviert')::boolean, false) then now() end);
      else
        update public.tagesbericht_ziel_schritte s set
          titel = coalesce(nullif(btrim(coalesce(o ->> 'titel', '')), ''), s.titel),
          position = coalesce((o ->> 'position')::int, s.position),
          erledigt_am = case when o ? 'erledigt' then (case when (o ->> 'erledigt')::boolean then coalesce(s.erledigt_am, v_heute) end)
                             else s.erledigt_am end,
          archiviert_am = case when o ? 'archiviert' then (case when (o ->> 'archiviert')::boolean then coalesce(s.archiviert_am, now()) end)
                               else s.archiviert_am end,
          geaendert_am = now()
         where s.id = v_id;
      end if;
      update public.tagesbericht_ziele z set version = z.version + 1, geaendert_am = now() where z.id = v_z.id;
      v_ids := v_ids || to_jsonb(v_z.id);

    else
      select * into v_z from public.tagesbericht_ziele x where x.id = (o ->> 'ziel_id')::uuid for update;
      if v_z.id is null or v_z.archiviert_am is not null then
        raise exception 'Änderung Nr. % ungültig — Ziel unbekannt', n + 1 using errcode = '22023';
      end if;
      if o ->> 'art' = 'stand' then
        -- le Stand d'un Entwicklungsziel : la personne SEULE (la leitung ne le pose jamais à sa place)
        if v_z.art <> 'person' then
          raise exception 'Änderung Nr. % ungültig — Stand gibt es nur bei Entwicklungszielen', n + 1 using errcode = '22023';
        end if;
        if v_z.profil_id is distinct from ich then
          raise exception 'Keine Berechtigung — den Stand führt die Person selbst' using errcode = '42501';
        end if;
        if coalesce(o ->> 'stand', '') not in ('offen', 'in_arbeit', 'erledigt', 'zurueckgestellt') then
          raise exception 'Änderung Nr. % ungültig — Stand: offen, in_arbeit, erledigt oder zurueckgestellt', n + 1 using errcode = '22023';
        end if;
        if length(coalesce(o ->> 'notiz', '')) > 500 then
          raise exception 'Änderung Nr. % ungültig — Notiz: höchstens 500 Zeichen', n + 1 using errcode = '22023';
        end if;
        if (o ->> 'version')::int is distinct from v_z.version then
          raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';   -- R0 : version dépassée = PT409 (HTTP 409, jamais rejoué)
        end if;
        update public.tagesbericht_ziele z set stand = o ->> 'stand',
          stand_notiz = case when o ? 'notiz' then nullif(btrim(coalesce(o ->> 'notiz', '')), '') else z.stand_notiz end,
          version = z.version + 1, geaendert_am = now(), geaendert_von = ich,
          korrekturen = z.korrekturen || jsonb_build_object('art', 'stand', 'vorher', z.stand, 'am', now(), 'durch', 'selbst')
         where z.id = v_z.id;
      else
        if v_konto <> 'leitung' then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
        if v_z.art <> 'funktion' then
          raise exception 'Änderung Nr. % ungültig — ein Entwicklungsziel hat kein Ergebnis', n + 1 using errcode = '22023';
        end if;
        if (o ->> 'version')::int is distinct from v_z.version then
          raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';   -- R0 : version dépassée = PT409 (HTTP 409, jamais rejoué)
        end if;
        if v_z.status = 'abgeschlossen' then
          raise exception 'Änderung Nr. % ungültig — das Ziel ist schon abgeschlossen', n + 1 using errcode = '22023';
        end if;
        if o ->> 'art' = 'abschluss' then
          if coalesce(o ->> 'ergebnis', '') not in ('erreicht', 'teilweise', 'nicht_erreicht') then
            raise exception 'Änderung Nr. % ungültig — Ergebnis: erreicht, teilweise oder nicht_erreicht', n + 1 using errcode = '22023';
          end if;
          if o ->> 'ergebnis' <> 'erreicht' and length(btrim(coalesce(o ->> 'warum', ''))) = 0 then
            raise exception 'Änderung Nr. % ungültig — bitte kurz sagen, woran es lag (Warum)', n + 1 using errcode = '22023';
          end if;
          if length(coalesce(o ->> 'warum', '')) > 2000 then
            raise exception 'Änderung Nr. % ungültig — Warum: höchstens 2000 Zeichen', n + 1 using errcode = '22023';
          end if;
          update public.tagesbericht_ziele z set status = 'abgeschlossen', ergebnis = o ->> 'ergebnis',
            warum = nullif(btrim(coalesce(o ->> 'warum', '')), ''),
            version = z.version + 1, geaendert_am = now(), geaendert_von = ich,
            korrekturen = z.korrekturen || jsonb_build_object('art', 'abgeschlossen', 'am', now(), 'durch', 'leitung')
           where z.id = v_z.id;
        else   -- janein
          if v_z.messart <> 'janein' or jsonb_typeof(o -> 'erfuellt') <> 'boolean' then
            raise exception 'Änderung Nr. % ungültig — Ja/Nein: nur bei einem Ja/Nein-Ziel, erfuellt true/false', n + 1 using errcode = '22023';
          end if;
          update public.tagesbericht_ziele z set erfuellt_am = case when (o ->> 'erfuellt')::boolean then coalesce(z.erfuellt_am, v_heute) end,
            version = z.version + 1, geaendert_am = now(), geaendert_von = ich
           where z.id = v_z.id;
        end if;
      end if;
      v_ids := v_ids || to_jsonb(v_z.id);
    end if;
    n := n + 1;
  end loop;
  exception
    when invalid_text_representation or invalid_datetime_format or datetime_field_overflow
      or numeric_value_out_of_range or check_violation or not_null_violation or foreign_key_violation then
      raise exception 'Änderung Nr. % ungültig — Kennung, Datum, Zahl oder Ja/Nein prüfen', n + 1 using errcode = '22023';
  end;
  return jsonb_build_object('angewendet', n,
    'ziele', coalesce((select jsonb_agg(public.tagesbericht_ziel_json(x.id::uuid) order by x.id)
                         from (select distinct value #>> '{}' id from jsonb_array_elements(v_ids)) x), '[]'::jsonb));
end;
$$;
revoke execute on function public.tagesbericht_ziele_schreiben(jsonb) from public, anon;
grant execute on function public.tagesbericht_ziele_schreiben(jsonb) to authenticated, service_role;

-- Un Messpunkt daté (relevé à la main) d'un Funktionsziel « messpunkt » : leitung, ou titulaire (haupt) de la
-- fonction à cette date. Même jour = correction (korrekturen garde l'ancien NOMBRE). Valeur absente = « nicht
-- gemessen » : refusé, jamais 0.
create or replace function public.tagesbericht_messpunkt_schreiben(p_ziel_id uuid, p_datum date, p_wert int, p_notiz text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_ziele_konto();
  ich uuid := auth.uid();
  v_z public.tagesbericht_ziele;
begin
  select * into v_z from public.tagesbericht_ziele x where x.id = p_ziel_id and x.archiviert_am is null;
  if v_z.id is null or v_z.art <> 'funktion' or v_z.messart <> 'messpunkt' then
    raise exception 'Messpunkt: nur für ein Funktionsziel mit Messpunkt' using errcode = '22023';
  end if;
  if v_konto <> 'leitung' and not exists (
       select 1 from public.tagesbericht_zuordnungen z
        where z.profil_id = ich and z.funktion_id = v_z.funktion_id and z.art = 'haupt' and z.archiviert_am is null
          and z.gueltig_ab <= coalesce(p_datum, public.tagesbericht_heute())
          and (z.gueltig_bis is null or z.gueltig_bis >= coalesce(p_datum, public.tagesbericht_heute()))) then
    raise exception 'Keine Berechtigung — Messpunkte setzen die Leitung und wer die Funktion hält' using errcode = '42501';
  end if;
  if v_z.status <> 'aktiv' then
    raise exception 'Messpunkt: das Ziel ist abgeschlossen' using errcode = '22023';
  end if;
  if p_datum is null or p_datum > public.tagesbericht_heute() then
    raise exception 'Messpunkt: Datum bis heute' using errcode = '22023';
  end if;
  if p_datum < v_z.von or p_datum > v_z.bis then
    raise exception 'Messpunkt: Datum im Zeitraum des Ziels' using errcode = '22023';
  end if;
  if p_wert is null then
    raise exception 'Nicht gemessen — kein Messpunkt' using errcode = '22023';
  end if;
  if p_wert < 0 or p_wert > 1000000 then
    raise exception 'Messpunkt: Wert von 0 bis 1000000' using errcode = '22023';
  end if;
  if length(coalesce(p_notiz, '')) > 500 then
    raise exception 'Messpunkt: Notiz höchstens 500 Zeichen' using errcode = '22023';
  end if;
  insert into public.tagesbericht_ziel_messpunkte as m (ziel_id, datum, wert, notiz, erfasst_von)
  values (v_z.id, p_datum, p_wert, nullif(btrim(coalesce(p_notiz, '')), ''), ich)
  on conflict (ziel_id, datum) do update
    set korrekturen = m.korrekturen || case when m.wert is distinct from excluded.wert
                                            then jsonb_build_array(jsonb_build_object('vorher', m.wert, 'am', now())) else '[]'::jsonb end,
        wert = excluded.wert, notiz = excluded.notiz, erfasst_am = now(), erfasst_von = excluded.erfasst_von;
  return public.tagesbericht_ziel_json(v_z.id) -> 'messpunkte';
end;
$$;
revoke execute on function public.tagesbericht_messpunkt_schreiben(uuid, date, int, text) from public, anon;
grant execute on function public.tagesbericht_messpunkt_schreiben(uuid, date, int, text) to authenticated, service_role;

-- « Bezug zu Ziel » et « Hindernis » + Art des tâches de SON jour. p_bezuege = [{ thema_id, ziel_id, hindernis_art }]
-- (ziel_id / hindernis_art null = retirer). La tâche doit avoir son entrée ce jour-là (le texte d'abord). La
-- version du jour ne bouge pas ; un lien ou une Art REMPLACÉS laissent dans korrekturen SEULEMENT qu'ils ont
-- changé ({ feld, thema_id, am, art:'bezug_geaendert' }).
create or replace function public.tagesbericht_zielbezug_schreiben(p_datum date, p_bezuege jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  v_tag public.tagesbericht_tage;
  b jsonb;
  k text;
  v_thema uuid;
  v_ziel uuid;
  v_art text;
  v_e public.tagesbericht_eintraege;
  v_funktion text;
  v_z public.tagesbericht_ziele;
  v_korr jsonb := '[]'::jsonb;
  v_ids uuid[] := '{}';
begin
  perform public.tagesbericht_ziele_konto();
  if p_bezuege is null or jsonb_typeof(p_bezuege) <> 'array' or jsonb_array_length(p_bezuege) = 0 or jsonb_array_length(p_bezuege) > 60 then
    raise exception 'Eingabe ungültig — 1 bis 60 Aufgaben' using errcode = '22023';
  end if;
  select * into v_tag from public.tagesbericht_tage g
   where g.profil_id = ich and g.datum = p_datum and g.archiviert_am is null for update;
  if v_tag.id is null then
    raise exception 'Bitte zuerst den Tag speichern' using errcode = '22023';
  end if;
  for b in select * from jsonb_array_elements(p_bezuege) loop
    if jsonb_typeof(b) <> 'object' then raise exception 'Bezug ungültig' using errcode = '22023'; end if;
    for k in select jsonb_object_keys(b) loop
      if k not in ('thema_id', 'ziel_id', 'hindernis_art') then
        raise exception 'Bezug ungültig — Feld nicht vorgesehen: %', k using errcode = '22023';
      end if;
    end loop;
    begin
      v_thema := (b ->> 'thema_id')::uuid;
      v_ziel := nullif(b ->> 'ziel_id', '')::uuid;
    exception when others then
      raise exception 'Bezug ungültig — Kennung prüfen' using errcode = '22023';
    end;
    if v_thema is null or v_thema = any (v_ids) then
      raise exception 'Bezug ungültig — Aufgabe fehlt oder doppelt' using errcode = '22023';
    end if;
    v_ids := v_ids || v_thema;
    v_art := nullif(btrim(coalesce(b ->> 'hindernis_art', '')), '');
    if v_art is not null and not v_art = any (public.tagesbericht_hindernis_arten()) then
      raise exception 'Hindernis: bitte eine Art aus der Liste wählen' using errcode = '22023';
    end if;
    select * into v_e from public.tagesbericht_eintraege e where e.tag_id = v_tag.id and e.thema_id = v_thema for update;
    if v_e.id is null then
      raise exception 'Bitte zuerst einen Text zu dieser Aufgabe speichern' using errcode = '22023';
    end if;
    if v_e.ziel_id is not distinct from v_ziel and v_e.hindernis_art is not distinct from v_art then
      continue;   -- rien ne change (rejeu) : aucune vérification, aucune correction
    end if;
    if v_ziel is not null and v_ziel is distinct from v_e.ziel_id then
      select t.funktion_id into v_funktion from public.tagesbericht_themen t where t.id = v_thema;
      select * into v_z from public.tagesbericht_ziele x where x.id = v_ziel;
      if v_z.id is null or v_z.archiviert_am is not null or v_z.status <> 'aktiv'
         or p_datum < v_z.von or p_datum > v_z.bis then
        raise exception 'Dieses Ziel gilt an diesem Tag nicht' using errcode = '22023';
      end if;
      -- Funktionsziel : celui de la fonction de CETTE tâche ; Entwicklungsziel : le sien seulement (un
      -- remplaçant ne voit ni ne cite jamais celui du titulaire)
      if (v_z.art = 'funktion' and v_z.funktion_id is distinct from v_funktion)
         or (v_z.art = 'person' and v_z.profil_id is distinct from ich) then
        raise exception 'Dieses Ziel passt nicht zu dieser Aufgabe' using errcode = '22023';
      end if;
    end if;
    if v_art is not null and v_e.zielbezug is null then
      raise exception 'Hindernis kurz beschreiben (Feld „Zielbezug & Hindernisse“, dann speichern)' using errcode = '22023';
    end if;
    if v_e.ziel_id is not null and v_e.ziel_id is distinct from v_ziel then
      v_korr := v_korr || jsonb_build_object('feld', 'ziel_bezug', 'thema_id', v_thema, 'am', now(), 'art', 'bezug_geaendert');
    end if;
    if v_e.hindernis_art is not null and v_e.hindernis_art is distinct from v_art then
      v_korr := v_korr || jsonb_build_object('feld', 'hindernis', 'thema_id', v_thema, 'am', now(), 'art', 'bezug_geaendert');
    end if;
    update public.tagesbericht_eintraege e set ziel_id = v_ziel, hindernis_art = v_art, geaendert_am = now()
     where e.id = v_e.id;
  end loop;
  if jsonb_array_length(v_korr) > 0 then
    update public.tagesbericht_tage g set korrekturen = g.korrekturen || v_korr where g.id = v_tag.id;
  end if;
  return jsonb_build_object('datum', p_datum,
    'bezuege', coalesce((select jsonb_agg(jsonb_build_object('thema_id', e.thema_id, 'ziel_id', e.ziel_id,
                            'hindernis_art', e.hindernis_art) order by e.thema_id)
                           from public.tagesbericht_eintraege e
                          where e.tag_id = v_tag.id and (e.ziel_id is not null or e.hindernis_art is not null)), '[]'::jsonb));
end;
$$;
revoke execute on function public.tagesbericht_zielbezug_schreiben(date, jsonb) from public, anon;
grant execute on function public.tagesbericht_zielbezug_schreiben(date, jsonb) to authenticated, service_role;

-- Les jauges de la leitung : PAR FONCTION, agrégées ici. Seuil : moins de 2 auteurs distincts sur une fonction
-- dans la période → ses comptes sont retirés (klein : null), seulement versés au total d'équipe. Correctif E : de
-- même une case fonction × Art de moins de 2 auteurs est tue (absente de la Tafel, comme une case vide), ses jours
-- versés à la part cachée du total d'équipe (comptée SANS elle si une seule personne derrière, k97p cl36), ses extraits
-- refusés, et « zuletzt » d'un Funktionsziel ne la cite pas (k97p cl36). Ne rend jamais profil_id, ni un nombre
-- d'auteurs, ni un Entwicklungsziel.
create or replace function public.tagesbericht_ziele_jauge(p_von date, p_bis date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if public.tagesbericht_ziele_konto() <> 'leitung' then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  -- R2 : la fenêtre est fixée au serveur = UN trimestre civil entier (l'écran ne lit que celle-là) ; deux fenêtres
  -- libres qui se recouvrent ne permettent plus de retrouver par différence les jours d'une seule personne.
  if p_von is null or p_bis is null or p_von <> make_date(extract(year from p_von)::int, (extract(quarter from p_von)::int - 1) * 3 + 1, 1)
     or p_bis <> (make_date(extract(year from p_von)::int, (extract(quarter from p_von)::int - 1) * 3 + 1, 1) + interval '3 months')::date - 1 then
    raise exception 'Zeitraum ungültig (genau ein Quartal)' using errcode = '22023';
  end if;
  return (
    with e as (
      -- R2 : un « Bezug » ne compte que sur une ligne qui a un texte ; un Hindernis seulement avec son texte
      -- « Zielbezug & Hindernisse » (vidé par la personne ou schwärzé : il ne compte plus)
      select g.datum, g.profil_id, t.funktion_id,
             case when x.erledigt is not null or x.geplant is not null or x.zielbezug is not null then x.ziel_id end ziel_id,
             case when x.zielbezug is not null then x.hindernis_art end hindernis_art,
             (x.erledigt is not null or x.geplant is not null or x.zielbezug is not null) mit_text
        from public.tagesbericht_eintraege x
        join public.tagesbericht_tage g on g.id = x.tag_id and g.archiviert_am is null
        join public.tagesbericht_themen t on t.id = x.thema_id
       where g.datum between p_von and p_bis),
    klein as (
      select f.id funktion_id, f.archiviert_am,
             (select count(distinct e.profil_id) from e where e.funktion_id = f.id and e.mit_text) < 2 klein
        from public.tagesbericht_funktionen f),
    -- R2 : la part des fonctions klein dans un total d'équipe ; une seule personne derrière elle → total tu
    kp as (
      select e.profil_id, e.ziel_id, e.hindernis_art from e join klein k on k.funktion_id = e.funktion_id where k.klein),
    fz as (   -- les Funktionsziele de la période (jamais un Entwicklungsziel)
      select z.id, z.funktion_id from public.tagesbericht_ziele z
       where z.art = 'funktion' and z.archiviert_am is null and z.von <= p_bis and z.bis >= p_von),
    zelle as (   -- fonction × Art : les jours distincts ; correctif E : moins de 2 auteurs dans la case → case klein
      select e.funktion_id, e.hindernis_art art, count(distinct e.datum)::int n_tage,
             array_agg(distinct e.datum) tage, count(distinct e.profil_id) < 2 klein
        from e where e.hindernis_art is not null group by 1, 2),
    -- correctif E : la part CACHÉE d'une Art = les Hindernisse d'une fonction klein OU d'une case klein
    kh as (
      select e.profil_id, e.hindernis_art from e
        join klein k on k.funktion_id = e.funktion_id
        join zelle z on z.funktion_id = e.funktion_id and z.art = e.hindernis_art
       where e.hindernis_art is not null and (k.klein or z.klein))
    select jsonb_build_object(
      'von', p_von, 'bis', p_bis,
      'ziele', coalesce((select jsonb_agg(jsonb_build_object(
                  'ziel_id', fz.id, 'funktion_id', fz.funktion_id, 'klein', k.klein,
                  'n_bezuege', case when k.klein then null
                                    else (select count(*) from e where e.ziel_id = fz.id)::int end,
                  'letzte_hindernisse', case when k.klein then '[]'::jsonb
                                    else coalesce((select jsonb_agg(y.art order by y.datum desc, y.art)
                                                     from (select e.hindernis_art art, e.datum from e
                                                             -- k97p cl36 (R1) : seule une case VISIBLE se cite ; une case tue se tait ici aussi
                                                             join zelle zz on zz.funktion_id = e.funktion_id and zz.art = e.hindernis_art and not zz.klein
                                                            where e.ziel_id = fz.id and e.hindernis_art is not null
                                                            order by e.datum desc, e.hindernis_art limit 3) y), '[]'::jsonb) end)
                  order by fz.funktion_id, fz.id)
                  from fz join klein k on k.funktion_id = fz.funktion_id), '[]'::jsonb),
      'tafel', coalesce((select jsonb_agg(c order by c ->> 'funktion_id', c ->> 'art') from (
                  select jsonb_build_object('funktion_id', z.funktion_id, 'art', z.art, 'klein', false, 'n_tage', z.n_tage,
                           'wiederkehrend', exists (
                             select 1 from unnest(z.tage) d1
                              where (select count(distinct public.tagesbericht_werktag_nr(d2)) from unnest(z.tage) d2
                                      where public.tagesbericht_werktag_nr(d2) - public.tagesbericht_werktag_nr(d1) between 0 and 9) >= 3)) c
                    from zelle z join klein k on k.funktion_id = z.funktion_id where not k.klein and not z.klein   -- case klein : tue comme une case vide
                  union all
                  -- R2 : UNE ligne klein pour CHAQUE fonction klein (active, ou écrite dans la période), qu'elle ait un
                  -- Hindernis ou non : sa présence ne dit plus « quelqu'un y a signalé un obstacle »
                  select jsonb_build_object('funktion_id', k.funktion_id, 'art', null, 'klein', true, 'n_tage', null,
                           'wiederkehrend', null)
                    from klein k where k.klein
                     and (k.archiviert_am is null or exists (select 1 from e where e.funktion_id = k.funktion_id))) q), '[]'::jsonb),
      -- R2 : quand la part cachée qui entre dans un total d'équipe vient d'UNE seule personne, le total est compté SANS
      -- cette part (k97p cl36 : plus de null, dont la seule présence disait « une personne cachée a signalé cette Art »),
      -- et l'Art est OMISE si ce compte vaut 0 : la réponse est celle d'un monde sans cette personne. 0 ou ≥ 2 personnes
      -- cachées : la part cachée entre au total (k = 2). Total − cases visibles ne rend jamais le compte d'une personne seule.
      'team', jsonb_build_object(
                'n_bezuege', (select count(*) from e left join klein k on k.funktion_id = e.funktion_id
                               where e.ziel_id in (select fz.id from fz)
                                 and not (coalesce(k.klein, false)
                                          and (select count(distinct kp.profil_id) from kp where kp.ziel_id in (select fz.id from fz)) = 1))::int,
                'hindernis_tage', coalesce((select jsonb_object_agg(a.art, a.n) from (
                    select e.hindernis_art art,
                           count(distinct e.datum) filter (where kh1.art is null
                                                            or not (coalesce(k.klein, false) or coalesce(z.klein, false)))::int n
                      from e
                      left join klein k on k.funktion_id = e.funktion_id
                      left join zelle z on z.funktion_id = e.funktion_id and z.art = e.hindernis_art
                      left join (select kh.hindernis_art art from kh group by 1 having count(distinct kh.profil_id) = 1) kh1
                             on kh1.art = e.hindernis_art
                     where e.hindernis_art is not null group by 1) a where a.n > 0), '{}'::jsonb))
    ));
end;
$$;
revoke execute on function public.tagesbericht_ziele_jauge(date, date) from public, anon;
grant execute on function public.tagesbericht_ziele_jauge(date, date) to authenticated, service_role;

-- Les extraits d'une case de la Hindernis-Tafel : date, tâche, texte — JAMAIS l'auteur. Fonction klein : rien.
create or replace function public.tagesbericht_hindernis_auszuege(p_funktion text, p_art text, p_von date, p_bis date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if public.tagesbericht_ziele_konto() <> 'leitung' then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_von <> make_date(extract(year from p_von)::int, (extract(quarter from p_von)::int - 1) * 3 + 1, 1)
     or p_bis <> (make_date(extract(year from p_von)::int, (extract(quarter from p_von)::int - 1) * 3 + 1, 1) + interval '3 months')::date - 1 then
    raise exception 'Zeitraum ungültig (genau ein Quartal)' using errcode = '22023';   -- R2 : comme la jauge
  end if;
  if p_art is null or not p_art = any (public.tagesbericht_hindernis_arten()) then
    raise exception 'Hindernis: Art aus der Liste' using errcode = '22023';
  end if;
  if (select count(distinct g.profil_id)
        from public.tagesbericht_eintraege x
        join public.tagesbericht_tage g on g.id = x.tag_id and g.archiviert_am is null
        join public.tagesbericht_themen t on t.id = x.thema_id
       where t.funktion_id = p_funktion and g.datum between p_von and p_bis
         and (x.erledigt is not null or x.geplant is not null or x.zielbezug is not null)) < 2 then
    return jsonb_build_object('klein', true, 'auszuege', '[]'::jsonb);
  end if;
  -- correctif E (seuil par case) : moins de 2 auteurs dans la case fonction × Art → rien, comme une fonction klein
  if (select count(distinct g.profil_id)
        from public.tagesbericht_eintraege x
        join public.tagesbericht_tage g on g.id = x.tag_id and g.archiviert_am is null
        join public.tagesbericht_themen t on t.id = x.thema_id
       where t.funktion_id = p_funktion and x.hindernis_art = p_art and x.zielbezug is not null
         and g.datum between p_von and p_bis) < 2 then
    return jsonb_build_object('klein', true, 'auszuege', '[]'::jsonb);
  end if;
  return jsonb_build_object('klein', false, 'auszuege', coalesce((select jsonb_agg(jsonb_build_object(
             'datum', y.datum, 'thema_id', y.thema_id, 'thema', y.titel, 'text', y.zielbezug) order by y.datum desc, y.titel)
      from (select g.datum, x.thema_id, t.titel, x.zielbezug
              from public.tagesbericht_eintraege x
              join public.tagesbericht_tage g on g.id = x.tag_id and g.archiviert_am is null
              join public.tagesbericht_themen t on t.id = x.thema_id
             where t.funktion_id = p_funktion and x.hindernis_art = p_art and x.zielbezug is not null   -- R2 : jamais un extrait vide
               and g.datum between p_von and p_bis
             order by g.datum desc, t.titel limit 50) y), '[]'::jsonb));
end;
$$;
revoke execute on function public.tagesbericht_hindernis_auszuege(text, text, date, date) from public, anon;
grant execute on function public.tagesbericht_hindernis_auszuege(text, text, date, date) to authenticated, service_role;
