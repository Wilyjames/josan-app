-- =============================================================================
-- 20261124230000 · TAGESBERICHT — LOT 5 : ERFASSUNGSSTAND & ERINNERUNG.
-- ORDRE DIRECT DU PROPRIÉTAIRE (24.11.2026) : « le Qualitätsmanager doit pouvoir avoir un aperçu de
-- celui qui n'est pas à la ligne sur ses Tagesbericht, et doit avoir la possibilité, à travers Team,
-- de notifier un rappel à la personne de remplir son Tagesbericht ».
-- =============================================================================
-- DROIT NEUF SUR ORDRE DIRECT DU PROPRIÉTAIRE, SOUMIS À LA RELECTURE M3 : sonder.tagesbericht_stand
--   (catalogue, standard ['master','chefin','qm'], jamais retirable au master), semé UNE fois à
--   geschaeftsfuehrung, qualitaetsmanagement (le rôle QM tel que role_permissions le nomme :
--   20261001120000_qm1_rolle_qualitaetsmanagement.sql, drole 'qm') ET administrator — DÉCISION ÉCRITE
--   DU PROPRIÉTAIRE (25.11.2026 ~00:00Z, « gf qm admin », TB.2). L'Administrator est semé ici même ; le
--   déclencheur de la maison trg_rechte_katalog_nachziehen (20261028030000 : « master hat immer alles »)
--   ne fait que le redire. Aucun droit retiré.
--   BEFUND : aucun droit QM existant ne convient — les droits QM du catalogue (sonder.smart_radar,
--   sonder.josan_bilanz, sonder.kontrolle_vorbereiten, sonder.lohnsperren_baustelle) portent d'autres
--   domaines ; ansicht.* (W4, 20261028030300) ouvre des menus, pas une donnée par personne.
--   La leitung (sonder.vollzugriff, droit EXISTANT) a aussi accès.
--   BetrVG : cette vue est un SUIVI DE SAISIE PAR PERSONNE (dates seulement) — soumis à M3.
--
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée) :
--  ① public.tagesbericht_erinnerungen : un rappel envoyé (à qui, par qui, quels jours, quand, par quel
--    canal). RLS ACTIVÉE, AUCUNE policy, tout REVOKÉ (seules les RPC y vont). Jamais de DELETE :
--    un envoi échoué est archivé (archiviert_am), et le jour se rappelle de nouveau.
--    Au plus UN rappel actif (non archivé) par personne et par jour civil de Berlin, quel que soit
--    l'expéditeur (index unique partiel sur (an_profil, tag)).
--  ② l'interrupteur PROPRE read_from["tagesbericht:erinnerung"] = "an", EN PLUS de
--    read_from["tagesbericht:modul"] = "an" ; l'une ou l'autre ABSENTE = AUS : 42501, rien.
--  ③ QUI (tagesbericht_erinnerung_konto) : profil existant et ACTIF ; sonder.vollzugriff (leitung) ;
--    sinon un compte BUREAU (profiles.role = 'disposition') qui tient sonder.tagesbericht_stand
--    (hat_recht_fuer, role_permissions). Mitarbeiter, inactif, anon : jamais (42501).
--  ④ LE CALCUL « dû / saisi » suit EXACTEMENT src/modules/tagesbericht/logic.js (sollTage, tagErfasst) :
--    · dû : lundi–vendredi, sans les fériés RP (tagesbericht_feiertage_rp, même calcul que
--      src/lib/feiertageLand.js pour « RP », comparé année par année au banc), couvert par une
--      affectation NON ARCHIVÉE de la personne (haupt ou vertretung, gueltig_ab ≤ jour ≤ gueltig_bis|∞ :
--      l'union des affectations, un trou n'est pas dû) ; sur une FONCTION ARCHIVÉE, l'affectation est close
--      au jour de Berlin de l'archivage (N4, TB.2) : les jours d'avant restent dus, ceux d'après non ;
--      sans un jour au statut « feiertag », et
--      JUSQU'À HIER (Berlin) : aujourd'hui n'est pas encore en retard ;
--    · saisi : un texte non vide après trim dans erledigt, geplant ou zielbezug, OU le statut
--      urlaub / krank / frei (un jour posé d'avance compte). Un statut seul ne suffit pas.
--    Les fériés sont calculés AU SERVEUR (et non laissés au client) : tagesbericht_erinnern doit juger
--    que les jours rappelés sont « réellement ouverts » ; un calcul client ne le permettrait pas.
--  ⑤ RPC :
--    · tagesbericht_stand(von, bis)            (≤ 62 jours) → { heute, von, bis, personen:[{ profil_id,
--      email, offen:[date], erfasst, soll, letzter_tag, letzte_erinnerung, heute_erinnert }] } pour chaque
--      compte bureau actif ayant une affectation non archivée dans la période (close, pour une fonction
--      archivée, au jour de l'archivage — N4). JAMAIS : aucun texte, aucun
--      statut (krank surtout), aucune heure.
--    · tagesbericht_erinnern(profil, tage[])    les jours doivent être réellement ouverts (sinon 22023) ;
--      un rappel par personne et par jour (sinon 22023 « Heute schon erinnert ») ; pas à soi-même (22023) ;
--      écrit la ligne (kanal 'ausstehend') et rend { id, text } — le message allemand prêt à envoyer.
--    · tagesbericht_erinnerung_kanal(id, kanal) l'expéditeur seul note le canal réellement utilisé :
--      'team' (message direct du Dispo-Team, envoyé PAR LE CLIENT au nom de l'expéditeur, RPC existante
--      dispo_nachricht_senden) ou 'fehlgeschlagen' (la ligne est archivée : le rappel peut repartir).
--    Ce fichier n'écrit RIEN dans les tables du chat ni des notifications : l'envoi est celui du client.
--
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du
-- Stundenzettel n'est lue ni écrite.
-- DONNÉE PERSONNELLE VISIBLE : l'e-mail du compte (profiles.email) et, par jour, « dû et non saisi » —
-- à la leitung et au QM SEULEMENT. Rien du contenu du rapport.
--
-- ROLLBACK : la clé read_from["tagesbericht:erinnerung"] = "aus" éteint tout (42501). Complet (jamais
-- joué d'office) : supabase/rollback/20261124230000_tagesbericht_erinnerung_inverse.sql (les fonctions
-- tombent ; la table et le droit restent : on archive, on ne supprime pas).
-- Fiche : docs/schalter/tagesbericht-erinnerung.md
-- Bancs : src/modules/tagesbericht/__tests__/erinnerung-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.tagesbericht_erinnerungen (
  id            uuid primary key default gen_random_uuid(),
  an_profil     uuid not null references public.profiles (id),
  von_profil    uuid not null references public.profiles (id),
  tage          date[] not null check (cardinality(tage) between 1 and 62),
  tag           date not null,
  gesendet_am   timestamptz not null default now(),
  kanal         text not null default 'ausstehend' check (kanal in ('ausstehend', 'team', 'fehlgeschlagen')),
  archiviert_am timestamptz,
  check (kanal <> 'fehlgeschlagen' or archiviert_am is not null)
);
create unique index if not exists tagesbericht_erinnerungen_tag_uidx
  on public.tagesbericht_erinnerungen (an_profil, tag) where archiviert_am is null;
comment on table public.tagesbericht_erinnerungen is
  'Tagesbericht (24.11.2026, Lot 5) : eine Erinnerung an eine Büro-Person (offene Tage), über das Dispo-Team gesendet. Höchstens eine aktive je Person und Berliner Tag. Nur über RPC. Nie löschen, archivieren.';
comment on column public.tagesbericht_erinnerungen.tag is
  'Der Berliner Kalendertag des Sendens (tagesbericht_heute()) — höchstens eine nicht archivierte Erinnerung je Person und Tag.';

alter table public.tagesbericht_erinnerungen enable row level security;
revoke all on public.tagesbericht_erinnerungen from public, anon, authenticated;
grant all on public.tagesbericht_erinnerungen to service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('tagesbericht_erinnerungen', 'betrieb', 'Tagesbericht (24.11.2026, Lot 5) : Erinnerungen an offene Tage, über das Dispo-Team.', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- Le droit neuf (voir l'en-tête) : catalogue, puis semis au PREMIER passage seulement.
do $do$
declare
  v_erster boolean := true;
begin
  if to_regclass('public.rechte_katalog') is not null then
    v_erster := not exists (select 1 from public.rechte_katalog where recht = 'sonder.tagesbericht_stand');
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('sonder.tagesbericht_stand', 'sonder', 'Qualität', 'Tagesbericht-Stand sehen und erinnern',
       'Sieht je Büro-Person, welche Tage im Tagesbericht offen sind (nur Daten, nie Text, Status oder Uhrzeit), und erinnert die Person über das Dispo-Team. Wirkt erst mit den Schaltern tagesbericht:modul und tagesbericht:erinnerung.',
       array['master', 'chefin', 'qm']::text[], array['master']::text[])
    on conflict (recht) do nothing;
  end if;
  if v_erster and to_regclass('public.role_permissions') is not null then
    insert into public.role_permissions (rolle, permission) values
      ('geschaeftsfuehrung', 'sonder.tagesbericht_stand'),
      ('qualitaetsmanagement', 'sonder.tagesbericht_stand'),
      ('administrator', 'sonder.tagesbericht_stand')
    on conflict do nothing;
  end if;
end
$do$;

-- ② ---------------------------------------------------------------------------
create or replace function public.tagesbericht_erinnerung_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'tagesbericht:erinnerung' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.tagesbericht_erinnerung_an() is
  'Tagesbericht Lot 5 : read_from["tagesbericht:erinnerung"] = "an" (zusätzlich zu tagesbericht:modul). Absent = AUS.';
revoke all on function public.tagesbericht_erinnerung_an() from public, anon, authenticated;
grant execute on function public.tagesbericht_erinnerung_an() to service_role;

-- ④ Les fériés légaux de Rhénanie-Palatinat (RP) d'une année : le calcul de src/lib/feiertageLand.js
-- (Pâques Meeus/Jones/Butcher ; Neujahr, Karfreitag, Ostermontag, 1. Mai, Himmelfahrt, Pfingstmontag,
-- Fronleichnam, 3. Oktober, Allerheiligen, 25. et 26. Dezember). Le banc le compare au client.
create or replace function public.tagesbericht_feiertage_rp(p_jahr int)
returns date[]
language plpgsql
immutable
set search_path = ''
as $$
declare
  a int; b int; c int; d int; e int; f int; g int; h int; i int; k int; l int; m int;
  v_ostern date;
begin
  if p_jahr is null or p_jahr < 1900 or p_jahr > 2200 then return '{}'; end if;
  a := p_jahr % 19; b := p_jahr / 100; c := p_jahr % 100;
  d := b / 4; e := b % 4; f := (b + 8) / 25; g := (b - f + 1) / 3;
  h := (19 * a + b - d - g + 15) % 30; i := c / 4; k := c % 4;
  l := (32 + 2 * e + 2 * i - h - k) % 7; m := (a + 11 * h + 22 * l) / 451;
  v_ostern := make_date(p_jahr, (h + l - 7 * m + 114) / 31, ((h + l - 7 * m + 114) % 31) + 1);
  return array[make_date(p_jahr, 1, 1), v_ostern - 2, v_ostern + 1, make_date(p_jahr, 5, 1), v_ostern + 39,
               v_ostern + 50, v_ostern + 60, make_date(p_jahr, 10, 3), make_date(p_jahr, 11, 1),
               make_date(p_jahr, 12, 25), make_date(p_jahr, 12, 26)];
end;
$$;
revoke all on function public.tagesbericht_feiertage_rp(int) from public, anon, authenticated;
grant execute on function public.tagesbericht_feiertage_rp(int) to service_role;

-- ③ qui appelle : le profil (uuid) d'un QM (sonder.tagesbericht_stand, compte bureau) ou de la leitung.
create or replace function public.tagesbericht_erinnerung_konto()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  p public.profiles;
begin
  if not public.tagesbericht_an() or not public.tagesbericht_erinnerung_an() then
    raise exception 'Tagesbericht-Erinnerung ist ausgeschaltet' using errcode = '42501';
  end if;
  if ich is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  select * into p from public.profiles x where x.id = ich;
  if not found or not coalesce(p.aktiv, true) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if coalesce(public.hat_recht_fuer(ich, 'sonder.vollzugriff'), false) then return ich; end if;
  if p.role = 'disposition' and coalesce(public.hat_recht_fuer(ich, 'sonder.tagesbericht_stand'), false) then return ich; end if;
  raise exception 'Keine Berechtigung — der Tagesbericht-Stand gehört zum Qualitätsmanagement und zur Leitung' using errcode = '42501';
end;
$$;
revoke all on function public.tagesbericht_erinnerung_konto() from public, anon, authenticated;
grant execute on function public.tagesbericht_erinnerung_konto() to service_role;

-- Un jour est-il saisi ? (logic.js tagErfasst) : urlaub / krank / frei, ou un texte non vide après trim.
create or replace function public.tagesbericht_tag_erfasst(p_tag_id uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return exists (select 1 from public.tagesbericht_tage g
                  where g.id = p_tag_id
                    and (g.status in ('urlaub', 'krank', 'frei')
                         or exists (select 1 from public.tagesbericht_eintraege e where e.tag_id = g.id
                                     and (nullif(btrim(coalesce(e.erledigt, '')), '') is not null
                                       or nullif(btrim(coalesce(e.geplant, '')), '') is not null
                                       or nullif(btrim(coalesce(e.zielbezug, '')), '') is not null))));
end;
$$;
revoke all on function public.tagesbericht_tag_erfasst(uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_tag_erfasst(uuid) to service_role;

-- Les jours DUS d'une personne sur [von, min(bis, hier)], avec « saisi » (logic.js sollTage, voir ④).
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

-- Le message allemand d'un rappel : « Erinnerung: Bitte trage deinen Tagesbericht für Mo 23.11., Di 24.11. nach. »
-- (10 jours au plus, puis « und n weitere Tage »). Même texte que src/modules/tagesbericht/erinnerung.js.
create or replace function public.tagesbericht_erinnerung_text(p_tage date[])
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_wt text[] := array['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  v_liste text;
  v_n int;
begin
  select string_agg(v_wt[extract(isodow from x.d)::int] || ' ' || lpad(extract(day from x.d)::int::text, 2, '0') || '.'
                    || lpad(extract(month from x.d)::int::text, 2, '0') || '.', ', ' order by x.d)
    into v_liste
    from (select distinct u.d from unnest(p_tage) u(d) where u.d is not null order by u.d limit 10) x;
  select count(distinct u.d) - 10 into v_n from unnest(p_tage) u(d) where u.d is not null;
  return 'Erinnerung: Bitte trage deinen Tagesbericht für ' || coalesce(v_liste, '')
      || case when v_n = 1 then ' und 1 weiteren Tag' when v_n > 1 then ' und ' || v_n || ' weitere Tage' else '' end
      || ' nach.';
end;
$$;
revoke all on function public.tagesbericht_erinnerung_text(date[]) from public, anon, authenticated;
grant execute on function public.tagesbericht_erinnerung_text(date[]) to service_role;

-- ⑤ ---------------------------------------------------------------------------
-- Le stand de saisie (≤ 62 jours) : par compte bureau actif affecté dans la période, ses jours dus non
-- saisis (dates), ses comptes, son dernier jour saisi, son dernier rappel. Jamais un texte, un statut, une heure.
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

-- Rappeler à une personne ses jours ouverts. Écrit la ligne (kanal 'ausstehend') et rend { id, text } :
-- le client envoie `text` par le Dispo-Team, au nom de l'expéditeur, puis note le canal.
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

-- Le canal réellement utilisé, noté par l'expéditeur : 'team' (envoyé) ou 'fehlgeschlagen' (archivé :
-- le rappel peut repartir aujourd'hui). Un rejeu du même canal rend la ligne telle quelle.
create or replace function public.tagesbericht_erinnerung_kanal(p_id uuid, p_kanal text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.tagesbericht_erinnerung_konto();
  r public.tagesbericht_erinnerungen;
begin
  if p_kanal is null or p_kanal not in ('team', 'fehlgeschlagen') then
    raise exception 'Kanal ungültig (team oder fehlgeschlagen)' using errcode = '22023';
  end if;
  select * into r from public.tagesbericht_erinnerungen x where x.id = p_id for update;
  if not found then raise exception 'Erinnerung unbekannt' using errcode = '22023'; end if;
  if r.von_profil <> ich then
    raise exception 'Keine Berechtigung — nur der Absender vermerkt den Kanal' using errcode = '42501';
  end if;
  if r.kanal = p_kanal then return jsonb_build_object('id', r.id, 'kanal', r.kanal); end if;
  if r.kanal <> 'ausstehend' then
    raise exception 'Kanal schon vermerkt' using errcode = '22023';
  end if;
  update public.tagesbericht_erinnerungen x
     set kanal = p_kanal, archiviert_am = case when p_kanal = 'fehlgeschlagen' then now() else x.archiviert_am end
   where x.id = r.id;
  return jsonb_build_object('id', r.id, 'kanal', p_kanal);
end;
$$;
revoke execute on function public.tagesbericht_erinnerung_kanal(uuid, text) from public, anon;
grant execute on function public.tagesbericht_erinnerung_kanal(uuid, text) to authenticated, service_role;
