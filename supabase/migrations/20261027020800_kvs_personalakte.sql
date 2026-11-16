-- =============================================================================
-- PLAN KV, LOT 5 — state:personalakte → personalakte_kv_dokumente (une ligne par
--                  pièce de la Personalakte) + medizinisch_zugriffe (une ligne
--                  par accès médical)
-- =============================================================================
-- MESURÉ EN PRODUCTION le 27.10 (lecture seule, comptes seulement ; voir le
-- « Concept de correspondance » plus haut dans KV-PLAN.md) : state:personalakte
-- = 45 Ko, { dokumente : 461 entrées { dateiId, fname, notiz, pruefungNotiz }
-- indexées par l'id de la pièce, medizinischZugriffe : [] } ; 454 de ces ids
-- sont dans state:verwaltung.maDokumente. Écrivain : verwaltung/repository.js
-- (PERSONALAKTE_KEY). Aucune écriture depuis le 22.10.
--
-- LES DEUX PARTIES, UN SEUL DOMAINE (le déclencheur rend UN domaine par clé) :
--  · dokumente → personalakte_kv_dokumente (neuve), une ligne par pièce
--    (eintrag_id = l'id de la pièce), l'entrée dans `daten`.
--    POURQUOI PAS personalakte_dokumente : sa clé primaire est
--    ma_dokumente.id (clé étrangère), et ma_dokumente reste vide tant que la
--    décision sur trg_60_planbar (une pièce expirée rend l'homme non planifiable
--    et sonne « kritisch ») n'est pas prise (KV-PLAN, étape 10). Sans pièce,
--    pas de ligne : le miroir n'aurait rien où écrire. La table neuve garde les
--    461, la bascule les reportera sur personalakte_dokumente par l'id.
--  · medizinischZugriffe → medizinisch_zugriffe (existante, 0 ligne, aucun
--    déclencheur, aucun écrivain de l'application ; source_key unique) : une
--    ligne par accès, « state:personalakte|<id> » ; dokument_ref = l'id de la
--    pièce, mitarbeiter_id = ma_von_source ; ma_dokument_id reste vide (même
--    raison) ; un journal DSGVO ne s'efface pas dans le KV, le miroir ne
--    retire que ce que le KV retire.
-- Lecture de personalakte_kv_dokumente : la règle de state:personalakte
-- (app_state_lesbar → personal.select). Classe referenz : la Personalakte suit
-- la personne et survit à la sortie d'usine (comme personalakte_dokumente).
-- Éteint par défaut (app_config.kv_spiegel.personalakte). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'personalakte';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_personalakte_paritaet();
--   drop function if exists public.kvs_personalakte(text, text, bigint, text);
--   drop function if exists public.kvs_personalakte_zugriffe_paritaet();
--   drop function if exists public.kvs_personalakte_zugriffe(text, text, bigint, text);
--   alter table public.medizinisch_zugriffe drop column if exists daten, drop column if exists kv_version;
--   delete from public.tabellen_klassen where tabelle = 'personalakte_kv_dokumente';
--   drop table if exists public.personalakte_kv_dokumente;
-- =============================================================================

create table if not exists public.personalakte_kv_dokumente (
  quelle      text not null,
  teil        text not null default '',
  eintrag_id  text not null,
  datei_id    text generated always as (daten ->> 'dateiId') stored,
  daten       jsonb not null,
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.personalakte_kv_dokumente enable row level security;
revoke all on public.personalakte_kv_dokumente from public, anon, authenticated;
grant select on public.personalakte_kv_dokumente to authenticated;
drop policy if exists personalakte_kv_dokumente_lesen on public.personalakte_kv_dokumente;
create policy personalakte_kv_dokumente_lesen on public.personalakte_kv_dokumente for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('personalakte_kv_dokumente', 'referenz',
  'Plan KV lot 5 (27.10.2026) : les pieces de la Personalakte du KV (state:personalakte.dokumente), une ligne par piece. La Personalakte suit la personne : elle survit a la sortie d usine, comme personalakte_dokumente.',
  'state:personalakte')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

alter table public.medizinisch_zugriffe add column if not exists daten jsonb;
alter table public.medizinisch_zugriffe add column if not exists kv_version bigint;

-- La partie « accès médicaux » (une fonction d'aide, pas un domaine).
create or replace function public.kvs_personalakte_zugriffe(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_spec   constant jsonb := '[{"teil": "", "pfad": ["medizinischZugriffe"], "form": "liste"}]';
  r        record;
  e        jsonb;
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
begin
  for r in
    with a as materialized (select * from public.kv4_teile(p_alt, c_spec)),
         n as materialized (select * from public.kv4_teile(p_neu, c_spec))
    select n.eintrag_id, n.daten, false as weg
      from n left join a on a.eintrag_id = n.eintrag_id
     where a.daten is distinct from n.daten
    union all
    select a.eintrag_id, null::jsonb, true
      from a where not exists (select 1 from n where n.eintrag_id = a.eintrag_id)
  loop
    if r.weg then
      delete from public.medizinisch_zugriffe
       where source_key = 'state:personalakte|' || r.eintrag_id and daten is not null
         and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      insert into public.medizinisch_zugriffe as t
        (dokument_ref, mitarbeiter_id, geoeffnet_am, akteur_name, source_key, daten, kv_version)
      values
        (nullif(e ->> 'dokumentId', ''), public.ma_von_source(e ->> 'mitarbeiterId'),
         coalesce(public.kv_ts(e ->> 'ts'), now()), nullif(e ->> 'akteur', ''), 'state:personalakte|' || r.eintrag_id, e, p_version)
      on conflict (source_key) do update set
        dokument_ref = excluded.dokument_ref, mitarbeiter_id = excluded.mitarbeiter_id, geoeffnet_am = excluded.geoeffnet_am, akteur_name = excluded.akteur_name, source_key = excluded.source_key, daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('personalakte', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    delete from public.medizinisch_zugriffe t
     where left(t.source_key, 19) = 'state:personalakte|' and t.daten is not null
       and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n where 'state:personalakte|' || n.eintrag_id = t.source_key);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_personalakte_zugriffe(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_personalakte_zugriffe_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with s as (select '[{"teil": "", "pfad": ["medizinischZugriffe"], "form": "liste"}]'::jsonb as spec),
  q as (select a.value from public.app_state a where a.key = 'state:personalakte'),
  kv as (
    select 'state:personalakte|' || e.eintrag_id as sk, e.daten
      from q, s, public.kv4_teile(q.value, s.spec) e
     where public.kv4_lesbar(q.value, s.spec)
  ), t as (select source_key as sk, daten from public.medizinisch_zugriffe
            where left(source_key, 19) = 'state:personalakte|' and daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from q, s where not public.kv4_lesbar(q.value, s.spec)),
    'ohne_id', (select coalesce(sum(public.kv4_ohne_id(q.value, s.spec)), 0) from q, s),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'andere_quelle', (select count(*) from public.medizinisch_zugriffe x
                       where x.daten is null or left(coalesce(x.source_key, ''), 19) <> 'state:personalakte|'),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.sk = kv.sk)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.sk = t.sk)),
    'abweichend', (select count(*) from kv join t on t.sk = kv.sk where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'personalakte' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_personalakte_zugriffe_paritaet() from public, anon, authenticated;


-- Le domaine : les deux parties, une erreur de l'une n'arrête pas l'autre.
create or replace function public.kvs_personalakte(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  a jsonb;
  b jsonb;
begin
  a := public.kv4_spiegeln('personalakte', 'personalakte_kv_dokumente',
         '[{"teil": "dokumente", "pfad": ["dokumente"], "form": "objekt"}]'::jsonb, p_alt, p_neu, p_version, p_key);
  b := public.kvs_personalakte_zugriffe(p_alt, p_neu, p_version, p_key);
  return jsonb_build_object('dokumente', a, 'medizinischZugriffe', b);
end;
$$;
revoke all on function public.kvs_personalakte(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_personalakte_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with a as (select public.kv4_paritaet('personalakte', 'personalakte_kv_dokumente',
                      '[{"teil": "dokumente", "pfad": ["dokumente"], "form": "objekt"}]'::jsonb, 'state:personalakte', false) p),
       b as (select public.kvs_personalakte_zugriffe_paritaet() p)
  select jsonb_build_object(
    'unlesbar', greatest((a.p ->> 'unlesbar')::int, (b.p ->> 'unlesbar')::int),
    'kv', (a.p ->> 'kv')::int + (b.p ->> 'kv')::int,
    'fehlt', (a.p ->> 'fehlt')::int + (b.p ->> 'fehlt')::int,
    'ueberzaehlig', (a.p ->> 'ueberzaehlig')::int + (b.p ->> 'ueberzaehlig')::int,
    'abweichend', (a.p ->> 'abweichend')::int + (b.p ->> 'abweichend')::int,
    'fehler_24h', (a.p ->> 'fehler_24h')::int,
    'dokumente', a.p, 'medizinischZugriffe', b.p)
  from a, b
$$;
revoke all on function public.kvs_personalakte_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('personalakte', 'state:personalakte', false, 'kvs_personalakte', 'kvs_personalakte_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();
