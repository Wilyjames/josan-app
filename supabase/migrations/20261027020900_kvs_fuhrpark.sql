-- =============================================================================
-- PLAN KV, LOT 5 — state:fuhrpark → fahrzeuge (une ligne par véhicule) +
--                  fuhrpark_kv_eintraege (une ligne par Zuordnung, assurance,
--                  permis, protocole, événement, coût, pièce, demande)
-- =============================================================================
-- MESURÉ EN PRODUCTION le 27.10 (lecture seule, comptes seulement ; « Concept
-- de correspondance » de KV-PLAN.md) : state:fuhrpark = 32 Ko, fahrzeuge 48,
-- versicherungen 34, fuehrerscheine 12, zuordnungen 3, protokolle 1,
-- einstellungen 2 ; table fahrzeuge : 42 lignes, toutes avec leur véhicule au
-- KV, 6 véhicules du KV sans ligne, 1 Kennzeichen différent.
--
-- QUI ÉCRIT fahrzeuge AUJOURD'HUI (lu dans le code, 27.10) : UN seul écrivain
-- de l'application, fuhrpark/repository.js `speichern` → `tSpeichern`, et
-- SEULEMENT dans un navigateur où le drapeau local de recette
-- `v2:write_to = "tables"` est posé (lib/storage.js dualSchreiben) ;
-- fuhrparkBackend() rend toujours « kv ». Il pose source_key = l'id du KV,
-- kennzeichen, typ, verbrauch, tuev_bis, status, notiz — jamais
-- aktueller_mitarbeiter_id. Les 42 lignes viennent de ces sessions de recette
-- (copie best-effort, sans retrait : d'où les 6 manquants et le Kennzeichen).
-- Lecteur : kraftstoff/repository.js (tablesFahrzeuge), seulement si
-- read_from.kraftstoff = tables (kv en Production).
--
-- LE MIROIR SUR fahrzeuge suit la MÊME identité (source_key = id du KV) et les
-- mêmes champs (plus name, adac, adac_nummer, adac_bis, et `daten`) : les 42
-- lignes sont reprises à son compte, les 6 manquantes posées, le Kennzeichen
-- aligné sur le KV. Il ne pose JAMAIS aktueller_mitarbeiter_id : trg_50_zuordnung
-- (fahrzeug_zuordnung_sync) ne joue que si cette colonne change — il ne joue
-- donc pas. Le second écrivain (le drapeau de recette) recopie les mêmes
-- valeurs depuis la même entrée, juste après : pas de collision, mais à couper
-- quand le miroir s'allume (une seule main par ligne).
-- Un Kennzeichen en double, un typ/status hors enum : notés dans kv_spiegel_fehler.
--
-- LE RESTE de la clé → fuhrpark_kv_eintraege (neuve), une ligne par entrée,
-- teil = la collection. POURQUOI PAS fahrzeug_zuordnungen / fuehrerscheine /
-- fahrzeug_versicherungen / fahrzeug_protokolle : fahrzeug_zuordnungen est
-- tenue par trg_50_zuordnung et attend l'uuid du Mitarbeiter (mapping v1 ↔
-- uuid pas câblé) ; fuehrerscheine a déjà un écrivain (stammdatenTabellen.js,
-- par mitarbeiter_id) ; les autres demandent l'uuid du véhicule (fahrzeug_id),
-- donc l'ordre véhicule → enfants : c'est la bascule qui les reprend, depuis
-- cette table (KV-PLAN, chemin de réunion).
-- La forme d'avant (un tableau nu de véhicules) n'est pas lue : notée illisible.
-- Éteint par défaut (app_config.kv_spiegel.fuhrpark). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'fuhrpark';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_fuhrpark_paritaet();
--   drop function if exists public.kvs_fuhrpark(text, text, bigint, text);
--   drop function if exists public.kvs_fuhrpark_fahrzeuge_paritaet();
--   drop function if exists public.kvs_fuhrpark_fahrzeuge(text, text, bigint, text);
--   alter table public.fahrzeuge drop column if exists daten, drop column if exists kv_version;
--   delete from public.tabellen_klassen where tabelle = 'fuhrpark_kv_eintraege';
--   drop table if exists public.fuhrpark_kv_eintraege;
-- =============================================================================

alter table public.fahrzeuge add column if not exists daten jsonb;
alter table public.fahrzeuge add column if not exists kv_version bigint;

create table if not exists public.fuhrpark_kv_eintraege (
  quelle      text not null,
  teil        text not null default '',
  eintrag_id  text not null,
  fahrzeug_id text generated always as (coalesce(daten ->> 'fahrzeugId', daten ->> 'fahrzeug')) stored,
  daten       jsonb not null,
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
create index if not exists fuhrpark_kv_eintraege_fahrzeug_idx on public.fuhrpark_kv_eintraege (fahrzeug_id);
alter table public.fuhrpark_kv_eintraege enable row level security;
revoke all on public.fuhrpark_kv_eintraege from public, anon, authenticated;
grant select on public.fuhrpark_kv_eintraege to authenticated;
drop policy if exists fuhrpark_kv_eintraege_lesen on public.fuhrpark_kv_eintraege;
create policy fuhrpark_kv_eintraege_lesen on public.fuhrpark_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('fuhrpark_kv_eintraege', 'betrieb',
  'Plan KV lot 5 (27.10.2026) : le Fuhrpark du KV hors vehicules (Zuordnungen, assurances, permis, protocoles, evenements, couts, pieces, demandes), une ligne par entree. Magasin MIXTE de la sortie d usine : la table suit la cle par le miroir.',
  'state:fuhrpark')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- La partie « véhicules » (une fonction d'aide, pas un domaine).
create or replace function public.kvs_fuhrpark_fahrzeuge(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_spec   constant jsonb := '[{"teil": "", "pfad": ["fahrzeuge"], "form": "liste"}]';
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
      delete from public.fahrzeuge
       where source_key = r.eintrag_id and daten is not null and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      insert into public.fahrzeuge as t
        (source_key, kennzeichen, typ, verbrauch_l_100km, tuev_bis, status, notiz, name, adac, adac_nummer, adac_bis, daten, kv_version)
      values
        (r.eintrag_id, e ->> 'kennzeichen', coalesce(nullif(e ->> 'typ', ''), 'auto')::public.fahrzeug_typ,
         case when jsonb_typeof(e -> 'verbrauch') = 'number' then (e ->> 'verbrauch')::numeric end,
         case when (e ->> 'tuevBis') ~ '^\d{4}-\d{2}-\d{2}' then left(e ->> 'tuevBis', 10)::date end,
         coalesce(nullif(e ->> 'status', ''), 'verfuegbar')::public.fahrzeug_status, e ->> 'notiz', e ->> 'name',
         coalesce(case when jsonb_typeof(e -> 'adac') = 'boolean' then (e ->> 'adac')::boolean end, false),
         nullif(e ->> 'adacNummer', ''),
         case when (e ->> 'adacBis') ~ '^\d{4}-\d{2}-\d{2}' then left(e ->> 'adacBis', 10)::date end, e, p_version)
      on conflict (source_key) do update set
        kennzeichen = excluded.kennzeichen, typ = excluded.typ, verbrauch_l_100km = excluded.verbrauch_l_100km,
        tuev_bis = excluded.tuev_bis, status = excluded.status, notiz = excluded.notiz, name = excluded.name,
        adac = excluded.adac, adac_nummer = excluded.adac_nummer, adac_bis = excluded.adac_bis, updated_at = now(), daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('fuhrpark', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    delete from public.fahrzeuge t
     where t.daten is not null and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n where n.eintrag_id = t.source_key);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_fuhrpark_fahrzeuge(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_fuhrpark_fahrzeuge_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with s as (select '[{"teil": "", "pfad": ["fahrzeuge"], "form": "liste"}]'::jsonb as spec),
  q as (select a.value from public.app_state a where a.key = 'state:fuhrpark'),
  kv as (
    select e.eintrag_id, e.daten
      from q, s, public.kv4_teile(q.value, s.spec) e
     where public.kv4_lesbar(q.value, s.spec)
  ), t as (select source_key as i, daten from public.fahrzeuge where daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from q, s where not public.kv4_lesbar(q.value, s.spec)),
    'ohne_id', (select coalesce(sum(public.kv4_ohne_id(q.value, s.spec)), 0) from q, s),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'andere_quelle', (select count(*) from public.fahrzeuge where daten is null),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.i = kv.eintrag_id)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.eintrag_id = t.i)),
    'abweichend', (select count(*) from kv join t on t.i = kv.eintrag_id where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'fuhrpark' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_fuhrpark_fahrzeuge_paritaet() from public, anon, authenticated;


create or replace function public.kvs_fuhrpark(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  a jsonb;
  b jsonb;
begin
  a := public.kvs_fuhrpark_fahrzeuge(p_alt, p_neu, p_version, p_key);
  b := public.kv4_spiegeln('fuhrpark', 'fuhrpark_kv_eintraege', '[{"teil": "zuordnungen", "pfad": ["zuordnungen"], "form": "liste"}, {"teil": "einstellungen", "pfad": ["einstellungen"], "form": "wert"}, {"teil": "ereignisse", "pfad": ["ereignisse"], "form": "liste"}, {"teil": "kfzKosten", "pfad": ["kfzKosten"], "form": "liste"}, {"teil": "versicherungen", "pfad": ["versicherungen"], "form": "liste"}, {"teil": "fuehrerscheine", "pfad": ["fuehrerscheine"], "form": "objekt"}, {"teil": "protokolle", "pfad": ["protokolle"], "form": "liste"}, {"teil": "dokumente", "pfad": ["dokumente"], "form": "liste"}, {"teil": "fahrzeugAnfragen", "pfad": ["fahrzeugAnfragen"], "form": "liste"}]'::jsonb, p_alt, p_neu, p_version, p_key);
  return jsonb_build_object('fahrzeuge', a, 'rest', b);
end;
$$;
revoke all on function public.kvs_fuhrpark(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_fuhrpark_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with a as (select public.kvs_fuhrpark_fahrzeuge_paritaet() p),
       b as (select public.kv4_paritaet('fuhrpark', 'fuhrpark_kv_eintraege', '[{"teil": "zuordnungen", "pfad": ["zuordnungen"], "form": "liste"}, {"teil": "einstellungen", "pfad": ["einstellungen"], "form": "wert"}, {"teil": "ereignisse", "pfad": ["ereignisse"], "form": "liste"}, {"teil": "kfzKosten", "pfad": ["kfzKosten"], "form": "liste"}, {"teil": "versicherungen", "pfad": ["versicherungen"], "form": "liste"}, {"teil": "fuehrerscheine", "pfad": ["fuehrerscheine"], "form": "objekt"}, {"teil": "protokolle", "pfad": ["protokolle"], "form": "liste"}, {"teil": "dokumente", "pfad": ["dokumente"], "form": "liste"}, {"teil": "fahrzeugAnfragen", "pfad": ["fahrzeugAnfragen"], "form": "liste"}]'::jsonb, 'state:fuhrpark', false) p)
  select jsonb_build_object(
    'unlesbar', greatest((a.p ->> 'unlesbar')::int, (b.p ->> 'unlesbar')::int),
    'kv', (a.p ->> 'kv')::int + (b.p ->> 'kv')::int,
    'fehlt', (a.p ->> 'fehlt')::int + (b.p ->> 'fehlt')::int,
    'ueberzaehlig', (a.p ->> 'ueberzaehlig')::int + (b.p ->> 'ueberzaehlig')::int,
    'abweichend', (a.p ->> 'abweichend')::int + (b.p ->> 'abweichend')::int,
    'andere_quelle', (a.p ->> 'andere_quelle')::int,
    'fehler_24h', (b.p ->> 'fehler_24h')::int,
    'fahrzeuge', a.p, 'rest', b.p)
  from a, b
$$;
revoke all on function public.kvs_fuhrpark_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('fuhrpark', 'state:fuhrpark', false, 'kvs_fuhrpark', 'kvs_fuhrpark_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();
