-- =============================================================================
-- PLAN KV, STUFE C — state:material (inventar) → material_inventar
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:material v401,
-- 5,7 Ko ; inventar 23 articles (ids et noms uniques) ; audit, verbrauch,
-- bewegungen, rueckgaben, nichtErhalten, geloeschteStammdaten : vides ;
-- qrEinzelKategorien, vorschlagEntscheidungen : vides.
-- material_katalog (le catalogue serveur, autre écrivain) : 1 ligne, dont le
-- nom recoupe un article de l'inventaire. Le miroir NE TOUCHE PAS au
-- catalogue : il remplit sa propre table, liée par l'id du KV ; rapprocher
-- les deux est une décision, pas un miroir.
--
-- CE QUI EST MIROITÉ : inventar seul, une ligne par article, champs
-- interrogeables lus de l'entrée, `daten` = l'entrée entière. Les autres
-- listes sont vides aujourd'hui ; leurs tables (material_bewegungen,
-- material_rueckgaben…) ont des formes à elles — non construites, la parité
-- les compte (nicht_gespiegelt).
--
-- CLASSE `referenz` : l'inventaire reste à la sortie d'usine (garde wache2) ;
-- la table garde ce que la clé garde.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'material';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_material_paritaet();
--   drop function if exists public.kvs_material(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'material_inventar';
--   drop table if exists public.material_inventar;
-- =============================================================================

create table if not exists public.material_inventar (
  id          text primary key,
  name        text,
  kategorie   text,
  gruppe      text,
  einheit     text,
  standort    text,
  bestand     numeric,
  mindest     numeric,
  preis       numeric,
  stammdatum  boolean not null default false,
  daten       jsonb not null,
  kv_version  bigint,
  updated_at  timestamptz not null default now()
);
alter table public.material_inventar enable row level security;
revoke all on public.material_inventar from public, anon, authenticated;
grant select on public.material_inventar to authenticated;
drop policy if exists material_inventar_lesen on public.material_inventar;
create policy material_inventar_lesen on public.material_inventar for select to authenticated
  using ((select public.app_state_lesbar('state:material')));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('material_inventar', 'referenz',
  'Plan KV Stufe C (Audit W2, 27.10.2026) : l inventaire du module material, une ligne par article. La sortie d usine '
  'garde l inventaire : la table garde ce que la cle garde.',
  'state:material')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

create or replace function public.kvs_material(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt    jsonb := case when p_alt is null then null else p_alt::jsonb end;
  v_neu    jsonb := case when p_neu is null then null else p_neu::jsonb end;
  r        record;
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
begin
  if v_neu is not null and jsonb_typeof(v_neu) <> 'object' then
    raise exception 'kvs_material : objet attendu, % lu', jsonb_typeof(v_neu) using errcode = '22023';
  end if;
  if v_alt is not null and jsonb_typeof(v_alt) <> 'object' then v_alt := null; end if;
  for r in select * from public.kv_aenderungen(
             case when v_alt is null then null else public.als_array(v_alt -> 'inventar')::text end,
             public.als_array(v_neu -> 'inventar')::text, 'liste') loop
    if r.weg then
      delete from public.material_inventar where id = r.eintrag_id and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    begin
      insert into public.material_inventar as t
        (id, name, kategorie, gruppe, einheit, standort, bestand, mindest, preis, stammdatum, daten, kv_version, updated_at)
      values (r.eintrag_id, r.daten ->> 'name', r.daten ->> 'kategorie', r.daten ->> 'gruppe',
              r.daten ->> 'einheit', r.daten ->> 'standort',
              case when jsonb_typeof(r.daten -> 'bestand') = 'number' then (r.daten ->> 'bestand')::numeric end,
              case when jsonb_typeof(r.daten -> 'mindest') = 'number' then (r.daten ->> 'mindest')::numeric end,
              case when jsonb_typeof(r.daten -> 'preis') = 'number' then (r.daten ->> 'preis')::numeric end,
              coalesce(jsonb_typeof(r.daten -> 'stammdatum') = 'boolean' and (r.daten ->> 'stammdatum')::boolean, false),
              r.daten, p_version, now())
      on conflict (id) do update set
        name = excluded.name, kategorie = excluded.kategorie, gruppe = excluded.gruppe,
        einheit = excluded.einheit, standort = excluded.standort, bestand = excluded.bestand,
        mindest = excluded.mindest, preis = excluded.preis, stammdatum = excluded.stammdatum,
        daten = excluded.daten, kv_version = excluded.kv_version, updated_at = now()
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('material', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if v_alt is null and v_neu is not null then
    delete from public.material_inventar t
     where coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv_eintraege(public.als_array(v_neu -> 'inventar')::text, 'liste') n
                        where n.eintrag_id = t.id);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_material(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_material_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with v as (select a.value::jsonb v from public.app_state a
              where a.key = 'state:material' and public.kv_lesbar(a.value, 'objekt')),
  kv as (select e.eintrag_id, e.daten from v, public.kv_eintraege(public.als_array(v.v -> 'inventar')::text, 'liste') e),
  t as (select id, daten from public.material_inventar)
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:material' and not public.kv_lesbar(a.value, 'objekt')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.id = kv.eintrag_id)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.eintrag_id = t.id)),
    'abweichend', (select count(*) from kv join t on t.id = kv.eintrag_id where t.daten is distinct from kv.daten),
    'nicht_gespiegelt', (select jsonb_build_object(
        'verbrauch', jsonb_array_length(public.als_array(v.v -> 'verbrauch')),
        'bewegungen', jsonb_array_length(public.als_array(v.v -> 'bewegungen')),
        'rueckgaben', jsonb_array_length(public.als_array(v.v -> 'rueckgaben')),
        'nichtErhalten', jsonb_array_length(public.als_array(v.v -> 'nichtErhalten')),
        'audit', jsonb_array_length(public.als_array(v.v -> 'audit'))) from v),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'material' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_material_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('material', 'state:material', false, 'kvs_material', 'kvs_material_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

select public.kv_spiegel_ausloeser_bauen();
