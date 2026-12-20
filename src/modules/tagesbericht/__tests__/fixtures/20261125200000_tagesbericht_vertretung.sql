-- =============================================================================
-- 20261125200000 · TAGESBERICHT — ÉTAPE D, LOTS D0 + D1 : FONCTIONS VIVANTES (serveur seul).
-- Concept TB.2 v7 §0 (Q6, P6 = NON), §3, §4 « D · Fonctions vivantes », axe T3 §2, §4, §5.
-- 20261124210000 est POSÉE en prod : JAMAIS modifiée ; les trois fonctions existantes qui changent
-- (tagesbericht_lesen, tagesbericht_stamm_lesen, tagesbericht_stamm_schreiben) sont remplacées ici par
-- create or replace ; l'inverse remet leurs corps précédents MOT POUR MOT.
-- =============================================================================
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée ; AUCUN droit neuf ou retiré ;
-- AUCUN DELETE ; AUCUNE écriture dans le journal ni dans l'état partagé de l'app) :
--  ① D0 · l'historique du référentiel : tagesbericht_zuordnungen reçoit `korrekturen` (jsonb) ; toute
--    modification d'une affectation existante (art, gueltig_ab, gueltig_bis, archivage, rang) y laisse
--    l'ANCIENNE valeur { feld, vorher, am } — plus jamais de réécriture en place sans trace (règle T-7
--    généralisée). Passif, SANS clé (comme la garde T-7 bis de 20261125000000) : rien de visible ne change
--    tant que la clé est absente, aucune RPC ne rend `korrekturen` sans elle.
--  ② D1 · trois objets de données, RLS ACTIVÉE, AUCUNE policy, tout REVOKÉ :
--    · tagesbericht_zuordnungen.rang  smallint, 1…99, le rang d'un remplaçant (null pour un titulaire) ;
--    · tagesbericht_funktionen.geteilt  boolean, la case « geteilte Funktion » (Q6) ;
--    · tagesbericht_fenster  la fenêtre d'absence d'une personne : von – bis (bis null = « bis auf
--      Weiteres »), FUTURE PERMISE, posée par la personne (« selbst ») ou par la leitung ; AUCUNE colonne
--      de motif, de catégorie ni de statut (pas de colonne = pas de fuite) ;
--    · tagesbericht_absagen  « Kann nicht vertreten » : (fonction, remplaçant, jour), SANS motif ; on
--      la retire en l'archivant.
--  ③ l'interrupteur PROPRE read_from["tagesbericht:vertretung"] = "an", EN PLUS de
--    read_from["tagesbericht:modul"] = "an". Absente (ou autre valeur) = AUS : les RPC neuves refusent
--    (42501 « Vertretungs-Funktionen sind ausgeschaltet ») ; tagesbericht_lesen, tagesbericht_stamm_lesen et
--    tagesbericht_stamm_schreiben rendent et font EXACTEMENT ce qu'ils faisaient (corps précédent pour la lecture ;
--    rang et geteilt d'une op ignorés, aucune règle neuve) — l'étape d'avant au bit près.
--  ④ LA RÈGLE (une seule écriture SQL ; jumelle pure côté client : traegerAm.js du lot D2, mêmes règles) —
--    tagesbericht_traeger_am(p_funktion, p_datum), interne : fonction archivée (en vigueur jusqu'à son jour
--    d'archivage) → deux titulaires actifs sans « geteilt » = konflikt, ungedeckt → week-end / férié RP : personne
--    n'est appelé → le premier titulaire présent → sinon le remplaçant présent, sans « Kann nicht », de plus petit
--    rang (sans rang en dernier ; puis début, puis profil) → sinon ungedeckt.
--    ABSENT (tagesbericht_abwesend_am), par force : compte inactif ; fenêtre d'absence ; statut du jour
--    urlaub / krank / frei. JAMAIS le module des absences RH (D6 retiré : décision du propriétaire P6 = NON),
--    aucune table de paie.
--  ⑤ RPC neuves (EXECUTE authenticated et service_role ; jamais anon ; clé ③ ET module) :
--    · tagesbericht_vertretung_lesen(von, bis)                 soi, ≤ 62 jours
--    · tagesbericht_fenster_schreiben(fenster, version)        soi ; la leitung pour tout compte bureau
--    · tagesbericht_kann_nicht(funktion_id, datum, zurueck)    le remplaçant appelé ce jour, de heute à heute + 90
--    · tagesbericht_vertretungsplan(von, bis)                  leitung (sonder.vollzugriff), ≤ 62 jours
--    et, sous la clé : tagesbericht_lesen rend vertretung_aktiv v2 (règle ④, rang ajouté, borné à
--    [heute − 7 ; heute + 90] ∩ la période affichée) et le rang des affectations ; tagesbericht_stamm_lesen rend
--    geteilt, rang et korrekturen ; tagesbericht_stamm_schreiben tient le rang (1…20 ; absent = gardé ; null = sans
--    rang) et la case geteilt (absente = gardée), et refuse — jugé sur l'état FINAL du lot — deux remplaçants de
--    même rang qui se chevauchent, un titulaire de plus sans « geteilt », décocher « geteilt » sur deux titulaires.
--  ⑥ NON-FUITE : le remplaçant reçoit seulement { funktion_id, datum, rang } — jamais un statut d'autrui,
--    jamais la `quelle` ni la date de pose d'une fenêtre, jamais l'id du titulaire. Une catégorie d'absence
--    n'existe nulle part dans ce fichier.
--
-- PAIE : aucun lien. Aucune table ni fonction de paie, de congés, d'absences RH, de relevé de temps ni du
-- Stundenzettel n'est lue ni écrite.
--
-- ROLLBACK : la clé read_from["tagesbericht:vertretung"] = "aus" éteint tout (42501 ; lecture d'hier).
-- Complet (jamais joué d'office) : supabase/rollback/20261125200000_tagesbericht_vertretung_inverse.sql
-- (les fonctions neuves tombent, les trois fonctions remplacées reprennent leur corps précédent mot pour
-- mot ; tables et colonnes RESTENT avec leurs valeurs et se relisent au re-aller).
-- Fiche : docs/schalter/tagesbericht-vertretung.md · Contrat client : docs/tagesbericht/VERTRAG-STUFE-A.md §D
-- Banc : src/modules/tagesbericht/__tests__/vertretung-pglite.test.js
-- =============================================================================

-- ① ② ------------------------------------------------------------------------
alter table public.tagesbericht_zuordnungen add column if not exists rang smallint;
alter table public.tagesbericht_zuordnungen add column if not exists korrekturen jsonb not null default '[]'::jsonb;
do $do$
begin
  if not exists (select 1 from pg_catalog.pg_constraint
                  where conname = 'tagesbericht_zuordnungen_rang_check'
                    and conrelid = 'public.tagesbericht_zuordnungen'::regclass) then
    alter table public.tagesbericht_zuordnungen
      add constraint tagesbericht_zuordnungen_rang_check check (rang is null or rang between 1 and 20);
  end if;
end
$do$;
comment on column public.tagesbericht_zuordnungen.rang is
  'Tagesbericht D : Rang einer Vertretung (1 = zuerst gefragt, bis 20). Null für haupt oder ohne Rang. Nur über RPC.';
comment on column public.tagesbericht_zuordnungen.korrekturen is
  'Tagesbericht D0 : frühere Werte einer geänderten Zuordnung [{ feld, vorher, am }] — nie ohne Spur überschrieben. Nur über RPC.';

alter table public.tagesbericht_funktionen add column if not exists geteilt boolean not null default false;
comment on column public.tagesbericht_funktionen.geteilt is
  'Tagesbericht D (Q6) : geteilte Funktion — zwei Inhaber:innen zur selben Zeit erlaubt; zu vertreten erst, wenn alle fehlen.';

create table if not exists public.tagesbericht_fenster (
  id            uuid primary key,
  profil_id     uuid not null references public.profiles (id),
  von           date not null check (von >= date '2026-01-01'),
  bis           date,
  quelle        text not null check (quelle in ('selbst', 'leitung')),
  rueckwirkend  boolean not null default false,
  version       int  not null default 1 check (version >= 1),
  erstellt_am   timestamptz not null default now(),
  geaendert_am  timestamptz not null default now(),
  korrekturen   jsonb not null default '[]'::jsonb,
  archiviert_am timestamptz,
  check (bis is null or (bis >= von and bis - von < 400))
);
create index if not exists tagesbericht_fenster_profil_idx on public.tagesbericht_fenster (profil_id);
comment on table public.tagesbericht_fenster is
  'Tagesbericht D : Abwesenheitsfenster einer Büro-Person (von–bis, bis offen möglich), OHNE Grund. Kein Antrag, keine Abrechnung. Nur über RPC. Nie löschen, archivieren.';

create table if not exists public.tagesbericht_absagen (
  id            uuid primary key default gen_random_uuid(),
  funktion_id   text not null references public.tagesbericht_funktionen (id),
  profil_id     uuid not null references public.profiles (id),
  datum         date not null,
  erstellt_am   timestamptz not null default now(),
  archiviert_am timestamptz
);
create unique index if not exists tagesbericht_absagen_tag_uidx
  on public.tagesbericht_absagen (funktion_id, profil_id, datum) where archiviert_am is null;
comment on table public.tagesbericht_absagen is
  'Tagesbericht D : « Kann nicht vertreten » einer Vertretung an einem Tag, OHNE Grund — der nächste Rang ist dran. Nur über RPC. Nie löschen, archivieren.';

do $do$
declare
  t text;
begin
  foreach t in array array['tagesbericht_fenster', 'tagesbericht_absagen'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end
$do$;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('tagesbericht_fenster', 'betrieb', 'Tagesbericht D : Abwesenheitsfenster ohne Grund (Vertretung).', null, 0),
  ('tagesbericht_absagen', 'betrieb', 'Tagesbericht D : « Kann nicht vertreten » je Funktion und Tag, ohne Grund.', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ③ ---------------------------------------------------------------------------
create or replace function public.tagesbericht_vertretung_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'tagesbericht:vertretung' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.tagesbericht_vertretung_an() is
  'Tagesbericht D : read_from["tagesbericht:vertretung"] = "an" (zusätzlich zu tagesbericht:modul). Absent = AUS.';
revoke all on function public.tagesbericht_vertretung_an() from public, anon, authenticated;
grant execute on function public.tagesbericht_vertretung_an() to service_role;

-- 'leitung' | 'buero' : tagesbericht_konto() d'abord (module, anon, inactif, non bureau → 42501), puis la clé.
create or replace function public.tagesbericht_vertretung_konto()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k text := public.tagesbericht_konto();
begin
  if not public.tagesbericht_vertretung_an() then
    raise exception 'Vertretungs-Funktionen sind ausgeschaltet' using errcode = '42501';
  end if;
  return k;
end;
$$;
revoke all on function public.tagesbericht_vertretung_konto() from public, anon, authenticated;
grant execute on function public.tagesbericht_vertretung_konto() to service_role;

-- ④ ---------------------------------------------------------------------------
-- Une personne est-elle ABSENTE ce jour-là ? compte inexistant ou inactif (état présent du compte) ; une
-- fenêtre non archivée couvre le jour ; son jour (non archivé) porte urlaub / krank / frei. Rien d'autre.
create or replace function public.tagesbericht_abwesend_am(p_profil uuid, p_datum date)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_profil is null or p_datum is null
      or not exists (select 1 from public.profiles p where p.id = p_profil and coalesce(p.aktiv, true))
      or exists (select 1 from public.tagesbericht_fenster w
                  where w.profil_id = p_profil and w.archiviert_am is null
                    and w.von <= p_datum and (w.bis is null or w.bis >= p_datum))
      or exists (select 1 from public.tagesbericht_tage g
                  where g.profil_id = p_profil and g.datum = p_datum and g.archiviert_am is null
                    and g.status in ('urlaub', 'krank', 'frei'));
$$;
revoke all on function public.tagesbericht_abwesend_am(uuid, date) from public, anon, authenticated;
grant execute on function public.tagesbericht_abwesend_am(uuid, date) to service_role;

-- Le porteur effectif d'une fonction un jour donné — LA règle, jumelle de traegerAm.js (lot D2, mêmes cas) :
-- le contrat que les étapes C, B et G appellent à la place de leur bouchon. Interne ; ne lit AUCUNE clé (la
-- règle porte sur les données ; chaque appelant garde sa propre porte). null = fonction inconnue ou argument null.
-- Rend { funktion_id, datum, traeger:uuid|null, art:'haupt'|'vertretung'|'ungedeckt', rang:int|null,
--        geteilt:bool, werktag:bool, in_kraft:bool, konflikt:bool }, dans cet ordre de règles :
--  ⑦ fonction archivée : en vigueur jusqu'au jour de Berlin de l'archivage inclus ; après → in_kraft false, ungedeckt ;
--  ③ sans « geteilt », deux titulaires ACTIFS en vigueur ce jour → konflikt true, ungedeckt (état refusé à l'écriture
--    sous la clé ; seule une donnée d'avant peut le porter : la GF le voit) ;
--  ⑥ week-end ou férié RP (tagesbericht_feiertage_rp, 20261124230000) : personne n'est appelé — le premier titulaire
--    en vigueur (présent ou non), sinon ungedeckt ; werktag false ;
--  ② le premier titulaire présent (début d'affectation le plus ancien, puis profil) → haupt ;
--  ④ sinon le remplaçant en vigueur, qui n'est pas titulaire, présent, sans « Kann nicht » ce jour : rang croissant,
--    les sans-rang après (début, puis profil) → vertretung ;
--  ⑤ sinon ungedeckt.
create or replace function public.tagesbericht_traeger_am(p_funktion text, p_datum date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_f public.tagesbericht_funktionen;
  v_kraft boolean;
  v_werktag boolean;
  v_haupt uuid[];
  v_aktiv int;
  v_wer uuid;
  v_rang int;
  v_art text;
  v_konflikt boolean := false;
begin
  if p_funktion is null or p_datum is null then return null; end if;
  select * into v_f from public.tagesbericht_funktionen f where f.id = p_funktion;
  if v_f.id is null then return null; end if;
  v_kraft := v_f.archiviert_am is null or p_datum <= (v_f.archiviert_am at time zone 'Europe/Berlin')::date;
  v_werktag := extract(isodow from p_datum) < 6
               and not (p_datum = any (coalesce(public.tagesbericht_feiertage_rp(extract(year from p_datum)::int), '{}'::date[])));
  if v_kraft then
    -- les titulaires en vigueur (une personne une fois), du début d'affectation le plus ancien au plus récent
    select coalesce(array_agg(h.profil_id order by h.ab, h.profil_id), '{}') into v_haupt
      from (select z.profil_id, min(z.gueltig_ab) ab
              from public.tagesbericht_zuordnungen z
             where z.funktion_id = p_funktion and z.art = 'haupt' and z.archiviert_am is null
               and z.gueltig_ab <= p_datum and (z.gueltig_bis is null or z.gueltig_bis >= p_datum)
             group by z.profil_id) h;
    select count(*) into v_aktiv from unnest(v_haupt) u(x)
     where exists (select 1 from public.profiles p where p.id = u.x and coalesce(p.aktiv, true));
    if not v_f.geteilt and v_aktiv > 1 then
      v_konflikt := true;
    elsif not v_werktag then
      v_wer := v_haupt[1];
      v_art := case when v_wer is null then null else 'haupt' end;
    else
      select u.x into v_wer from unnest(v_haupt) with ordinality u(x, o)
       where not public.tagesbericht_abwesend_am(u.x, p_datum) order by u.o limit 1;
      if v_wer is not null then
        v_art := 'haupt';
      else
        select v.profil_id, v.rang into v_wer, v_rang
          from (select distinct on (z.profil_id) z.profil_id, z.rang::int rang, z.gueltig_ab ab
                  from public.tagesbericht_zuordnungen z
                 where z.funktion_id = p_funktion and z.art = 'vertretung' and z.archiviert_am is null
                   and z.gueltig_ab <= p_datum and (z.gueltig_bis is null or z.gueltig_bis >= p_datum)
                   and z.profil_id <> all (v_haupt)
                 order by z.profil_id, z.rang nulls last, z.gueltig_ab) v
         where not public.tagesbericht_abwesend_am(v.profil_id, p_datum)
           and not exists (select 1 from public.tagesbericht_absagen a
                            where a.funktion_id = p_funktion and a.profil_id = v.profil_id and a.datum = p_datum
                              and a.archiviert_am is null)
         order by v.rang nulls last, v.ab, v.profil_id
         limit 1;
        v_art := case when v_wer is null then null else 'vertretung' end;
      end if;
    end if;
  end if;
  return jsonb_build_object('funktion_id', p_funktion, 'datum', p_datum, 'traeger', v_wer,
    'art', coalesce(v_art, 'ungedeckt'), 'rang', v_rang, 'geteilt', v_f.geteilt, 'werktag', v_werktag,
    'in_kraft', v_kraft, 'konflikt', v_konflikt);
end;
$$;
comment on function public.tagesbericht_traeger_am(text, date) is
  'Tagesbericht D : wer trägt die Funktion an diesem Tag (haupt / vertretung / ungedeckt). Intern (service_role); nie unverändert an ein Büro-Konto weitergeben.';
revoke all on function public.tagesbericht_traeger_am(text, date) from public, anon, authenticated;
grant execute on function public.tagesbericht_traeger_am(text, date) to service_role;

-- Les jours où p_profil EST le porteur effectif d'une fonction par remplacement (art vertretung) :
-- [{ funktion_id, datum, rang }], bornés à [heute − 7 ; heute + 90] (Berlin) ∩ [p_von ; p_bis], triés par jour puis
-- fonction. Une fonction archivée n'y entre pas (comme dans tagesbericht_lesen). Jamais le pourquoi, jamais le titulaire.
create or replace function public.tagesbericht_zu_vertreten(p_profil uuid, p_von date, p_bis date)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('funktion_id', x.funktion_id, 'datum', x.datum, 'rang', x.t -> 'rang')
                            order by x.datum, x.funktion_id), '[]'::jsonb)
    from (select k.funktion_id, k.datum, public.tagesbericht_traeger_am(k.funktion_id, k.datum) t
            from (select distinct z.funktion_id, b.a + i datum
                    from (select greatest(p_von, public.tagesbericht_heute() - 7) a,
                                 least(p_bis, public.tagesbericht_heute() + 90) e) b
                    cross join lateral generate_series(0, b.e - b.a) i
                    join public.tagesbericht_zuordnungen z
                      on z.profil_id = p_profil and z.art = 'vertretung' and z.archiviert_am is null
                     and z.gueltig_ab <= b.a + i and (z.gueltig_bis is null or z.gueltig_bis >= b.a + i)
                    join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null) k) x
   where x.t ->> 'art' = 'vertretung' and x.t ->> 'traeger' = p_profil::text;
$$;
revoke all on function public.tagesbericht_zu_vertreten(uuid, date, date) from public, anon, authenticated;
grant execute on function public.tagesbericht_zu_vertreten(uuid, date, date) to service_role;

-- Une fenêtre, telle que la personne (ou la leitung) la lit. Sans `quelle` (le plan de la leitung l'ajoute).
-- Jamais rendue à un remplaçant.
create or replace function public.tagesbericht_fenster_json(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('id', w.id, 'profil_id', w.profil_id, 'von', w.von, 'bis', w.bis,
           'version', w.version, 'archiviert', w.archiviert_am is not null, 'rueckwirkend', w.rueckwirkend)
    from public.tagesbericht_fenster w where w.id = p_id;
$$;
revoke all on function public.tagesbericht_fenster_json(uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_fenster_json(uuid) to service_role;

-- ⑤ ---------------------------------------------------------------------------
-- Ce que voit SOI (≤ 62 jours) : ses fenêtres, ses jours « Funktion zu vertreten », ses « Kann nicht », et qui
-- remplace les fonctions qu'il tient (l'affectation et son rang — jamais qui porte tel jour : ce serait dire qui
-- d'autre est absent). Aucun paramètre de profil.
create or replace function public.tagesbericht_vertretung_lesen(p_von date, p_bis date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  perform public.tagesbericht_vertretung_konto();
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 62 then
    raise exception 'Zeitraum ungültig (höchstens 62 Tage)' using errcode = '22023';
  end if;
  return jsonb_build_object(
    'von', p_von, 'bis', p_bis,
    'fenster', coalesce((select jsonb_agg(public.tagesbericht_fenster_json(w.id) order by w.von, w.id)
                           from public.tagesbericht_fenster w
                          where w.profil_id = ich and w.archiviert_am is null
                            and w.von <= p_bis and (w.bis is null or w.bis >= p_von)), '[]'::jsonb),
    'zu_vertreten', public.tagesbericht_zu_vertreten(ich, p_von, p_bis),
    'kann_nicht', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', a.funktion_id, 'datum', a.datum)
                              order by a.datum, a.funktion_id)
                              from public.tagesbericht_absagen a
                             where a.profil_id = ich and a.archiviert_am is null and a.datum between p_von and p_bis), '[]'::jsonb),
    'vertreter', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', v.funktion_id, 'profil_id', v.profil_id, 'rang', v.rang)
                             order by v.funktion_id, v.rang nulls last, v.profil_id, v.gueltig_ab)
                             from public.tagesbericht_zuordnungen v
                            where v.art = 'vertretung' and v.archiviert_am is null and v.profil_id <> ich
                              and v.gueltig_ab <= p_bis and (v.gueltig_bis is null or v.gueltig_bis >= p_von)
                              and v.funktion_id in (select h.funktion_id from public.tagesbericht_zuordnungen h
                                                      join public.tagesbericht_funktionen f on f.id = h.funktion_id and f.archiviert_am is null
                                                     where h.profil_id = ich and h.art = 'haupt' and h.archiviert_am is null
                                                       and h.gueltig_ab <= p_bis and (h.gueltig_bis is null or h.gueltig_bis >= p_von))), '[]'::jsonb)
  );
end;
$$;
revoke execute on function public.tagesbericht_vertretung_lesen(date, date) from public, anon;
grant execute on function public.tagesbericht_vertretung_lesen(date, date) to authenticated, service_role;

-- Poser, déplacer, finir ou archiver une fenêtre d'absence. p_fenster = { id (uuid ; null = neuve, id du serveur),
-- profil_id (null = soi), von, bis (null = bis auf Weiteres), archiviert? } ; p_version = la version lue (null pour
-- une neuve). SANS motif : aucun champ ne le porte, un champ en trop est ignoré. Rétroactif (le premier jour qui
-- change est à plus de 7 jours derrière heute) : permis, marqué `rueckwirkend` (trace, jamais un refus).
-- Ordre : clé/compte (42501) → forme (22023) → personne (42501) → fenêtre d'autrui (42501/22023) → archivée (22023) →
-- dates et chevauchement (22023) → compte visé (22023) → rejeu identique (rendu tel quel) → version (PT409, jamais 40001 : PostgREST 14 rejoue 40001 sans fin, cf. 20261021225500).
create or replace function public.tagesbericht_fenster_schreiben(p_fenster jsonb, p_version int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  k text := public.tagesbericht_vertretung_konto();
  v_heute date := public.tagesbericht_heute();
  v_id uuid;
  wer uuid;
  v_von date;
  v_bis date;
  v_arch boolean;
  alt public.tagesbericht_fenster;
  v_role text;
  v_aktiv boolean;
  v_frueh date;
  v_rueck boolean;
  v_durch text;
  v_korr jsonb := '[]'::jsonb;
begin
  if p_fenster is null or jsonb_typeof(p_fenster) <> 'object' then
    raise exception 'Eingabe ungültig — keine Abwesenheit' using errcode = '22023';
  end if;
  begin
    v_id := nullif(p_fenster ->> 'id', '')::uuid;
    wer := coalesce(nullif(p_fenster ->> 'profil_id', '')::uuid, ich);
    v_arch := coalesce((p_fenster ->> 'archiviert')::boolean, false);
  exception when invalid_text_representation then
    raise exception 'Eingabe ungültig — keine Abwesenheit' using errcode = '22023';
  end;
  if wer <> ich and k <> 'leitung' then
    raise exception 'Keine Berechtigung — nur die eigene Abwesenheit' using errcode = '42501';
  end if;
  -- une personne à la fois : deux appareils ne posent pas deux fenêtres qui se chevauchent
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('tagesbericht_fenster'), pg_catalog.hashtext(wer::text));
  if v_id is not null then
    select * into alt from public.tagesbericht_fenster x where x.id = v_id for update;
  end if;
  if alt.id is not null and alt.profil_id <> wer then
    if k <> 'leitung' and alt.profil_id <> ich then
      raise exception 'Keine Berechtigung — nur die eigene Abwesenheit' using errcode = '42501';
    end if;
    raise exception 'Eingabe ungültig — eine Abwesenheit wechselt nie die Person' using errcode = '22023';
  end if;
  if alt.archiviert_am is not null then
    if v_arch then return public.tagesbericht_fenster_json(alt.id); end if;   -- rejeu
    raise exception 'Abwesenheit ist archiviert' using errcode = '22023';
  end if;
  if alt.id is null and v_arch then
    raise exception 'Eingabe ungültig — keine Abwesenheit' using errcode = '22023';
  end if;
  if not v_arch then
    begin
      v_von := nullif(p_fenster ->> 'von', '')::date;
      v_bis := nullif(p_fenster ->> 'bis', '')::date;
    exception when invalid_text_representation or invalid_datetime_format or datetime_field_overflow then
      raise exception 'Abwesenheit: von und bis als Datum (bis leer = bis auf Weiteres)' using errcode = '22023';
    end;
    if v_von is null or v_von < date '2026-01-01' or v_von > v_heute + 400 then
      raise exception 'Abwesenheit: von und bis als Datum (bis leer = bis auf Weiteres)' using errcode = '22023';
    end if;
    if v_bis is not null and v_bis < v_von then
      raise exception 'Abwesenheit: bis liegt vor von' using errcode = '22023';
    end if;
    if v_bis is not null and v_bis - v_von + 1 > 400 then
      raise exception 'Abwesenheit: höchstens 400 Tage' using errcode = '22023';
    end if;
    if exists (select 1 from public.tagesbericht_fenster x
                where x.profil_id = wer and x.archiviert_am is null and x.id is distinct from v_id
                  and x.von <= coalesce(v_bis, 'infinity'::date) and v_von <= coalesce(x.bis, 'infinity'::date)) then
      raise exception 'Abwesenheit überschneidet sich mit einer anderen — bitte die bestehende ändern' using errcode = '22023';
    end if;
  end if;
  select p.role, coalesce(p.aktiv, true) into v_role, v_aktiv from public.profiles p where p.id = wer;
  if v_role is distinct from 'disposition' or (alt.id is null and not v_aktiv) then
    raise exception 'Person unbekannt oder kein aktives Büro-Konto' using errcode = '22023';
  end if;
  -- rejeu identique : rien ne bouge
  if alt.id is not null and not v_arch and alt.von = v_von and alt.bis is not distinct from v_bis then
    return public.tagesbericht_fenster_json(alt.id);
  end if;
  if alt.id is null then
    if coalesce(p_version, 0) <> 0 then
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
    end if;
  elsif p_version is distinct from alt.version then
    raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
  end if;
  -- le premier jour dont la couverture change ; plus de 7 jours en arrière : marqué rueckwirkend
  if alt.id is null then
    v_frueh := v_von;
  elsif v_arch then
    v_frueh := alt.von;
  else
    v_frueh := least(case when alt.von is distinct from v_von then least(alt.von, v_von) end,
                     case when alt.bis is distinct from v_bis
                          then least(coalesce(alt.bis, 'infinity'::date), coalesce(v_bis, 'infinity'::date)) + 1 end);
  end if;
  v_rueck := coalesce(v_frueh < v_heute - 7, false);

  v_durch := case when wer = ich then 'selbst' else 'leitung' end;   -- un RÔLE, jamais un uuid
  if alt.id is null then
    v_id := coalesce(v_id, gen_random_uuid());
    begin
      insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle, rueckwirkend)
      values (v_id, wer, v_von, v_bis, v_durch, v_rueck);
    exception when unique_violation then
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
    end;
  else
    if v_arch then
      v_korr := jsonb_build_array(jsonb_build_object('feld', 'archiviert', 'vorher', false, 'am', now(), 'durch', v_durch));
    else
      if alt.von is distinct from v_von then
        v_korr := v_korr || jsonb_build_object('feld', 'von', 'vorher', alt.von, 'am', now(), 'durch', v_durch);
      end if;
      if alt.bis is distinct from v_bis then
        v_korr := v_korr || jsonb_build_object('feld', 'bis', 'vorher', alt.bis, 'am', now(), 'durch', v_durch);
      end if;
    end if;
    update public.tagesbericht_fenster x
       set von = case when v_arch then x.von else v_von end,
           bis = case when v_arch then x.bis else v_bis end,
           archiviert_am = case when v_arch then now() else null end,
           rueckwirkend = x.rueckwirkend or v_rueck,
           version = x.version + 1, geaendert_am = now(), korrekturen = x.korrekturen || v_korr
     where x.id = v_id;
  end if;
  return public.tagesbericht_fenster_json(v_id);
end;
$$;
revoke execute on function public.tagesbericht_fenster_schreiben(jsonb, int) from public, anon;
grant execute on function public.tagesbericht_fenster_schreiben(jsonb, int) to authenticated, service_role;

-- « Kann nicht vertreten » : le remplaçant APPELÉ ce jour-là (le porteur effectif par remplacement), de heute à
-- heute + 90 (Berlin), SANS motif → la fonction passe au rang suivant. Rejeu = la même réponse. p_zurueck true :
-- retirer sa propre absage (tout remplaçant en vigueur ; sans absage = sans effet). Rend { funktion_id, datum,
-- kann_nicht } — jamais qui porte la fonction à sa place. Ordre : clé/compte (42501) → date (22023) → fonction
-- (22023) → rejeu → appelé ? (42501).
create or replace function public.tagesbericht_kann_nicht(p_funktion_id text, p_datum date, p_zurueck boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  v_heute date;
  v_t jsonb;
begin
  perform public.tagesbericht_vertretung_konto();
  v_heute := public.tagesbericht_heute();
  if p_datum is null or p_datum < v_heute or p_datum > v_heute + 90 then
    raise exception 'Datum ungültig — heute oder später (höchstens 90 Tage im Voraus)' using errcode = '22023';
  end if;
  if p_funktion_id is null or not exists (select 1 from public.tagesbericht_funktionen f
                                           where f.id = p_funktion_id and f.archiviert_am is null) then
    raise exception 'Funktion unbekannt' using errcode = '22023';
  end if;
  -- une absage par (fonction, remplaçant, jour) à la fois ; deux appareils attendent l'un l'autre
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('tagesbericht_absagen'), pg_catalog.hashtext(ich::text));
  if coalesce(p_zurueck, false) then
    if not exists (select 1 from public.tagesbericht_zuordnungen z
                    where z.profil_id = ich and z.funktion_id = p_funktion_id and z.art = 'vertretung'
                      and z.archiviert_am is null
                      and z.gueltig_ab <= p_datum and (z.gueltig_bis is null or z.gueltig_bis >= p_datum)) then
      raise exception 'Keine Berechtigung — du vertrittst diese Funktion an diesem Tag nicht' using errcode = '42501';
    end if;
    update public.tagesbericht_absagen a set archiviert_am = now()
     where a.funktion_id = p_funktion_id and a.profil_id = ich and a.datum = p_datum and a.archiviert_am is null;
    return jsonb_build_object('funktion_id', p_funktion_id, 'datum', p_datum, 'kann_nicht', false);
  end if;
  if not exists (select 1 from public.tagesbericht_absagen a
                  where a.funktion_id = p_funktion_id and a.profil_id = ich and a.datum = p_datum and a.archiviert_am is null) then
    v_t := public.tagesbericht_traeger_am(p_funktion_id, p_datum);
    if v_t ->> 'art' is distinct from 'vertretung' or v_t ->> 'traeger' is distinct from ich::text then
      raise exception 'Keine Berechtigung — du vertrittst diese Funktion an diesem Tag nicht' using errcode = '42501';
    end if;
    insert into public.tagesbericht_absagen (funktion_id, profil_id, datum) values (p_funktion_id, ich, p_datum);
  end if;
  return jsonb_build_object('funktion_id', p_funktion_id, 'datum', p_datum, 'kann_nicht', true);
end;
$$;
revoke execute on function public.tagesbericht_kann_nicht(text, date, boolean) from public, anon;
grant execute on function public.tagesbericht_kann_nicht(text, date, boolean) to authenticated, service_role;

-- Le Vertretungsplan de la leitung (≤ 62 jours) : pour chaque jour puis chaque fonction EN VIGUEUR ce jour-là, le
-- porteur (règle ④) ; les fenêtres de la période avec leur `quelle` ; les rangs ; les « Kann nicht ». Une fonction
-- archivée pendant la période y reste jusqu'à son jour d'archivage. Jamais un motif : il n'existe pas ici.
create or replace function public.tagesbericht_vertretungsplan(p_von date, p_bis date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if public.tagesbericht_vertretung_konto() <> 'leitung' then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 62 then
    raise exception 'Zeitraum ungültig (höchstens 62 Tage)' using errcode = '22023';
  end if;
  return jsonb_build_object(
    'von', p_von, 'bis', p_bis,
    'funktionen', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name, 'position', f.position,
                     'geteilt', f.geteilt) order by f.position, f.id)
                    from public.tagesbericht_funktionen f
                   where f.archiviert_am is null or (f.archiviert_am at time zone 'Europe/Berlin')::date >= p_von), '[]'::jsonb),
    'tage', coalesce((select jsonb_agg(x.t - 'geteilt' - 'in_kraft' order by x.i, x.position, x.id)
                        from (select i, f.position, f.id, public.tagesbericht_traeger_am(f.id, p_von + i) t
                                from public.tagesbericht_funktionen f cross join generate_series(0, p_bis - p_von) i
                               where f.archiviert_am is null or (f.archiviert_am at time zone 'Europe/Berlin')::date >= p_von) x
                       where (x.t ->> 'in_kraft')::boolean), '[]'::jsonb),
    'fenster', coalesce((select jsonb_agg(public.tagesbericht_fenster_json(w.id) || jsonb_build_object('quelle', w.quelle)
                           order by w.von, w.profil_id, w.id)
                           from public.tagesbericht_fenster w
                          where w.archiviert_am is null and w.von <= p_bis and (w.bis is null or w.bis >= p_von)), '[]'::jsonb),
    'raenge', coalesce((select jsonb_agg(jsonb_build_object('zuordnung_id', z.id, 'funktion_id', z.funktion_id,
                          'profil_id', z.profil_id, 'rang', z.rang, 'gueltig_ab', z.gueltig_ab, 'gueltig_bis', z.gueltig_bis)
                          order by z.funktion_id, z.rang nulls last, z.profil_id, z.gueltig_ab)
                          from public.tagesbericht_zuordnungen z
                          join public.tagesbericht_funktionen f on f.id = z.funktion_id
                               and (f.archiviert_am is null or (f.archiviert_am at time zone 'Europe/Berlin')::date >= p_von)
                         where z.art = 'vertretung' and z.archiviert_am is null
                           and z.gueltig_ab <= p_bis and (z.gueltig_bis is null or z.gueltig_bis >= p_von)), '[]'::jsonb),
    'kann_nicht', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', a.funktion_id, 'datum', a.datum,
                              'profil_id', a.profil_id) order by a.datum, a.funktion_id, a.profil_id)
                              from public.tagesbericht_absagen a
                             where a.archiviert_am is null and a.datum between p_von and p_bis), '[]'::jsonb)
  );
end;
$$;
revoke execute on function public.tagesbericht_vertretungsplan(date, date) from public, anon;
grant execute on function public.tagesbericht_vertretungsplan(date, date) to authenticated, service_role;

-- ⑥ ---------------------------------------------------------------------------
-- tagesbericht_lesen : clé AUS → le corps de 20261124210000, mot pour mot ; clé AN → la même forme, avec
-- vertretung_aktiv v2 = tagesbericht_zu_vertreten (règle ④ : les jours où la personne EST le porteur effectif par
-- remplacement, avec son rang ; bornés à [heute − 7 ; heute + 90] ∩ la période ; jamais le statut, la fenêtre ni l'id
-- du titulaire) et le rang de chaque affectation. Rien d'autre (fenêtres, « Kann nicht », vertreter : vertretung_lesen).
create or replace function public.tagesbericht_lesen(p_profil uuid, p_von date, p_bis date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_konto();
  v_wer uuid := coalesce(p_profil, auth.uid());
  v_funk text[];
  v_mit_eintrag uuid[];
begin
  if v_wer <> auth.uid() and v_konto <> 'leitung' then
    raise exception 'Keine Berechtigung — nur den eigenen Tagesbericht' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 400 then
    raise exception 'Zeitraum ungültig (höchstens 400 Tage)' using errcode = '22023';
  end if;
  -- B1 (banc visuel TB.2) : ce qui est archivé (fonction, tâche, affectation) n'est plus rendu, comme dans
  -- tagesbericht_themen_am ; seule exception : une tâche (et sa fonction) qui porte déjà une ENTRÉE de la
  -- personne dans la période — le passé reste lisible avec son titre.
  select coalesce(array_agg(distinct z.funktion_id), '{}') into v_funk
    from public.tagesbericht_zuordnungen z
    join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null
   where z.profil_id = v_wer and z.archiviert_am is null
     and z.gueltig_ab <= p_bis and (z.gueltig_bis is null or z.gueltig_bis >= p_von);
  select coalesce(array_agg(distinct e.thema_id), '{}') into v_mit_eintrag
    from public.tagesbericht_eintraege e join public.tagesbericht_tage g on g.id = e.tag_id
   where g.profil_id = v_wer and g.archiviert_am is null and g.datum between p_von and p_bis;
  if not public.tagesbericht_vertretung_an() then
  return jsonb_build_object(
    'profil_id', v_wer,
    'standard', (select e.wert from public.tagesbericht_einstellungen e where e.schluessel = 'standardzeit'),
    'person', (select jsonb_build_object('std_von', to_char(p.std_von, 'HH24:MI'), 'std_bis', to_char(p.std_bis, 'HH24:MI'), 'farbe', p.farbe)
                 from public.tagesbericht_personen p where p.profil_id = v_wer),
    'funktionen', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name, 'position', f.position) order by f.position, f.id)
                              from public.tagesbericht_funktionen f
                             where f.id = any (v_funk)
                                or f.id in (select t.funktion_id from public.tagesbericht_themen t where t.id = any (v_mit_eintrag))), '[]'::jsonb),
    'zuordnungen', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', z.funktion_id, 'art', z.art,
                                'gueltig_ab', z.gueltig_ab, 'gueltig_bis', z.gueltig_bis) order by z.gueltig_ab, z.funktion_id)
                               from public.tagesbericht_zuordnungen z
                              where z.profil_id = v_wer and z.archiviert_am is null and z.funktion_id = any (v_funk)
                                and z.gueltig_ab <= p_bis and (z.gueltig_bis is null or z.gueltig_bis >= p_von)), '[]'::jsonb),
    'themen', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'funktion_id', t.funktion_id, 'titel', t.titel,
                           'position', t.position, 'gueltig_ab', t.gueltig_ab, 'gueltig_bis', t.gueltig_bis)
                           order by t.funktion_id, t.position, t.gueltig_ab)
                          from public.tagesbericht_themen t
                         where (t.archiviert_am is null and t.funktion_id = any (v_funk)
                                and t.gueltig_ab <= p_bis and (t.gueltig_bis is null or t.gueltig_bis >= p_von))
                            or t.id = any (v_mit_eintrag)), '[]'::jsonb),
    'tage', coalesce((select jsonb_agg(public.tagesbericht_tag_json(g.id) order by g.datum)
                        from public.tagesbericht_tage g
                       where g.profil_id = v_wer and g.archiviert_am is null and g.datum between p_von and p_bis), '[]'::jsonb),
    -- les jours où la personne REMPLACE : TOUS les titulaires (haupt) en vigueur ce jour-là sont absents
    -- (urlaub / krank / frei) — Q6 (24.11) : une fonction peut avoir deux titulaires, un présent la couvre.
    -- Sans dire pourquoi (jamais le statut), bornés à [heute − 7 ; heute + 90] (Berlin) ∩ la période.
    'vertretung_aktiv', coalesce((select jsonb_agg(distinct jsonb_build_object('funktion_id', z.funktion_id, 'datum', g.datum))
                                    from public.tagesbericht_zuordnungen z
                                    join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null
                                    join public.tagesbericht_zuordnungen h on h.funktion_id = z.funktion_id and h.art = 'haupt'
                                         and h.archiviert_am is null and h.profil_id <> v_wer
                                    join public.tagesbericht_tage g on g.profil_id = h.profil_id and g.archiviert_am is null
                                         and g.status in ('urlaub', 'krank', 'frei')
                                   where z.profil_id = v_wer and z.art = 'vertretung' and z.archiviert_am is null
                                     and g.datum between p_von and p_bis
                                     -- relecture TB.2 : jamais la carte annuelle des absences du titulaire
                                     and g.datum between public.tagesbericht_heute() - 7 and public.tagesbericht_heute() + 90
                                     and g.datum >= z.gueltig_ab and (z.gueltig_bis is null or g.datum <= z.gueltig_bis)
                                     and g.datum >= h.gueltig_ab and (h.gueltig_bis is null or g.datum <= h.gueltig_bis)
                                     -- Q6 : aucun AUTRE titulaire en vigueur ce jour-là n'est présent (sans jour écrit = présent)
                                     and not exists (
                                       select 1 from public.tagesbericht_zuordnungen h2
                                        where h2.funktion_id = z.funktion_id and h2.art = 'haupt' and h2.archiviert_am is null
                                          and h2.profil_id <> v_wer
                                          and h2.gueltig_ab <= g.datum and (h2.gueltig_bis is null or h2.gueltig_bis >= g.datum)
                                          and not exists (select 1 from public.tagesbericht_tage g2
                                                           where g2.profil_id = h2.profil_id and g2.datum = g.datum
                                                             and g2.archiviert_am is null and g2.status in ('urlaub', 'krank', 'frei')))), '[]'::jsonb)
  );
  end if;

  -- D (tagesbericht:vertretung = an) -----------------------------------------------------------------
  return jsonb_build_object(
    'profil_id', v_wer,
    'standard', (select e.wert from public.tagesbericht_einstellungen e where e.schluessel = 'standardzeit'),
    'person', (select jsonb_build_object('std_von', to_char(p.std_von, 'HH24:MI'), 'std_bis', to_char(p.std_bis, 'HH24:MI'), 'farbe', p.farbe)
                 from public.tagesbericht_personen p where p.profil_id = v_wer),
    'funktionen', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name, 'position', f.position) order by f.position, f.id)
                              from public.tagesbericht_funktionen f
                             where f.id = any (v_funk)
                                or f.id in (select t.funktion_id from public.tagesbericht_themen t where t.id = any (v_mit_eintrag))), '[]'::jsonb),
    'zuordnungen', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', z.funktion_id, 'art', z.art,
                                'gueltig_ab', z.gueltig_ab, 'gueltig_bis', z.gueltig_bis, 'rang', z.rang) order by z.gueltig_ab, z.funktion_id)
                               from public.tagesbericht_zuordnungen z
                              where z.profil_id = v_wer and z.archiviert_am is null and z.funktion_id = any (v_funk)
                                and z.gueltig_ab <= p_bis and (z.gueltig_bis is null or z.gueltig_bis >= p_von)), '[]'::jsonb),
    'themen', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'funktion_id', t.funktion_id, 'titel', t.titel,
                           'position', t.position, 'gueltig_ab', t.gueltig_ab, 'gueltig_bis', t.gueltig_bis)
                           order by t.funktion_id, t.position, t.gueltig_ab)
                          from public.tagesbericht_themen t
                         where (t.archiviert_am is null and t.funktion_id = any (v_funk)
                                and t.gueltig_ab <= p_bis and (t.gueltig_bis is null or t.gueltig_bis >= p_von))
                            or t.id = any (v_mit_eintrag)), '[]'::jsonb),
    'tage', coalesce((select jsonb_agg(public.tagesbericht_tag_json(g.id) order by g.datum)
                        from public.tagesbericht_tage g
                       where g.profil_id = v_wer and g.archiviert_am is null and g.datum between p_von and p_bis), '[]'::jsonb),
    'vertretung_aktiv', public.tagesbericht_zu_vertreten(v_wer, p_von, p_bis)
  );
end;
$$;
revoke execute on function public.tagesbericht_lesen(uuid, date, date) from public, anon;
grant execute on function public.tagesbericht_lesen(uuid, date, date) to authenticated, service_role;

-- tagesbericht_stamm_lesen : clé AUS → le corps de 20261124210000 ; clé AN → + geteilt, rang, korrekturen.
create or replace function public.tagesbericht_stamm_lesen()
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
  if not public.tagesbericht_vertretung_an() then
  return jsonb_build_object(
    'einstellungen', coalesce((select jsonb_object_agg(e.schluessel, e.wert) from public.tagesbericht_einstellungen e), '{}'::jsonb),
    'funktionen', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name, 'position', f.position,
                     'archiviert', f.archiviert_am is not null) order by f.position, f.id) from public.tagesbericht_funktionen f), '[]'::jsonb),
    'themen', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'funktion_id', t.funktion_id, 'titel', t.titel,
                 'position', t.position, 'gueltig_ab', t.gueltig_ab, 'gueltig_bis', t.gueltig_bis,
                 'archiviert', t.archiviert_am is not null) order by t.funktion_id, t.position, t.gueltig_ab) from public.tagesbericht_themen t), '[]'::jsonb),
    'zuordnungen', coalesce((select jsonb_agg(jsonb_build_object('id', z.id, 'profil_id', z.profil_id,
                      'email', (select p.email from public.profiles p where p.id = z.profil_id),
                      'funktion_id', z.funktion_id, 'art', z.art, 'gueltig_ab', z.gueltig_ab, 'gueltig_bis', z.gueltig_bis,
                      'archiviert', z.archiviert_am is not null) order by z.funktion_id, z.art, z.gueltig_ab) from public.tagesbericht_zuordnungen z), '[]'::jsonb),
    'personen', coalesce((select jsonb_agg(jsonb_build_object('profil_id', x.profil_id,
                   'std_von', to_char(x.std_von, 'HH24:MI'), 'std_bis', to_char(x.std_bis, 'HH24:MI'), 'farbe', x.farbe)
                   order by x.profil_id) from public.tagesbericht_personen x), '[]'::jsonb),
    'signale', coalesce((select jsonb_agg(jsonb_build_object('typ', s.typ, 'funktion_id', s.funktion_id, 'thema_id', s.thema_id,
                  'aktiv', s.aktiv) order by s.typ) from public.tagesbericht_signale s), '[]'::jsonb)
  );
  end if;
  return jsonb_build_object(
    'einstellungen', coalesce((select jsonb_object_agg(e.schluessel, e.wert) from public.tagesbericht_einstellungen e), '{}'::jsonb),
    'funktionen', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name, 'position', f.position,
                     'archiviert', f.archiviert_am is not null, 'geteilt', f.geteilt) order by f.position, f.id) from public.tagesbericht_funktionen f), '[]'::jsonb),
    'themen', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'funktion_id', t.funktion_id, 'titel', t.titel,
                 'position', t.position, 'gueltig_ab', t.gueltig_ab, 'gueltig_bis', t.gueltig_bis,
                 'archiviert', t.archiviert_am is not null) order by t.funktion_id, t.position, t.gueltig_ab) from public.tagesbericht_themen t), '[]'::jsonb),
    'zuordnungen', coalesce((select jsonb_agg(jsonb_build_object('id', z.id, 'profil_id', z.profil_id,
                      'email', (select p.email from public.profiles p where p.id = z.profil_id),
                      'funktion_id', z.funktion_id, 'art', z.art, 'gueltig_ab', z.gueltig_ab, 'gueltig_bis', z.gueltig_bis,
                      'archiviert', z.archiviert_am is not null, 'rang', z.rang, 'korrekturen', z.korrekturen)
                      order by z.funktion_id, z.art, z.gueltig_ab) from public.tagesbericht_zuordnungen z), '[]'::jsonb),
    'personen', coalesce((select jsonb_agg(jsonb_build_object('profil_id', x.profil_id,
                   'std_von', to_char(x.std_von, 'HH24:MI'), 'std_bis', to_char(x.std_bis, 'HH24:MI'), 'farbe', x.farbe)
                   order by x.profil_id) from public.tagesbericht_personen x), '[]'::jsonb),
    'signale', coalesce((select jsonb_agg(jsonb_build_object('typ', s.typ, 'funktion_id', s.funktion_id, 'thema_id', s.thema_id,
                  'aktiv', s.aktiv) order by s.typ) from public.tagesbericht_signale s), '[]'::jsonb)
  );
end;
$$;
revoke execute on function public.tagesbericht_stamm_lesen() from public, anon;
grant execute on function public.tagesbericht_stamm_lesen() to authenticated, service_role;

-- tagesbericht_stamm_schreiben : le corps de 20261125000000 (garde T-7 bis comprise), plus :
--  · D0 (toujours) : une affectation existante qui change garde l'ancienne valeur dans `korrekturen` ;
--    un titulaire (haupt) n'a jamais de rang ;
--  · sous la clé : op funktion `geteilt` (Ja/Nein ; absent = gardé) ; op zuordnung `rang` (1…20, seulement pour
--    une vertretung ; absent = gardé ; null = sans rang) ; EN FIN de lot, sur l'état final, pour chaque op (même
--    règle que zuordnungPruefen / geteiltPruefen de traegerAm.js, D2) : « Rang schon vergeben » (même rang, autre
--    personne, périodes qui se recouvrent, quand l'op élargit ou change le rang) ; « Zwei Hauptverantwortliche
--    gleichzeitig nur bei geteilter Funktion » (un haupt élargi ou neuf, comptes actifs) ; « Die Funktion hat zwei
--    Hauptverantwortliche gleichzeitig — erst eine Zuordnung beenden » (geteilt décoché). Clore ou archiver ne
--    tombe jamais : le passé reste tel quel.
--  Clé AUS : rang et geteilt d'une op sont ignorés, aucune règle neuve (l'étape d'avant au bit près).
create or replace function public.tagesbericht_stamm_schreiben(p_ops jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  o jsonb;
  n int := 0;
  v_ab date;
  v_bis date;
  v_id uuid;
  v_von time;
  v_bis_t time;
  v_z public.tagesbericht_zuordnungen;
  v_t public.tagesbericht_themen;
  v_role text;
  v_aktiv boolean;
  v_arch boolean;
  v_d boolean;
  v_geteilt boolean;
  v_rang int;
  v_korr jsonb;
  v_breit boolean;
  v_pn int[] := '{}';
  v_pid uuid[] := '{}';
  v_pbreit boolean[] := '{}';
  v_prang boolean[] := '{}';
  v_gn int[] := '{}';
  v_gf text[] := '{}';
  v_neu public.tagesbericht_zuordnungen;
  i int;
begin
  if public.tagesbericht_konto() <> 'leitung' then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_ops is null or jsonb_typeof(p_ops) <> 'array' or jsonb_array_length(p_ops) = 0 or jsonb_array_length(p_ops) > 500 then
    raise exception 'Eingabe ungültig — 1 bis 500 Änderungen' using errcode = '22023';
  end if;
  v_d := public.tagesbericht_vertretung_an();
  -- tout le bloc dans une transaction : une op qui tombe annule les précédentes (tout ou rien) ;
  -- une valeur mal formée (uuid, date, nombre, booléen) ou hors des bornes des tables → 22023, en allemand.
  begin
  for o in select * from jsonb_array_elements(p_ops) loop
    if jsonb_typeof(o) <> 'object' then raise exception 'Änderung ungültig' using errcode = '22023'; end if;
    case o ->> 'art'
    when 'funktion' then
      if coalesce(o ->> 'id', '') !~ '^[a-z0-9_]{2,40}$' or length(btrim(coalesce(o ->> 'name', ''))) not between 1 and 80 then
        raise exception 'Funktion: Kennung (a-z, 0-9, _) und Name nötig' using errcode = '22023';
      end if;
      -- D (sous la clé) : la case « geteilte Funktion » ; absente = gardée
      v_geteilt := null;
      if v_d then
        v_geteilt := (o ->> 'geteilt')::boolean;
        if v_geteilt is false then
          v_gn := v_gn || (n + 1);
          v_gf := v_gf || (o ->> 'id');
        end if;
      end if;
      insert into public.tagesbericht_funktionen as f (id, name, position, geaendert_von, archiviert_am, geteilt)
      values (o ->> 'id', btrim(o ->> 'name'), coalesce((o ->> 'position')::int, 0), ich,
              case when (o ->> 'archiviert')::boolean then now() end, coalesce(v_geteilt, false))
      on conflict (id) do update set name = excluded.name, position = excluded.position, geaendert_am = now(),
        geaendert_von = ich,
        archiviert_am = case when (o ->> 'archiviert')::boolean then coalesce(f.archiviert_am, now()) else null end,
        geteilt = coalesce(v_geteilt, f.geteilt);
    when 'thema' then
      v_id := (o ->> 'id')::uuid;
      v_ab := (o ->> 'gueltig_ab')::date;
      v_bis := nullif(o ->> 'gueltig_bis', '')::date;
      if v_id is null or v_ab is null or length(btrim(coalesce(o ->> 'titel', ''))) not between 1 and 120
         or not exists (select 1 from public.tagesbericht_funktionen f where f.id = o ->> 'funktion_id') then
        raise exception 'Aufgabe: Id, Funktion, Titel und gültig ab nötig' using errcode = '22023';
      end if;
      -- T-7 bis (constat TB.2) : l'historique d'une tâche n'est jamais réécrit. Sur un id existant, la fonction
      -- ne change jamais ; le titre seulement tant qu'aucune entrée n'est écrite (même vidée depuis) ;
      -- dates, position et archivage restent modifiables. Renommer : ab einem Datum neue Aufgabe anlegen.
      select * into v_t from public.tagesbericht_themen x where x.id = v_id for update;
      if v_t.id is not null then
        if v_t.funktion_id is distinct from o ->> 'funktion_id' then
          raise exception 'Änderung Nr. % ungültig — eine Aufgabe wechselt nie die Funktion (neue Aufgabe anlegen)', n + 1
            using errcode = '22023';
        end if;
        if v_t.titel is distinct from btrim(o ->> 'titel')
           and exists (select 1 from public.tagesbericht_eintraege e where e.thema_id = v_id) then
          raise exception 'Änderung Nr. % ungültig — Aufgabe hat schon Einträge: ab einem Datum neue Aufgabe anlegen', n + 1
            using errcode = '22023';
        end if;
      end if;
      insert into public.tagesbericht_themen as t (id, funktion_id, titel, position, gueltig_ab, gueltig_bis, geaendert_von, archiviert_am)
      values (v_id, o ->> 'funktion_id', btrim(o ->> 'titel'), coalesce((o ->> 'position')::int, 0), v_ab, v_bis, ich,
              case when (o ->> 'archiviert')::boolean then now() end)
      on conflict (id) do update set titel = excluded.titel, position = excluded.position,
        gueltig_ab = excluded.gueltig_ab, gueltig_bis = excluded.gueltig_bis, geaendert_am = now(), geaendert_von = ich,
        archiviert_am = case when (o ->> 'archiviert')::boolean then coalesce(t.archiviert_am, now()) else null end;
    when 'zuordnung' then
      v_id := (o ->> 'id')::uuid;
      v_ab := (o ->> 'gueltig_ab')::date;
      v_bis := nullif(o ->> 'gueltig_bis', '')::date;
      if v_id is null or v_ab is null or coalesce(o ->> 'rolle', '') not in ('haupt', 'vertretung')
         or not exists (select 1 from public.tagesbericht_funktionen f where f.id = o ->> 'funktion_id') then
        raise exception 'Zuordnung: Id, Funktion, Rolle (haupt/vertretung) und gültig ab nötig' using errcode = '22023';
      end if;
      v_arch := coalesce((o ->> 'archiviert')::boolean, false);
      -- T-7 (relecture TB.2) : une affectation existante ne change JAMAIS de personne ni de fonction
      -- (l'historique des jours écrits en dépend) ; seulement dates, rolle et archivage.
      select * into v_z from public.tagesbericht_zuordnungen x where x.id = v_id for update;
      if v_z.id is not null and (v_z.profil_id is distinct from (o ->> 'profil_id')::uuid
                                 or v_z.funktion_id is distinct from o ->> 'funktion_id') then
        raise exception 'Änderung Nr. % ungültig — eine Zuordnung wechselt nie Person oder Funktion (neue Zuordnung anlegen)', n + 1
          using errcode = '22023';
      end if;
      -- la personne visée : un compte bureau ACTIF. Pour une personne partie (inactive), seule l'affectation
      -- existante peut être close (gueltig_bis) ou archivée — même rolle, même début, jamais rouverte.
      v_role := null;
      v_aktiv := null;
      select p.role, coalesce(p.aktiv, true) into v_role, v_aktiv from public.profiles p where p.id = (o ->> 'profil_id')::uuid;
      if v_role is distinct from 'disposition' then
        raise exception 'Änderung Nr. % ungültig — Zuordnung: nur ein Büro-Konto', n + 1 using errcode = '22023';
      end if;
      if not v_aktiv and not (v_z.id is not null and o ->> 'rolle' = v_z.art and v_ab = v_z.gueltig_ab
                              and (v_arch or (v_bis is not null and v_z.archiviert_am is null))) then
        raise exception 'Änderung Nr. % ungültig — Zuordnung: nur ein aktives Büro-Konto (eine bestehende wird nur beendet oder archiviert)', n + 1
          using errcode = '22023';
      end if;
      -- D : le rang (1…20), seulement pour une vertretung. Clé AUS : celui de la ligne, tel quel (null pour une
      -- neuve ; un haupt n'en a jamais). Clé AN : donné ; null explicite = sans rang ; absent = gardé.
      if o ->> 'rolle' = 'vertretung' then v_rang := v_z.rang; else v_rang := null; end if;
      if v_d then
        perform 1 from public.tagesbericht_funktionen f where f.id = o ->> 'funktion_id' for update;
        if o ? 'rang' and jsonb_typeof(o -> 'rang') <> 'null' then
          if o ->> 'rolle' <> 'vertretung' then
            raise exception 'Änderung Nr. % ungültig — Rang: nur für eine Vertretung', n + 1 using errcode = '22023';
          end if;
          if jsonb_typeof(o -> 'rang') <> 'number' or (o ->> 'rang') !~ '^[0-9]{1,3}$'
             or (o ->> 'rang')::int not between 1 and 20 then
            raise exception 'Änderung Nr. % ungültig — Rang: ganze Zahl von 1 bis 20', n + 1 using errcode = '22023';
          end if;
          v_rang := (o ->> 'rang')::int;
        elsif o ? 'rang' then
          v_rang := null;
        end if;
        -- élargit-elle ? (neuve, autre rolle, début plus tôt, fin plus tard ou ouverte, désarchivée)
        v_breit := v_z.id is null or v_z.art is distinct from o ->> 'rolle' or v_ab < v_z.gueltig_ab
          or (v_bis is null and v_z.gueltig_bis is not null)
          or (v_bis is not null and v_z.gueltig_bis is not null and v_bis > v_z.gueltig_bis)
          or v_z.archiviert_am is not null;
        v_pn := v_pn || (n + 1);
        v_pid := v_pid || v_id;
        v_pbreit := v_pbreit || v_breit;
        v_prang := v_prang || (v_z.rang is distinct from v_rang);
      end if;
      -- D0 : ce qui change sur une affectation existante garde son ancienne valeur (jamais d'uuid, jamais de texte)
      v_korr := '[]'::jsonb;
      if v_z.id is not null then
        if v_z.art is distinct from o ->> 'rolle' then
          v_korr := v_korr || jsonb_build_object('feld', 'art', 'vorher', v_z.art, 'am', now());
        end if;
        if v_z.gueltig_ab is distinct from v_ab then
          v_korr := v_korr || jsonb_build_object('feld', 'gueltig_ab', 'vorher', v_z.gueltig_ab, 'am', now());
        end if;
        if v_z.gueltig_bis is distinct from v_bis then
          v_korr := v_korr || jsonb_build_object('feld', 'gueltig_bis', 'vorher', v_z.gueltig_bis, 'am', now());
        end if;
        if (v_z.archiviert_am is not null) is distinct from v_arch then
          v_korr := v_korr || jsonb_build_object('feld', 'archiviert', 'vorher', v_z.archiviert_am is not null, 'am', now());
        end if;
        if v_z.rang is distinct from v_rang then
          v_korr := v_korr || jsonb_build_object('feld', 'rang', 'vorher', v_z.rang, 'am', now());
        end if;
      end if;
      insert into public.tagesbericht_zuordnungen as z (id, profil_id, funktion_id, art, gueltig_ab, gueltig_bis, geaendert_von, archiviert_am, rang)
      values (v_id, (o ->> 'profil_id')::uuid, o ->> 'funktion_id', o ->> 'rolle', v_ab, v_bis, ich,
              case when v_arch then now() end, v_rang)
      on conflict (id) do update set art = excluded.art,
        gueltig_ab = excluded.gueltig_ab, gueltig_bis = excluded.gueltig_bis, geaendert_am = now(), geaendert_von = ich,
        archiviert_am = case when (o ->> 'archiviert')::boolean then coalesce(z.archiviert_am, now()) else null end,
        rang = excluded.rang, korrekturen = z.korrekturen || v_korr;
    when 'person' then
      if not exists (select 1 from public.profiles p where p.id = (o ->> 'profil_id')::uuid and p.role = 'disposition') then
        raise exception 'Person: nur ein Büro-Konto' using errcode = '22023';
      end if;
      v_von := public.tagesbericht_zeit(o ->> 'std_von', 'Standard von');
      v_bis_t := public.tagesbericht_zeit(o ->> 'std_bis', 'Standard bis');
      if (v_von is null) <> (v_bis_t is null) or (v_bis_t is not null and v_bis_t <= v_von) then
        raise exception 'Person: Standardzeit von/bis ungültig' using errcode = '22023';
      end if;
      if o ->> 'farbe' is not null and (o ->> 'farbe') !~ '^[a-z_]{2,30}$' then
        raise exception 'Person: Farbe ungültig' using errcode = '22023';
      end if;
      insert into public.tagesbericht_personen as x (profil_id, std_von, std_bis, farbe, geaendert_von)
      values ((o ->> 'profil_id')::uuid, v_von, v_bis_t, o ->> 'farbe', ich)
      on conflict (profil_id) do update set std_von = excluded.std_von, std_bis = excluded.std_bis, farbe = excluded.farbe,
        geaendert_am = now(), geaendert_von = ich;
    when 'signal' then
      -- relecture TB.2 (DSGVO) : aucun écran de la Stufe A ne s'en sert ; un code libre (même de paie) ne
      -- doit pas entrer. Refusée entièrement ; la table reste vide jusqu'à la Stufe C.
      raise exception 'Änderung Nr. % ungültig — Signale kommen erst mit Stufe C', n + 1 using errcode = '22023';
    when 'einstellung' then
      if o ->> 'schluessel' is distinct from 'standardzeit' then
        raise exception 'Einstellung unbekannt' using errcode = '22023';
      end if;
      v_von := public.tagesbericht_zeit(o -> 'wert' ->> 'von', 'Standard von');
      v_bis_t := public.tagesbericht_zeit(o -> 'wert' ->> 'bis', 'Standard bis');
      if v_von is null or v_bis_t is null or v_bis_t <= v_von then
        raise exception 'Standardzeit: von und bis nötig, bis nach von' using errcode = '22023';
      end if;
      update public.tagesbericht_einstellungen e
         set wert = jsonb_build_object('von', to_char(v_von, 'HH24:MI'), 'bis', to_char(v_bis_t, 'HH24:MI')),
             geaendert_am = now(), geaendert_von = ich
       where e.schluessel = 'standardzeit';
    else
      raise exception 'Änderung unbekannt: %', coalesce(o ->> 'art', '—') using errcode = '22023';
    end case;
    n := n + 1;
  end loop;
  -- D (sous la clé) : les règles du référentiel, jugées sur l'état FINAL du lot (un lot qui ouvre avant de clore passe)
  for i in 1 .. coalesce(array_length(v_pn, 1), 0) loop
    select * into v_neu from public.tagesbericht_zuordnungen x where x.id = v_pid[i];
    continue when v_neu.archiviert_am is not null;
    if v_neu.art = 'vertretung' and v_neu.rang is not null and (v_pbreit[i] or v_prang[i])
       and exists (select 1 from public.tagesbericht_zuordnungen x
                    where x.funktion_id = v_neu.funktion_id and x.id <> v_neu.id and x.art = 'vertretung'
                      and x.archiviert_am is null and x.profil_id <> v_neu.profil_id and x.rang = v_neu.rang
                      and x.gueltig_ab <= coalesce(v_neu.gueltig_bis, 'infinity'::date)
                      and v_neu.gueltig_ab <= coalesce(x.gueltig_bis, 'infinity'::date)) then
      raise exception 'Änderung Nr. % ungültig — Rang schon vergeben', v_pn[i] using errcode = '22023';
    end if;
    if v_neu.art = 'haupt' and v_pbreit[i]
       and not coalesce((select f.geteilt from public.tagesbericht_funktionen f where f.id = v_neu.funktion_id), false)
       and exists (select 1 from public.profiles p where p.id = v_neu.profil_id and coalesce(p.aktiv, true))
       and exists (select 1 from public.tagesbericht_zuordnungen x
                    join public.profiles p on p.id = x.profil_id and coalesce(p.aktiv, true)
                   where x.funktion_id = v_neu.funktion_id and x.id <> v_neu.id and x.art = 'haupt'
                     and x.archiviert_am is null and x.profil_id <> v_neu.profil_id
                     and x.gueltig_ab <= coalesce(v_neu.gueltig_bis, 'infinity'::date)
                     and v_neu.gueltig_ab <= coalesce(x.gueltig_bis, 'infinity'::date)) then
      raise exception 'Änderung Nr. % ungültig — Zwei Hauptverantwortliche gleichzeitig nur bei geteilter Funktion', v_pn[i]
        using errcode = '22023';
    end if;
  end loop;
  for i in 1 .. coalesce(array_length(v_gn, 1), 0) loop
    if not coalesce((select f.geteilt from public.tagesbericht_funktionen f where f.id = v_gf[i]), false)
       and exists (select 1 from public.tagesbericht_zuordnungen a
                     join public.profiles pa on pa.id = a.profil_id and coalesce(pa.aktiv, true)
                     join public.tagesbericht_zuordnungen b on b.funktion_id = a.funktion_id and b.id > a.id
                     join public.profiles pb on pb.id = b.profil_id and coalesce(pb.aktiv, true)
                    where a.funktion_id = v_gf[i] and a.art = 'haupt' and b.art = 'haupt'
                      and a.archiviert_am is null and b.archiviert_am is null and a.profil_id <> b.profil_id
                      and a.gueltig_ab <= coalesce(b.gueltig_bis, 'infinity'::date)
                      and b.gueltig_ab <= coalesce(a.gueltig_bis, 'infinity'::date)) then
      raise exception 'Änderung Nr. % ungültig — Die Funktion hat zwei Hauptverantwortliche gleichzeitig — erst eine Zuordnung beenden', v_gn[i]
        using errcode = '22023';
    end if;
  end loop;
  exception
    when invalid_text_representation or invalid_datetime_format or datetime_field_overflow
      or numeric_value_out_of_range or check_violation or not_null_violation or foreign_key_violation then
      raise exception 'Änderung Nr. % ungültig — Kennung, Datum, Zahl oder Ja/Nein prüfen', n + 1 using errcode = '22023';
  end;
  return jsonb_build_object('angewendet', n);
end;
$$;
revoke execute on function public.tagesbericht_stamm_schreiben(jsonb) from public, anon;
grant execute on function public.tagesbericht_stamm_schreiben(jsonb) to authenticated, service_role;
