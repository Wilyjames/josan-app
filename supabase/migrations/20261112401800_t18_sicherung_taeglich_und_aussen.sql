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
--   colonnes ; sicherung_tabelle_einspielen() remplace une table par les lignes
--   d'un paquet. Chiffrement et restauration : scripts/sicherung/*,
--   procédure : docs/sicherung/WIEDERHERSTELLUNG.md.
-- ⑤ cron 'sicherung-taeglich' à 01:07 UTC (loin de 02:41, 03:17, 03:23).
--
-- Aucun secret ici : le cron ne porte que l'appel.
-- ROLLBACK : select cron.unschedule('sicherung-taeglich');  (les fonctions et la
--   colonne peuvent rester : elles ne changent aucun écran)
-- =============================================================================

alter type public.sicherung_art add value if not exists 'taeglich';

alter table public.sicherungen add column if not exists archiviert_am timestamptz;
comment on column public.sicherungen.archiviert_am is
  'T18 : posé par la rétention (30 quotidiennes, 12 mensuelles). Archivé = hors rétention, JAMAIS supprimé.';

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

-- Remplace UNE table par les lignes d'un paquet. Colonnes générées exclues,
-- identités forcées, séquences recalées. Appelée par le SQL que génère
-- scripts/sicherung/wiederherstellen.mjs, dans UNE transaction, avec
-- session_replication_role = replica (ni gardes ni FK pendant le remplacement ;
-- les empreintes sont vérifiées à la fin, sinon tout est annulé).
create or replace function public.sicherung_tabelle_einspielen(p_tabelle text, p_zeilen jsonb)
returns int
language plpgsql security definer set search_path = public, pg_temp
as $$
declare spalten text; n int; s record;
begin
  if not exists (select 1 from public.sicherung_export_tabellen() t where t = p_tabelle) then
    raise exception 'T18: Tabelle % fehlt im Ziel oder ist ausgeschlossen', p_tabelle using errcode = '42P01';
  end if;
  select string_agg(format('%I', a.attname), ', ' order by a.attnum) into spalten
    from pg_attribute a
   where a.attrelid = format('public.%I', p_tabelle)::regclass
     and a.attnum > 0 and not a.attisdropped and a.attgenerated = '';
  execute format('delete from public.%I', p_tabelle);
  execute format('insert into public.%1$I (%2$s) overriding system value select %2$s from jsonb_populate_recordset(null::public.%1$I, $1)',
                 p_tabelle, spalten) using p_zeilen;
  get diagnostics n = row_count;
  for s in select a.attname, pg_get_serial_sequence(format('public.%I', p_tabelle), a.attname) seq
             from pg_attribute a
            where a.attrelid = format('public.%I', p_tabelle)::regclass and a.attnum > 0 and not a.attisdropped
              and pg_get_serial_sequence(format('public.%I', p_tabelle), a.attname) is not null loop
    execute format('select setval(%L, coalesce((select max(%I) from public.%I), 0) + 1, false)', s.seq, s.attname, p_tabelle);
  end loop;
  return n;
end $$;

revoke all on function public.sicherung_aufbewahrung_markieren(date) from public, anon, authenticated;
revoke all on function public.sicherung_taeglich(date) from public, anon, authenticated;
revoke all on function public.sicherung_tabellen_schreiben_intern(uuid) from public, anon, authenticated;
revoke all on function public.sicherung_tabelle_fingerabdruck(text) from public, anon, authenticated;
revoke all on function public.sicherung_export_tabellen() from public, anon, authenticated;
revoke all on function public.sicherung_export_buendel() from public, anon, authenticated;
revoke all on function public.sicherung_tabelle_einspielen(text, jsonb) from public, anon, authenticated;
grant execute on function public.sicherung_aufbewahrung_markieren(date) to service_role;
grant execute on function public.sicherung_taeglich(date) to service_role;
grant execute on function public.sicherung_tabellen_schreiben_intern(uuid) to service_role;
grant execute on function public.sicherung_tabelle_fingerabdruck(text) to service_role;
grant execute on function public.sicherung_export_tabellen() to service_role;
grant execute on function public.sicherung_export_buendel() to service_role;
grant execute on function public.sicherung_tabelle_einspielen(text, jsonb) to service_role;

-- ⑤ la pendule : cron.schedule remplace un job du même nom (rejouable).
select cron.schedule('sicherung-taeglich', '7 1 * * *', 'select public.sicherung_taeglich()');
