-- =============================================================================
-- 20261130040000 · CLIENT-FEHLER-ZÄHLER (M3, 30.11.2026) — LE COMPTE ANONYME
-- DES REFUS QUE LE SERVEUR NE GARDE PAS.
-- =============================================================================
-- LE CONSTAT (audit « santé prod », 30.11) : un refus de trigger ou de RPC
--  (42501, P0001, 22023, PT409…) et un dépassement de délai (57014) ne laissent
--  AUCUNE trace côté serveur : kv_spiegel_fehler est vide depuis toujours,
--  event_log ne porte aucun type d'erreur, schreib_quittungen ne garde que les
--  succès, cron.job_run_details n'est gardé que 3 jours. Le transaction refusée
--  emporte tout ce qu'elle aurait écrit. Seul le client SAIT qu'il a échoué.
--
-- LE MODÈLE : kv_kollision_zaehler / kollision_zaehlen (20261031090000/090100) —
--  un compte par jour, sans valeur, sans auteur, écrit par une seule RPC.
--
-- CE QUE POSE CETTE MIGRATION (additive : deux tables, quatre fonctions, un job) :
--  ① public.client_fehler_zaehler (tag, ziel, sqlstate, n) — tag = jour de
--     Berlin (posé par le SERVEUR, jamais par l'horloge du client) ; ziel =
--     « rpc:<nom> » | « tab:<table> » | « kv:<préfixe de la liste blanche> » |
--     « sonstige » ; sqlstate = 5 caractères [0-9A-Z] | « netz » |
--     « timeout_client ». NI nom, NI uid, NI contenu, NI message libre.
--     Une cible Lohn se compte sous son nom de RPC, rien de plus.
--     RLS : SELECT par qui porte config.write (administrator,
--     geschaeftsfuehrung en prod) ; un Mitarbeiter, jamais. Aucune écriture
--     client (insert/update/delete révoqués) ; service_role lit.
--  ② public.client_fehler_takt (minute, n) — la borne de débit GLOBALE, sans
--     identité (comme kv_kollision_drossel).
--  ③ client_fehler_ziel_pruefen(text) : la liste blanche. « rpc:<nom> » n'est
--     reçu que si la fonction EXISTE dans public, « tab:<nom> » que si la
--     relation existe dans public, « kv:<p> » que si p est dans la liste fixe
--     ci-dessous (miroir de src/lib/fehlerZaehler.js, KV_PRAEFIXE ; banc
--     d'égalité). Toute autre forme → « sonstige ». Aucun texte libre ne passe :
--     un nom de fonction, de table ou un préfixe codé, rien d'autre.
--  ④ client_fehler_zaehlen(p_eintraege jsonb) : SECURITY DEFINER, authenticated.
--     · interrupteur read_from["diag:fehler_zaehler"] = "an" ; sinon {zaehler:
--       "aus"} et RIEN n'est écrit (ni compteur, ni minute) ;
--     · lot : un tableau d'au plus 50 objets {ziel, sqlstate, k} (sinon 22023) ;
--     · k borné à 1..100 par entrée, 1 000 par appel ; n par ligne ≤ 10^9 ;
--     · sqlstate hors forme : l'entrée est écartée (verworfen) ;
--     · au plus 600 appels par minute en tout (au-delà : « gedrosselt », rien
--       écrit) ; au plus 1 000 lignes neuves par jour (au-delà, seules les
--       lignes existantes comptent) ;
--     · upsert n = n + k.
--  ⑤ client_fehler_uebersicht(p_tage int) : SECURITY DEFINER, config.write
--     (sinon 42501) ; les agrégats des p_tage derniers jours de Berlin (1..90).
--  ⑥ client_fehler_zaehler_pflege() : la rétention. Supprime les agrégats de
--     plus de 90 jours de client_fehler_zaehler et les minutes de plus d'un jour
--     de client_fehler_takt — CES DEUX TABLES SEULEMENT. Exécutable par
--     personne (cron seul). pg_cron 'client-fehler-zaehler-pflege' chaque jour
--     à 03:41 UTC ; PGlite n'a pas pg_cron : NOTICE.
--     Pourquoi un DELETE et pas un marquage : la règle « jamais de DELETE »
--     protège les données d'exploitation et les traces d'une personne
--     (archiviert_am). Ces lignes ne sont ni l'un ni l'autre : des agrégats
--     anonymes de classe « system », dont la rétention EST la borne de volume
--     (un marquage les garderait toutes). Même ligne que kv_kollision_drossel
--     (delete dans le corps de kollision_zaehlen). La migration elle-même
--     n'exécute AUCUN DELETE. Aucun job de sauvegarde.
--
-- CE QU'ELLE NE FAIT PAS : aucun droit existant touché, role_permissions intact,
--  aucun trigger, l'interrupteur n'est PAS posé (absent = AUS).
--
-- INTERRUPTEUR : docs/schalter/diag-fehler-zaehler.md
-- BANC : src/__tests__/fehler-zaehler-1130/fehler-zaehler-pglite.test.js
-- ROLLBACK :
--   update public.app_config set value = value - 'diag:fehler_zaehler' where key = 'read_from';
--   select cron.unschedule('client-fehler-zaehler-pflege');
--   drop function if exists public.client_fehler_zaehler_pflege();
--   drop function if exists public.client_fehler_uebersicht(int);
--   drop function if exists public.client_fehler_zaehlen(jsonb);
--   drop function if exists public.client_fehler_ziel_pruefen(text);
--   delete from public.tabellen_klassen where tabelle in ('client_fehler_zaehler', 'client_fehler_takt');
--   drop table if exists public.client_fehler_takt;
--   drop table if exists public.client_fehler_zaehler;
-- Rejouable : if not exists / on conflict / create or replace.
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.client_fehler_zaehler (
  tag      date   not null,
  ziel     text   not null check (char_length(ziel) between 1 and 80 and ziel ~ '^[a-z0-9_:]+$'),
  sqlstate text   not null check (sqlstate ~ '^[0-9A-Z]{5}$' or sqlstate in ('netz', 'timeout_client')),
  n        bigint not null default 0 check (n >= 0),
  primary key (tag, ziel, sqlstate)
);
alter table public.client_fehler_zaehler enable row level security;
revoke all on table public.client_fehler_zaehler from public, anon, authenticated, service_role;
grant select on table public.client_fehler_zaehler to authenticated, service_role;
drop policy if exists client_fehler_zaehler_buero_lesen on public.client_fehler_zaehler;
create policy client_fehler_zaehler_buero_lesen on public.client_fehler_zaehler
  for select to authenticated using (public.authorize('config.write'));

-- ② ---------------------------------------------------------------------------
create table if not exists public.client_fehler_takt (
  minute timestamptz primary key,
  n      integer not null default 0 check (n >= 0)
);
alter table public.client_fehler_takt enable row level security;
revoke all on table public.client_fehler_takt from public, anon, authenticated, service_role;
grant select on table public.client_fehler_takt to service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('client_fehler_zaehler', 'system', 'Compteur technique anonyme des refus vus par le client (jour, cible codee, sqlstate, n) : mesure, pas de donnee metier.', null),
  ('client_fehler_takt', 'system', 'Borne de debit du compteur d erreurs client : appels par minute, sans identite.', null)
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ③ ---------------------------------------------------------------------------
create or replace function public.client_fehler_ziel_pruefen(p_ziel text)
returns text
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  -- MIROIR de src/lib/fehlerZaehler.js (KV_PRAEFIXE) — banc d'égalité. Des mots du code, jamais un nom.
  c_kv constant text[] := array[
    'app', 'app:stammdaten', 'app:ui',
    'backup', 'chat', 'chat:konv', 'diag', 'dispo', 'file', 'foto', 'fuhrpark', 'geo', 'geoadr',
    'kraftstoff', 'ln', 'lohn', 'ma', 'material', 'plan', 'plan:index', 'plan:praesenz', 'plan:week',
    'projektierung', 'projektierung:dossier', 'route', 'sakra', 'team', 'ui', 'unterkunft', 'verlauf',
    'state',
    'state:abschluss', 'state:admin', 'state:akten', 'state:anschlaege', 'state:anschlag', 'state:antraege',
    'state:anwesen', 'state:aufgabenerinnerung', 'state:auditmappen', 'state:azkeinstellungen',
    'state:azkkorrektur', 'state:bareme', 'state:baustelle', 'state:baustellenfotos', 'state:brett',
    'state:brettack', 'state:buero', 'state:bueroabschluss', 'state:buerokonfig', 'state:chatindex',
    'state:conf', 'state:conf2', 'state:dateien', 'state:datencenter', 'state:dispomsgs',
    'state:dispoprofiles', 'state:distanzmatrix', 'state:dokumentationen', 'state:dokumente',
    'state:dokumentkatalog', 'state:dokumentregister', 'state:dossiers', 'state:durchfuehrung',
    'state:elkontrolle', 'state:erinner', 'state:erloeszuordnung', 'state:eventlog',
    'state:fahrgemeinschaft', 'state:fahrgemeinschaften', 'state:fileindex', 'state:finanzen',
    'state:fuelreq', 'state:fuelwk', 'state:fuhrpark', 'state:gfleitlinien', 'state:hinweise', 'state:ist',
    'state:kaskade', 'state:ketten', 'state:konten', 'state:koordination', 'state:kundenkataloge',
    'state:lehren', 'state:ln', 'state:lnanfragen', 'state:lnklaerung', 'state:lohn', 'state:lohnabschluss',
    'state:lohnabzug', 'state:lohneinstellungen', 'state:lohnexporte', 'state:lohnfreigabe',
    'state:lohnklaerung', 'state:lohnkonditionen', 'state:lohnkonfig', 'state:lohnkosten',
    'state:lohnmonat', 'state:lohnsaetze', 'state:lohnsonderfall', 'state:material', 'state:monatsabschluss',
    'state:msgs', 'state:nachfassen', 'state:nachtraege', 'state:nachweis', 'state:nichtkonformitaeten',
    'state:notation', 'state:notifstatus', 'state:notifv2', 'state:personalakte', 'state:planungsfaelle',
    'state:projekte', 'state:projektierung', 'state:psaq', 'state:qm', 'state:qualis', 'state:rechnreg',
    'state:rechnungzuordnung', 'state:sakrakanal', 'state:sentinelle', 'state:showroom', 'state:smart',
    'state:sonstige', 'state:statistik', 'state:steuerfaelle', 'state:stunden', 'state:tankbeleg',
    'state:tankbelegzuordnung', 'state:unterkunft', 'state:urlaubkuerzung', 'state:verf',
    'state:verwaltung', 'state:wa', 'state:warueck', 'state:weeks', 'state:woerterbuch',
    'state:zaehler', 'state:zeitbefunde'
  ];
  v_name text;
begin
  if p_ziel is null or char_length(p_ziel) > 80 then return 'sonstige'; end if;
  if p_ziel = 'sonstige' then return 'sonstige'; end if;
  if left(p_ziel, 3) = 'kv:' then
    return case when substr(p_ziel, 4) = any (c_kv) then p_ziel else 'sonstige' end;
  end if;
  if left(p_ziel, 4) in ('rpc:', 'tab:') then
    v_name := substr(p_ziel, 5);
    if v_name !~ '^[a-z_][a-z0-9_]{0,62}$' then return 'sonstige'; end if;
    if left(p_ziel, 4) = 'rpc:' then
      return case when exists (select 1 from pg_catalog.pg_proc p
                                where p.pronamespace = 'public'::regnamespace and p.proname = v_name)
                  then p_ziel else 'sonstige' end;
    end if;
    return case when exists (select 1 from pg_catalog.pg_class c
                              where c.relnamespace = 'public'::regnamespace and c.relname = v_name
                                and c.relkind in ('r', 'p', 'v', 'm'))
                then p_ziel else 'sonstige' end;
  end if;
  return 'sonstige';
end;
$$;
revoke all on function public.client_fehler_ziel_pruefen(text) from public, anon, authenticated;
grant execute on function public.client_fehler_ziel_pruefen(text) to service_role;

-- ④ ---------------------------------------------------------------------------
create or replace function public.client_fehler_zaehlen(p_eintraege jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_tag      date := (now() at time zone 'Europe/Berlin')::date;
  v_min      timestamptz := date_trunc('minute', now());
  v_takt     int;
  v_frei     int;
  v_gezaehlt int := 0;
  v_verworfen int := 0;
begin
  if auth.uid() is null then
    raise exception 'client_fehler_zaehlen: nicht angemeldet' using errcode = '42501';
  end if;
  if coalesce((select c.value ->> 'diag:fehler_zaehler' from public.app_config c where c.key = 'read_from'), 'aus') <> 'an' then
    return jsonb_build_object('ok', true, 'zaehler', 'aus', 'gezaehlt', 0, 'verworfen', 0);
  end if;
  if p_eintraege is null or jsonb_typeof(p_eintraege) <> 'array' then
    raise exception 'client_fehler_zaehlen: ein Array erwartet' using errcode = '22023';
  end if;
  if jsonb_array_length(p_eintraege) > 50 then
    raise exception 'client_fehler_zaehlen: höchstens 50 Einträge je Aufruf' using errcode = '22023';
  end if;

  -- Débit global, sans identité
  insert into public.client_fehler_takt as d (minute, n) values (v_min, 1)
  on conflict (minute) do update set n = d.n + 1
  returning d.n into v_takt;
  if v_takt > 600 then
    return jsonb_build_object('ok', true, 'zaehler', 'gedrosselt', 'gezaehlt', 0, 'verworfen', jsonb_array_length(p_eintraege));
  end if;

  v_frei := greatest(1000 - (select count(*) from public.client_fehler_zaehler z where z.tag = v_tag), 0);
  with roh as (
    select t.e, t.ord from jsonb_array_elements(p_eintraege) with ordinality t(e, ord)
  ), gueltig as (
    select r.ord,
           public.client_fehler_ziel_pruefen(case when jsonb_typeof(r.e -> 'ziel') = 'string' then r.e ->> 'ziel' end) ziel,
           r.e ->> 'sqlstate' sqlstate,
           case when (r.e ->> 'k') ~ '^[0-9]{1,6}$' then least(greatest((r.e ->> 'k')::int, 1), 100) else 1 end k
      from roh r
     where jsonb_typeof(r.e) = 'object'
       and ((r.e ->> 'sqlstate') ~ '^[0-9A-Z]{5}$' or (r.e ->> 'sqlstate') in ('netz', 'timeout_client'))
  ), kumuliert as (
    select g.*, sum(g.k) over (order by g.ord) kum from gueltig g
  ), los as (   -- au plus 1 000 par appel : l'entrée qui passe la borne est rognée, les suivantes écartées
    select ziel, sqlstate, least(k, 1000 - (kum - k))::int k from kumuliert where kum - k < 1000
  ), g as (
    select l.ziel, l.sqlstate, sum(l.k)::bigint k, count(*)::int zeilen,
           exists (select 1 from public.client_fehler_zaehler z
                    where z.tag = v_tag and z.ziel = l.ziel and z.sqlstate = l.sqlstate) da
      from los l group by l.ziel, l.sqlstate
  ), zugelassen as (
    select ziel, sqlstate, k from g where da
    union all
    select ziel, sqlstate, k from (select ziel, sqlstate, k from g where not da order by ziel, sqlstate limit v_frei) neu
  ), ins as (
    insert into public.client_fehler_zaehler as z (tag, ziel, sqlstate, n)
    select v_tag, ziel, sqlstate, least(k, 1000000000) from zugelassen
    on conflict (tag, ziel, sqlstate) do update
      set n = least(z.n + excluded.n, 1000000000)
    returning 1
  )
  select coalesce((select sum(k) from zugelassen), 0)::int,
         jsonb_array_length(p_eintraege) - coalesce((select sum(zeilen) from g), 0)::int
    into v_gezaehlt, v_verworfen;
  return jsonb_build_object('ok', true, 'zaehler', 'an', 'gezaehlt', v_gezaehlt, 'verworfen', v_verworfen);
end;
$$;
revoke all on function public.client_fehler_zaehlen(jsonb) from public, anon, authenticated;
grant execute on function public.client_fehler_zaehlen(jsonb) to authenticated, service_role;

-- ⑤ ---------------------------------------------------------------------------
create or replace function public.client_fehler_uebersicht(p_tage int default 7)
returns table (tag date, ziel text, sqlstate text, n bigint)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_tage int := least(greatest(coalesce(p_tage, 7), 1), 90);
begin
  if auth.uid() is null or not public.authorize('config.write') then
    raise exception 'client_fehler_uebersicht: nur Administration und Geschäftsführung' using errcode = '42501';
  end if;
  return query
    select z.tag, z.ziel, z.sqlstate, z.n
      from public.client_fehler_zaehler z
     where z.tag > (now() at time zone 'Europe/Berlin')::date - v_tage
     order by z.tag desc, z.n desc, z.ziel, z.sqlstate
     limit 2000;
end;
$$;
revoke all on function public.client_fehler_uebersicht(int) from public, anon, authenticated;
grant execute on function public.client_fehler_uebersicht(int) to authenticated, service_role;

-- ⑥ ---------------------------------------------------------------------------
create or replace function public.client_fehler_zaehler_pflege()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt int;
  v_min int;
begin
  delete from public.client_fehler_zaehler
   where tag < (now() at time zone 'Europe/Berlin')::date - 90;
  get diagnostics v_alt = row_count;
  delete from public.client_fehler_takt where minute < now() - interval '1 day';
  get diagnostics v_min = row_count;
  return jsonb_build_object('zaehler_entfernt', v_alt, 'takt_entfernt', v_min);
end;
$$;
revoke all on function public.client_fehler_zaehler_pflege() from public, anon, authenticated, service_role;

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('client-fehler-zaehler-pflege', '41 3 * * *',
      $job$ select public.client_fehler_zaehler_pflege() $job$);
  else
    raise notice 'pg_cron absent — job "client-fehler-zaehler-pflege" à activer au staging/prod.';
  end if;
end $$;

comment on table public.client_fehler_zaehler is
  'Client-Fehler-Zähler (30.11) : Ablehnungen je Berliner Tag, Ziel (rpc:/tab:/kv:-Präfix der Liste, sonstige) und SQLSTATE. Kein Inhalt, kein Konto, kein Name. Schreiben nur über client_fehler_zaehlen, Lesen config.write.';
comment on function public.client_fehler_zaehlen(jsonb) is
  'Client-Fehler-Zähler (30.11) : bis zu 50 Einträge {ziel, sqlstate, k}, nur bei read_from["diag:fehler_zaehler"] = "an".';
