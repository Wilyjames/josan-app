-- =============================================================================
-- T18 · SAUVEGARDES AUTOMATIQUES ET HORS DE LA BASE (A.t18, 12.11.2026)
-- =============================================================================
-- Avant : sicherung_tabellen_schreiben (20260912290000) n'était appelée qu'à la
-- main (src/lib/backup.js, tabellenFotografieren) ; aucun cron ; aucune copie
-- hors de la base.
--
-- ① art 'taeglich' + colonne sicherungen.archiviert_am (on ARCHIVE, on ne
--   supprime jamais : la rétention MARQUE, elle n'efface rien).
-- ② sicherung_taeglich(p_tag) : une photo par jour, idempotente
--   (source_key 'taeglich|AAAA-MM-JJ'), la boucle de sicherung_tabellen_schreiben
--   SANS sa garde de rôle (le cron n'a pas de jeton, voir ②), puis la rétention.
-- ③ sicherung_aufbewahrung_markieren(p_tag) : garde les 30 derniers jours et la
--   PREMIÈRE photo de chacun des 12 derniers mois (mois courant compris) ;
--   les autres photos 'taeglich' reçoivent archiviert_am. Les photos manuelles
--   et les filets (admin_reset, werksreset, …) ne sont jamais touchés.
--   Règle miroir en JS : scripts/sicherung/aufbewahrung.mjs (même banc).
-- ④ La copie HORS de Supabase : sicherung_export_buendel() rend toutes les
--   tables de public (sauf les deux tables de photos) avec, par table, le
--   compte et une empreinte md5 indépendante de l'ordre des lignes et des
--   colonnes. AUCUNE fonction de remplacement ici : une fonction qui vide une
--   table n'a pas sa place en prod. Le SQL de restauration (généré par
--   scripts/sicherung/wiederherstellen.mjs) crée la sienne dans pg_temp, DANS sa
--   transaction, sur la base CIBLE seulement. Chiffrement : scripts/sicherung/*,
--   procédure : docs/sicherung/WIEDERHERSTELLUNG.md.
-- ⑤ cron 'sicherung-taeglich' à 01:17 UTC = 02:17 Berlin en hiver, 03:17 en été
--   (décision M2 13:07Z : UTC fixe, toujours la nuit, sans correction à la main).
-- ⑥ SORTIE DES COPIES ARCHIVÉES (décision du propriétaire, 13:07Z) : une photo
--   'taeglich' archivée par ③ est VIDÉE seulement APRÈS la preuve que la copie
--   du même jour est sur R2 :
--   · sicherung_r2_bestaetigen(p_tag, p_pruefsumme) : le workflow l'appelle
--     APRÈS avoir relu l'objet sur R2 et comparé son SHA-256 au fichier envoyé ;
--     pose r2_pruefsumme et r2_geprueft_am sur la photo du jour (une fois).
--   · sicherung_archiv_leeren(p_sicherung_id, p_r2_pruefsumme) : n'agit que sur
--     une photo 'taeglich', archivée, prouvée sur R2, avec la MÊME somme ; vide
--     par UPDATE (zeilen = '[]', anzahl = 0) — AUCUN DELETE : les lignes de
--     sicherung_tabellen et de sicherungen restent comme trace, geleert_am posé.
--     Les photos manuelles et les filets ne sont jamais touchés.
--   Les deux : service_role seul.
--
-- Aucun secret ici : le cron ne porte que l'appel.
-- ROLLBACK : select cron.unschedule('sicherung-taeglich');  (les fonctions et les
--   colonnes peuvent rester : elles ne changent aucun écran ; sans le workflow,
--   rien n'appelle sicherung_archiv_leeren)
-- =============================================================================

alter type public.sicherung_art add value if not exists 'taeglich';

alter table public.sicherungen add column if not exists archiviert_am timestamptz;
comment on column public.sicherungen.archiviert_am is
  'T18 : posé par la rétention (30 quotidiennes, 12 mensuelles). Archivé = hors rétention ; vidé seulement après preuve R2 (⑥), jamais supprimé.';
alter table public.sicherungen add column if not exists r2_pruefsumme text;
alter table public.sicherungen add column if not exists r2_geprueft_am timestamptz;
alter table public.sicherungen add column if not exists geleert_am timestamptz;
comment on column public.sicherungen.r2_pruefsumme is
  'T18 ⑥ : SHA-256 (hex) de la copie du jour relue sur R2 par le workflow, posée par sicherung_r2_bestaetigen.';
comment on column public.sicherungen.geleert_am is
  'T18 ⑥ : photo archivée vidée (zeilen = [], anzahl = 0) après preuve R2. La ligne reste.';

-- ③ la rétention ----------------------------------------------------------------
create or replace function public.sicherung_aufbewahrung_markieren(
  p_tag date default (now() at time zone 'Europe/Berlin')::date)
returns int
language plpgsql security definer set search_path = public, pg_temp
as $$
declare n int;
begin
  with auto as (
    select id, split_part(source_key, '|', 2)::date as tag
      from public.sicherungen
     where art::text = 'taeglich' and archiviert_am is null and source_key like 'taeglich|%'
  ), behalten as (
    select id from auto where tag > p_tag - 30 and tag <= p_tag
    union
    select id from (
      select distinct on (date_trunc('month', tag)) id, tag from auto
       where tag >= (date_trunc('month', p_tag) - interval '11 months')::date and tag <= p_tag
       order by date_trunc('month', tag), tag
    ) m
  )
  update public.sicherungen s set archiviert_am = now()
    from auto
   where s.id = auto.id and auto.tag <= p_tag
     and not exists (select 1 from behalten b where b.id = auto.id);
  get diagnostics n = row_count;
  return n;
end $$;

-- ② la photo du jour -------------------------------------------------------------
-- POURQUOI PAS sicherung_tabellen_schreiben DIRECTEMENT : depuis 20260912320000
-- (k4b) elle exige authorize('config.write'), donc un rôle d'utilisateur. Le
-- cron tourne sans jeton (auth.uid() nul) : il serait refusé CHAQUE nuit, en
-- silence (mesuré au banc : « Diese Rolle darf keine Tabellen-Sicherung
-- schreiben »). La garde du chemin navigateur reste telle quelle ; la même
-- boucle vit ici sans garde, fermée à anon/authenticated (service_role et cron).
create or replace function public.sicherung_tabellen_schreiben_intern(p_sicherung_id uuid)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
declare r record; n_tab int := 0; n_zeilen bigint := 0; v jsonb;
begin
  if p_sicherung_id is null then
    raise exception 'Sicherungs-Id ist Pflicht' using errcode = '23514';
  end if;
  for r in
    select k.tabelle from public.tabellen_klassen k
     where k.klasse in ('betrieb', 'gemischt')
       and exists (select 1 from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
                    where ns.nspname = 'public' and c.relname = k.tabelle
                      and c.relkind in ('r','p') and not c.relispartition)
     order by k.tabelle
  loop
    execute format('select jsonb_agg(to_jsonb(t)) from public.%I t', r.tabelle) into v;
    if v is null or jsonb_array_length(v) = 0 then continue; end if;
    insert into public.sicherung_tabellen (sicherung_id, tabelle, zeilen, anzahl)
    values (p_sicherung_id, r.tabelle, v, jsonb_array_length(v))
    on conflict (sicherung_id, tabelle) do update
      set zeilen = excluded.zeilen, anzahl = excluded.anzahl;
    n_tab := n_tab + 1;
    n_zeilen := n_zeilen + jsonb_array_length(v);
  end loop;
  return jsonb_build_object('tabellen', n_tab, 'zeilen', n_zeilen, 'sicherung_id', p_sicherung_id);
end $$;

create or replace function public.sicherung_taeglich(
  p_tag date default (now() at time zone 'Europe/Berlin')::date)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
declare v_id uuid; v jsonb;
begin
  insert into public.sicherungen (art, welt, wer, quelle, grund, inhalt, source_key)
  values ('taeglich', 'real', 'cron', 'cron', 'T18 taegliche Sicherung', '{}'::jsonb, 'taeglich|' || p_tag::text)
  on conflict (source_key) do nothing
  returning id into v_id;
  if v_id is null then
    return jsonb_build_object('tag', p_tag, 'uebersprungen', 'schon_vorhanden',
                              'archiviert', public.sicherung_aufbewahrung_markieren(p_tag));
  end if;
  v := public.sicherung_tabellen_schreiben_intern(v_id);
  return v || jsonb_build_object('tag', p_tag, 'archiviert', public.sicherung_aufbewahrung_markieren(p_tag));
end $$;

-- ④ la copie hors de la base ----------------------------------------------------
create or replace function public.sicherung_tabelle_fingerabdruck(p_tabelle text)
returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp
as $$
declare v jsonb;
begin
  execute format(
    'select jsonb_build_object(''anzahl'', count(*), ''md5'', md5(coalesce(string_agg(x, chr(10) order by x), '''')))
       from (select to_jsonb(t)::text x from public.%I t) q', p_tabelle) into v;
  return v;
end $$;

create or replace function public.sicherung_export_tabellen()
returns setof text
language sql stable security definer set search_path = public, pg_temp
as $$
  select c.relname::text
    from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
   where ns.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition
     and c.relname not in ('sicherungen', 'sicherung_tabellen')
   order by 1
$$;

create or replace function public.sicherung_export_buendel()
returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp
as $$
declare t text; z jsonb; f jsonb; res jsonb := '{}'::jsonb; v_schema text;
begin
  select max(version) into v_schema from supabase_migrations.schema_migrations;
  for t in select * from public.sicherung_export_tabellen() loop
    execute format('select coalesce(jsonb_agg(to_jsonb(x)), ''[]''::jsonb) from public.%I x', t) into z;
    f := public.sicherung_tabelle_fingerabdruck(t);
    res := res || jsonb_build_object(t, f || jsonb_build_object('zeilen', z));
  end loop;
  return jsonb_build_object('format', 'josan-sicherung', 'version', 1,
                            'erstellt_am', now(), 'schema', v_schema, 'tabellen', res);
end $$;

revoke all on function public.sicherung_aufbewahrung_markieren(date) from public, anon, authenticated;
revoke all on function public.sicherung_taeglich(date) from public, anon, authenticated;
revoke all on function public.sicherung_tabellen_schreiben_intern(uuid) from public, anon, authenticated;
revoke all on function public.sicherung_tabelle_fingerabdruck(text) from public, anon, authenticated;
revoke all on function public.sicherung_export_tabellen() from public, anon, authenticated;
revoke all on function public.sicherung_export_buendel() from public, anon, authenticated;
grant execute on function public.sicherung_aufbewahrung_markieren(date) to service_role;
grant execute on function public.sicherung_taeglich(date) to service_role;
grant execute on function public.sicherung_tabellen_schreiben_intern(uuid) to service_role;
grant execute on function public.sicherung_tabelle_fingerabdruck(text) to service_role;
grant execute on function public.sicherung_export_tabellen() to service_role;
grant execute on function public.sicherung_export_buendel() to service_role;

-- ⑥ la preuve R2, puis la sortie -----------------------------------------------
create or replace function public.sicherung_r2_bestaetigen(p_tag date, p_pruefsumme text)
returns int
language plpgsql security definer set search_path = public, pg_temp
as $$
declare n int;
begin
  if p_tag is null or p_pruefsumme is null or p_pruefsumme !~ '^[0-9a-f]{64}$' then
    raise exception 'R2-Prüfsumme ungültig (SHA-256, 64 Hex-Zeichen)' using errcode = '22023';
  end if;
  update public.sicherungen
     set r2_pruefsumme = p_pruefsumme, r2_geprueft_am = now()
   where art::text = 'taeglich' and source_key = 'taeglich|' || p_tag::text
     and r2_geprueft_am is null;
  get diagnostics n = row_count;
  return n;
end $$;

create or replace function public.sicherung_archiv_leeren(p_sicherung_id uuid, p_r2_pruefsumme text)
returns int
language plpgsql security definer set search_path = public, pg_temp
as $$
declare s public.sicherungen%rowtype; n int;
begin
  select * into s from public.sicherungen where id = p_sicherung_id for update;
  if not found then
    raise exception 'Sicherung unbekannt' using errcode = '22023';
  end if;
  if s.art::text <> 'taeglich' or s.source_key not like 'taeglich|%' then
    raise exception 'Nur tägliche Sicherungen werden geleert' using errcode = '42501';
  end if;
  if s.archiviert_am is null then
    raise exception 'Sicherung nicht archiviert — bleibt' using errcode = '22023';
  end if;
  if s.r2_geprueft_am is null or s.r2_pruefsumme is null
     or p_r2_pruefsumme is null or s.r2_pruefsumme <> p_r2_pruefsumme then
    raise exception 'Keine Bestätigung von R2 für diese Sicherung — bleibt' using errcode = '22023';
  end if;
  if s.geleert_am is not null then
    return 0;
  end if;
  update public.sicherung_tabellen set zeilen = '[]'::jsonb, anzahl = 0
   where sicherung_id = p_sicherung_id;
  get diagnostics n = row_count;
  update public.sicherungen set geleert_am = now() where id = p_sicherung_id;
  return n;
end $$;

revoke all on function public.sicherung_r2_bestaetigen(date, text) from public, anon, authenticated;
revoke all on function public.sicherung_archiv_leeren(uuid, text) from public, anon, authenticated;
grant execute on function public.sicherung_r2_bestaetigen(date, text) to service_role;
grant execute on function public.sicherung_archiv_leeren(uuid, text) to service_role;

-- ⑤ la pendule : cron.schedule remplace un job du même nom (rejouable).
-- 01:17 UTC = 02:17 Berlin (hiver) / 03:17 (été).
select cron.schedule('sicherung-taeglich', '17 1 * * *', 'select public.sicherung_taeglich()');
