-- =============================================================================
-- PLAN KV, STUFE C — state:unterkunft_entscheidungen → unterkunft_entscheidungen
--                                                    + unterkunft_kandidaten
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : la clé, v324, 66 Ko,
-- porte deux listes — entscheidungen 8 (ids uniques, 4 zurueckgenommen) et
-- kandidaten 113 (ids uniques, toutes `entfernt`). Aucune table ne les
-- portait (unterkunft_* = contrats, lits, occupations, paiements, règles).
-- Écrivain unique : unterkunftRepository (seriellesRepository, CAS).
--
-- LES TABLES : une ligne par entrée (`id` du KV). Champs interrogeables lus de
-- l'entrée (homme : la référence KV et, si elle se résout, l'uuid de la fiche ;
-- Baustelle ; von/bis en texte, tels que le KV les tient ; l'état), `daten` =
-- l'entrée entière. Le retrait d'une entrée est rare (l'écran marque
-- zurueckgenommen/entfernt) ; il est miroité comme pour les dossiers.
--
-- CLASSE `betrieb` : décision de la coordination (27.10.2026) — les décisions
-- d'hébergement sont de la saisie, la sortie d'usine les vide. La clé entre
-- dans KOMPLETT_LEEREN (modules/demo/global.js) dans la même livraison, les
-- tables la suivent (garde wache2) ; werksreset_tabellen les vide (classe).
-- Avant : la clé survivait au Werksreset (constat mesuré du 27.10).
--
-- ERREURS : l'entrée porte un nom ; le journal ne garde que l'empreinte et un
-- message fixe (jamais sqlerrm).
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'unterkunft_entscheidungen';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_unterkunft_entscheidungen_paritaet();
--   drop function if exists public.kvs_unterkunft_entscheidungen(text, text, bigint, text);
--   drop function if exists public.kvs_uk_liste(text, text, jsonb, jsonb, bigint, text, boolean);
--   delete from public.tabellen_klassen where tabelle in ('unterkunft_entscheidungen', 'unterkunft_kandidaten');
--   drop table if exists public.unterkunft_entscheidungen;
--   drop table if exists public.unterkunft_kandidaten;
-- =============================================================================

create table if not exists public.unterkunft_entscheidungen (
  id               text primary key,
  mitarbeiter_ref  text,
  mitarbeiter_id   uuid,
  baustelle        text,
  von              text,
  bis              text,
  wahl             text,
  zurueckgenommen  boolean not null default false,
  daten            jsonb not null,
  kv_version       bigint,
  updated_at       timestamptz not null default now()
);
create table if not exists public.unterkunft_kandidaten (
  id               text primary key,
  mitarbeiter_ref  text,
  mitarbeiter_id   uuid,
  baustelle        text,
  von              text,
  bis              text,
  entfernt         boolean not null default false,
  daten            jsonb not null,
  kv_version       bigint,
  updated_at       timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['unterkunft_entscheidungen', 'unterkunft_kandidaten'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('drop policy if exists %I on public.%I', t || '_lesen', t);
    execute format('create policy %I on public.%I for select to authenticated using ((select public.app_state_lesbar(%L)))',
                   t || '_lesen', t, 'state:unterkunft_entscheidungen');
  end loop;
end $$;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values
  ('unterkunft_entscheidungen', 'betrieb',
   'Plan KV Stufe C (Audit W2, 27.10.2026) : les decisions d hebergement, une ligne par decision. Saisie : '
   'la sortie d usine vide state:unterkunft_entscheidungen (KOMPLETT_LEEREN), la table suit.',
   'state:unterkunft_entscheidungen'),
  ('unterkunft_kandidaten', 'betrieb',
   'Plan KV Stufe C (Audit W2, 27.10.2026) : les candidats a l hebergement, une ligne par candidat. Saisie : '
   'la sortie d usine vide state:unterkunft_entscheidungen (KOMPLETT_LEEREN), la table suit.',
   'state:unterkunft_entscheidungen')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- Une liste de la clé → sa table. p_alt/p_neu : les deux listes (jsonb, tableau
-- ou rien) ; p_voll : l'ancienne valeur manquait (INSERT, backfill) → ce que la
-- nouvelle ne porte plus quitte la table.
create or replace function public.kvs_uk_liste(p_tabelle text, p_feld text, p_alt jsonb, p_neu jsonb,
                                               p_version bigint, p_key text, p_voll boolean)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r        record;
  v_ma     uuid;
  v_ref    text;
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
begin
  if p_tabelle not in ('unterkunft_entscheidungen', 'unterkunft_kandidaten') then
    raise exception 'kvs_uk_liste : table %', p_tabelle using errcode = '22023';
  end if;
  for r in select * from public.kv_aenderungen(
             case when p_voll then null else public.als_array(p_alt)::text end,
             public.als_array(p_neu)::text, 'liste') loop
    if r.weg then
      execute format('delete from public.%I where id = $1 and coalesce(kv_version, 0) <= coalesce($2, 0)', p_tabelle)
        using r.eintrag_id, p_version;
      v_weg := v_weg + 1;
      continue;
    end if;
    begin
      v_ref := case when jsonb_typeof(r.daten -> 'mitarbeiterId') in ('string', 'number') then r.daten ->> 'mitarbeiterId' end;
      v_ma := case when v_ref is null then null else public.ma_von_source(v_ref) end;
      if p_tabelle = 'unterkunft_entscheidungen' then
        insert into public.unterkunft_entscheidungen as t
          (id, mitarbeiter_ref, mitarbeiter_id, baustelle, von, bis, wahl, zurueckgenommen, daten, kv_version, updated_at)
        values (r.eintrag_id, v_ref, v_ma, r.daten ->> 'baustelle', r.daten ->> 'von', r.daten ->> 'bis',
                r.daten ->> 'wahl', coalesce(jsonb_typeof(r.daten -> 'zurueckgenommen') = 'boolean'
                                             and (r.daten ->> 'zurueckgenommen')::boolean, false),
                r.daten, p_version, now())
        on conflict (id) do update set
          mitarbeiter_ref = excluded.mitarbeiter_ref, mitarbeiter_id = excluded.mitarbeiter_id,
          baustelle = excluded.baustelle, von = excluded.von, bis = excluded.bis, wahl = excluded.wahl,
          zurueckgenommen = excluded.zurueckgenommen, daten = excluded.daten,
          kv_version = excluded.kv_version, updated_at = now()
        where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
          and t.daten is distinct from excluded.daten;
      else
        insert into public.unterkunft_kandidaten as t
          (id, mitarbeiter_ref, mitarbeiter_id, baustelle, von, bis, entfernt, daten, kv_version, updated_at)
        values (r.eintrag_id, v_ref, v_ma, r.daten ->> 'baustelle', r.daten ->> 'von', r.daten ->> 'bis',
                coalesce(jsonb_typeof(r.daten -> 'entfernt') = 'boolean' and (r.daten ->> 'entfernt')::boolean, false),
                r.daten, p_version, now())
        on conflict (id) do update set
          mitarbeiter_ref = excluded.mitarbeiter_ref, mitarbeiter_id = excluded.mitarbeiter_id,
          baustelle = excluded.baustelle, von = excluded.von, bis = excluded.bis, entfernt = excluded.entfernt,
          daten = excluded.daten, kv_version = excluded.kv_version, updated_at = now()
        where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
          and t.daten is distinct from excluded.daten;
      end if;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('unterkunft_entscheidungen', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate,
              p_feld || ' refusé (message non gardé : donnée personnelle)');
    end;
  end loop;
  if p_voll then
    execute format('delete from public.%I t where coalesce(t.kv_version, 0) <= coalesce($1, 0)
                      and not exists (select 1 from public.kv_eintraege($2, ''liste'') n where n.eintrag_id = t.id)', p_tabelle)
      using p_version, public.als_array(p_neu)::text;
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_uk_liste(text, text, jsonb, jsonb, bigint, text, boolean) from public, anon, authenticated;

create or replace function public.kvs_unterkunft_entscheidungen(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt jsonb := case when p_alt is null then null else p_alt::jsonb end;
  v_neu jsonb := case when p_neu is null then null else p_neu::jsonb end;
begin
  if v_neu is not null and jsonb_typeof(v_neu) <> 'object' then
    raise exception 'kvs_unterkunft_entscheidungen : objet attendu, % lu', jsonb_typeof(v_neu) using errcode = '22023';
  end if;
  if v_alt is not null and jsonb_typeof(v_alt) <> 'object' then v_alt := null; end if;
  return jsonb_build_object(
    'entscheidungen', public.kvs_uk_liste('unterkunft_entscheidungen', 'entscheidung',
                        v_alt -> 'entscheidungen', v_neu -> 'entscheidungen', p_version, p_key, v_alt is null),
    'kandidaten', public.kvs_uk_liste('unterkunft_kandidaten', 'kandidat',
                        v_alt -> 'kandidaten', v_neu -> 'kandidaten', p_version, p_key, v_alt is null));
end;
$$;
revoke all on function public.kvs_unterkunft_entscheidungen(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_unterkunft_entscheidungen_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with v as (select a.value::jsonb v from public.app_state a
              where a.key = 'state:unterkunft_entscheidungen' and public.kv_lesbar(a.value, 'objekt')),
  ke as (select e.eintrag_id, e.daten from v, public.kv_eintraege(public.als_array(v.v -> 'entscheidungen')::text, 'liste') e),
  kk as (select e.eintrag_id, e.daten from v, public.kv_eintraege(public.als_array(v.v -> 'kandidaten')::text, 'liste') e),
  te as (select id, daten from public.unterkunft_entscheidungen),
  tk as (select id, daten from public.unterkunft_kandidaten)
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:unterkunft_entscheidungen' and not public.kv_lesbar(a.value, 'objekt')),
    'kv', (select count(*) from ke) + (select count(*) from kk),
    'tabelle', (select count(*) from te) + (select count(*) from tk),
    'fehlt', (select count(*) from ke where not exists (select 1 from te where te.id = ke.eintrag_id))
           + (select count(*) from kk where not exists (select 1 from tk where tk.id = kk.eintrag_id)),
    'ueberzaehlig', (select count(*) from te where not exists (select 1 from ke where ke.eintrag_id = te.id))
                  + (select count(*) from tk where not exists (select 1 from kk where kk.eintrag_id = tk.id)),
    'abweichend', (select count(*) from ke join te on te.id = ke.eintrag_id where te.daten is distinct from ke.daten)
                + (select count(*) from kk join tk on tk.id = kk.eintrag_id where tk.daten is distinct from kk.daten),
    'entscheidungen', (select count(*) from ke),
    'kandidaten', (select count(*) from kk),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'unterkunft_entscheidungen' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_unterkunft_entscheidungen_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('unterkunft_entscheidungen', 'state:unterkunft_entscheidungen', false,
        'kvs_unterkunft_entscheidungen', 'kvs_unterkunft_entscheidungen_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

select public.kv_spiegel_ausloeser_bauen();
