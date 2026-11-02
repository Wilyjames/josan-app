-- =============================================================================
-- K4-BACKFILL-SICHER (29.10.2026, Koordinator #43 6509565934 Punkt 1,
-- Entscheid des Inhabers 6509611437) — LA SEMAINE DU BACKFILL NE SUPPRIME
-- PLUS RIEN SANS LE DEMANDER, ET JAMAIS SANS PHOTO.
-- =============================================================================
-- Staging, 29.10 : `backfill` (v12) phase 1 sous read_from.planung = tables a
-- supprimé 1624 Schichten (cascade : 1966 schicht_zeilen) et en a réécrit 343
-- avec l'état plus ancien du KV. La cause est ici, dans
-- backfill_woche_ersetzen (20261030400000) : toute Schicht `plan:<tag>:…`
-- absente du KV de la semaine était supprimée, sans paramètre ni photo.
--
-- Ce que fait cette migration :
--  1) `backfill_sicherungen` : une ligne = UNE ligne d'une table, telle qu'elle
--     était juste AVANT que le backfill l'écrase ou la supprime (to_jsonb).
--     Pourquoi pas `sicherungen` / `sicherung_tabellen` (j1, k3) : une ligne de
--     `sicherungen` est une photo de TOUTE la maison, et
--     `wiederherstellung_tabellen(id)` VIDE toutes les tables « betrieb » avant
--     d'y remettre la photo. Une photo partielle (une semaine) rangée là serait
--     à un clic de remplacer la base entière par une semaine. La photo du
--     backfill a donc sa table, classée « system », lisible par service_role
--     seulement, et se rend à la main (jsonb_populate_record), ligne par ligne.
--  2) `backfill_sicherung_ablegen` : photographie des lignes données d'une
--     table ET de tout ce qui les référence (clefs étrangères lues dans
--     pg_constraint au moment de l'appel : cascade, set null, no action), en
--     descendant les cascades. Ainsi schicht_zeilen, zuweisungen,
--     schicht_bestaetigungen, leistungsnachweise, ln_schichten et les tables
--     « set null » sont couvertes sans liste écrite à la main qui vieillirait.
--  3) `backfill_woche_ersetzen` remplacée (signature élargie, l'ancienne
--     tombe) : `p_loeschen boolean default false`, `p_lauf uuid default null`.
--     - Avant tout upsert : photo des Schichten de la semaine qui vont être
--       réécrites (et de leur sous-arbre, dont les Zuweisungen remplacées).
--     - Les Schichten de la semaine absentes du KV, et l'ancien format
--       `<tag>_…`, ne sont supprimées QUE si p_loeschen = true, après photo ;
--       sinon elles sont COMPTÉES (`fehlend`, `altformat`) et laissées.
--     - Un appel à deux arguments (l'Edge Function v12 déjà déployée) tombe sur
--       p_loeschen = false : la migration seule arrête les suppressions.
--
-- Droits : inchangés. Les deux fonctions et la table : ni public, ni anon, ni
-- authenticated ; execute pour service_role seul (comme 20261030400000).
--
-- ROLLBACK :
--   drop function if exists public.backfill_woche_ersetzen(text, jsonb, boolean, uuid);
--   rejouer le bloc `create or replace function public.backfill_woche_ersetzen`
--   et ses grant/revoke de 20261030400000 ;
--   drop function if exists public.backfill_sicherung_ablegen(uuid, text, text, text, uuid[], integer);
--   la table backfill_sicherungen se GARDE (elle porte des photos).
-- =============================================================================

create table if not exists public.backfill_sicherungen (
  id           uuid primary key default gen_random_uuid(),
  lauf_id      uuid not null,                 -- un appel de backfill_woche_ersetzen
  tag          text not null,                 -- la semaine (plan:<tag>)
  grund        text not null check (grund in ('ueberschreiben', 'loeschen')),
  tabelle      text not null,
  zeile        jsonb not null,                -- to_jsonb(ligne) AVANT l'écriture
  erstellt_am  timestamptz not null default now()
);
create unique index if not exists backfill_sicherungen_einmal
  on public.backfill_sicherungen (lauf_id, tabelle, md5(zeile::text));
create index if not exists backfill_sicherungen_tag_idx
  on public.backfill_sicherungen (tag, erstellt_am desc);
comment on table public.backfill_sicherungen is
  'K4-BACKFILL-SICHER : photo ligne à ligne de ce que backfill_woche_ersetzen réécrit ou supprime. Jamais via wiederherstellung_tabellen.';

alter table public.backfill_sicherungen enable row level security;
-- Aucune policy : ces lignes ne se lisent pas depuis un client.
revoke all on public.backfill_sicherungen from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('backfill_sicherungen', 'system',
   'K4-BACKFILL-SICHER (29.10.2026) : Photo der Zeilen, die der Backfill ueberschreibt oder loescht. '
   'Ein Rueckweg, keine Saisie : sie ueberlebt den Werksreset wie sicherungen.',
   null)
on conflict (tabelle) do nothing;

-- ---------------------------------------------------------------------------
-- La photo d'un ensemble de lignes et de tout ce qui les référence.
-- ---------------------------------------------------------------------------
create or replace function public.backfill_sicherung_ablegen(
  p_lauf uuid,
  p_tag text,
  p_grund text,
  p_tabelle text,
  p_ids uuid[],
  p_tiefe integer default 0
) returns integer
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  r record;
  n integer := 0;
  m integer;
  v_kinder uuid[];
begin
  if p_ids is null or cardinality(p_ids) = 0 then return 0; end if;
  if p_tiefe > 8 then
    raise exception 'backfill_sicherung_ablegen: profondeur > 8 sous %', p_tabelle using errcode = '54001';
  end if;
  if p_tiefe = 0 then
    execute format('insert into public.backfill_sicherungen (lauf_id, tag, grund, tabelle, zeile)
                    select $1, $2, $3, %L, to_jsonb(t) from public.%I t where t.id = any($4)
                    on conflict do nothing', p_tabelle, p_tabelle)
      using p_lauf, p_tag, p_grund, p_ids;
    get diagnostics m = row_count; n := n + m;
  end if;

  for r in
    select k.relname as kind, a.attname as spalte, c.confdeltype as regel,
           exists (select 1 from pg_attribute x
                    where x.attrelid = c.conrelid and x.attname = 'id' and not x.attisdropped
                      and x.atttypid = 'uuid'::regtype) as hat_id
      from pg_constraint c
      join pg_class k on k.oid = c.conrelid
      join pg_namespace ns on ns.oid = k.relnamespace
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
      join pg_attribute ziel on ziel.attrelid = c.confrelid and ziel.attnum = c.confkey[1]
     where c.contype = 'f'
       and c.confrelid = format('public.%I', p_tabelle)::regclass
       and cardinality(c.conkey) = 1
       and ziel.attname = 'id'
       and ns.nspname = 'public'
       and k.relkind in ('r', 'p') and not k.relispartition
       and k.relname <> 'backfill_sicherungen'
     order by k.relname, a.attname
  loop
    execute format('insert into public.backfill_sicherungen (lauf_id, tag, grund, tabelle, zeile)
                    select $1, $2, $3, %L, to_jsonb(t) from public.%I t where t.%I = any($4)
                    on conflict do nothing', r.kind, r.kind, r.spalte)
      using p_lauf, p_tag, p_grund, p_ids;
    get diagnostics m = row_count; n := n + m;
    -- Ce que la suppression emporte à son tour : on descend les cascades.
    if r.regel = 'c' and r.hat_id and r.kind <> p_tabelle then
      execute format('select coalesce(array_agg(t.id), ''{}'') from public.%I t where t.%I = any($1)', r.kind, r.spalte)
        into v_kinder using p_ids;
      n := n + public.backfill_sicherung_ablegen(p_lauf, p_tag, p_grund, r.kind, v_kinder, p_tiefe + 1);
    end if;
  end loop;
  return n;
end;
$$;

revoke all on function public.backfill_sicherung_ablegen(uuid, text, text, text, uuid[], integer) from public, anon, authenticated;
grant execute on function public.backfill_sicherung_ablegen(uuid, text, text, text, uuid[], integer) to service_role;

-- ---------------------------------------------------------------------------
-- La semaine : photo, upsert, et la suppression seulement sur demande.
-- ---------------------------------------------------------------------------
drop function if exists public.backfill_woche_ersetzen(text, jsonb);

create or replace function public.backfill_woche_ersetzen(
  p_tag text,
  p_schichten jsonb,
  p_loeschen boolean default false,
  p_lauf uuid default null
) returns jsonb
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_praefix text;
  v_lauf uuid := coalesce(p_lauf, gen_random_uuid());
  v_s jsonb;
  v_key text;
  v_keys text[] := '{}';
  v_id uuid;
  v_version integer;
  v_z jsonb;
  v_alt uuid[];
  v_weg uuid[];
  v_altformat uuid[];
  v_schichten integer := 0;
  v_zuweisungen integer := 0;
  v_entfernt integer := 0;
  v_gesichert integer := 0;
  v_fk boolean := false;
begin
  if coalesce(btrim(p_tag), '') = '' then
    raise exception 'backfill_woche_ersetzen: p_tag vide' using errcode = '22023';
  end if;
  if p_schichten is null or jsonb_typeof(p_schichten) <> 'array' then
    raise exception 'backfill_woche_ersetzen: p_schichten doit être un tableau' using errcode = '22023';
  end if;
  v_praefix := 'plan:' || p_tag || ':';

  -- Les clés d'abord : une clé hors de la semaine refuse AVANT toute photo.
  for v_s in select * from jsonb_array_elements(p_schichten) loop
    v_key := v_s->>'source_key';
    if v_key is null or left(v_key, length(v_praefix)) <> v_praefix then
      raise exception 'backfill_woche_ersetzen: clé % hors de la semaine %', coalesce(v_key, '∅'), p_tag using errcode = '22023';
    end if;
    v_keys := v_keys || v_key;
  end loop;

  -- Ce qui sera réécrit, ce qui manque au KV, l'ancien format : verrouillés.
  select coalesce(array_agg(s.id), '{}') into v_alt
    from (select id from public.schichten where source_key = any (v_keys) for update) s;
  select coalesce(array_agg(s.id), '{}') into v_weg
    from (select id from public.schichten
           where left(source_key, length(v_praefix)) = v_praefix
             and source_key <> all (v_keys) for update) s;
  select coalesce(array_agg(s.id), '{}') into v_altformat
    from (select id from public.schichten
           where left(source_key, length(p_tag) + 1) = p_tag || '_' for update) s;

  -- La photo AVANT la première écriture.
  v_gesichert := public.backfill_sicherung_ablegen(v_lauf, p_tag, 'ueberschreiben', 'schichten', v_alt);
  if p_loeschen then
    v_gesichert := v_gesichert
      + public.backfill_sicherung_ablegen(v_lauf, p_tag, 'loeschen', 'schichten', v_weg || v_altformat);
  end if;

  for v_s in select * from jsonb_array_elements(p_schichten) loop
    v_key := v_s->>'source_key';
    v_z := coalesce(v_s->'zuweisungen', '[]'::jsonb);

    insert into public.schichten (source_key, baustelle_id, datum, von, bis, typ, status, kritisch, notiz)
    values (v_key, (v_s->>'baustelle_id')::uuid, (v_s->>'datum')::date,
            (v_s->>'von')::time, (v_s->>'bis')::time, v_s->>'typ',
            (v_s->>'status')::public.schicht_status,
            coalesce((v_s->>'kritisch')::boolean, false), v_s->>'notiz')
    on conflict (source_key) do update set
      baustelle_id = excluded.baustelle_id, datum = excluded.datum, von = excluded.von, bis = excluded.bis,
      typ = excluded.typ, status = excluded.status, kritisch = excluded.kritisch, notiz = excluded.notiz
    returning id, version into v_id, v_version;

    perform public.backfill_zuweisungen_ersetzen(v_id, v_z, v_version);
    v_schichten := v_schichten + 1;
    v_zuweisungen := v_zuweisungen + jsonb_array_length(v_z);
  end loop;

  if p_loeschen and cardinality(v_weg || v_altformat) > 0 then
    begin
      delete from public.schichten where id = any (v_weg || v_altformat);
      get diagnostics v_entfernt = row_count;
    exception when foreign_key_violation then
      v_fk := true;
    end;
  end if;

  return jsonb_build_object('tag', p_tag, 'lauf', v_lauf, 'loeschen', p_loeschen,
                            'schichten', v_schichten, 'zuweisungen', v_zuweisungen,
                            'ueberschrieben', cardinality(v_alt),
                            'fehlend', cardinality(v_weg), 'altformat', cardinality(v_altformat),
                            'entfernt', v_entfernt, 'gesichert', v_gesichert, 'bereinigung_fk', v_fk);
end;
$$;

revoke all on function public.backfill_woche_ersetzen(text, jsonb, boolean, uuid) from public, anon, authenticated;
grant execute on function public.backfill_woche_ersetzen(text, jsonb, boolean, uuid) to service_role;

comment on function public.backfill_woche_ersetzen(text, jsonb, boolean, uuid) is
  'K4-BACKFILL-SICHER : une semaine du plan écrite par le backfill en une transaction (service_role). Photo avant écriture ; suppression seulement si p_loeschen.';
