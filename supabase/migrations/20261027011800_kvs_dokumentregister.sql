-- =============================================================================
-- PLAN KV, LOT 4 — LE REGISTRE DES DOCUMENTS : state:dokumentregister →
--                  dokumentregister, state:dokumentregister_zeiger →
--                  dokumentregister_zeiger (une ligne par fiche, par lien)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) :
--  · state:dokumentregister = un tableau de fiches à `wurzel` (typ, name,
--    kategorie, richtung, versionen[], aktuelleVersionId, herkunft{},
--    zustand{}, skelett, geloescht, erstelltAm, erstelltVon, geaendertAm,
--    modellVersion, verantwortlich), v3 ;
--  · state:dokumentregister_zeiger = un tableau de liens à `id`
--    (« <wurzel>><art>:<id>><rolle> ») : wurzel, ziel { art, id }, rolle,
--    version, zeitraum, sids, gesetztAm/Von, bestaetigt, herkunft, stand,
--    geschlossenAm/Von, grund, v1.
-- Les deux tables existent depuis le 01.10 (20261001010000), dessinées POUR
-- cette forme (une colonne par champ, wurzel / id en clé primaire), classe
-- betrieb, 0 ligne ; aucun écrivain de l'application, aucun déclencheur.
--
-- CE QUI CHANGE.
--  · chacune reçoit `daten` (l'entrée telle que le KV la porte) et
--    `kv_version` ; les colonnes se lisent champ pour champ.
--  · les contraintes de la table restent juges : une fiche hors des deux sens,
--    un traitement inconnu, un lien d'un rôle ou d'une nature hors liste, un
--    lien clos sans motif, un lien vers une wurzel absente du registre (clé
--    étrangère) sont notés dans kv_spiegel_fehler et n'arrêtent pas les autres.
--  · ORDRE DU BACKFILL : dokumentregister AVANT dokumentregister_zeiger (la
--    clé étrangère) ; une fiche retirée emporte ses liens (on delete cascade,
--    la règle de la table) — la parité des liens le montrera.
--  · le miroir n'efface QUE les lignes qu'il a posées (daten non NULL).
-- Éteint par défaut (app_config.kv_spiegel.dokumentregister|dokumentregister_zeiger).
-- Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene in ('dokumentregister', 'dokumentregister_zeiger');
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_dokumentregister_paritaet();
--   drop function if exists public.kvs_dokumentregister(text, text, bigint, text);
--   drop function if exists public.kvs_dokumentregister_zeiger_paritaet();
--   drop function if exists public.kvs_dokumentregister_zeiger(text, text, bigint, text);
--   alter table public.dokumentregister drop column if exists daten, drop column if exists kv_version;
--   alter table public.dokumentregister_zeiger drop column if exists daten, drop column if exists kv_version;
-- =============================================================================

alter table public.dokumentregister add column if not exists daten jsonb;
alter table public.dokumentregister add column if not exists kv_version bigint;
alter table public.dokumentregister_zeiger add column if not exists daten jsonb;
alter table public.dokumentregister_zeiger add column if not exists kv_version bigint;

create or replace function public.kvs_dokumentregister(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_spec   constant jsonb := '[{"teil": "", "pfad": [], "form": "liste", "id": "wurzel"}]';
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
      delete from public.dokumentregister
       where wurzel = r.eintrag_id and daten is not null and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      insert into public.dokumentregister as t
        (wurzel, modell_version, kategorie, typ, richtung, name, verantwortlich, versionen, aktuelle_version_id, herkunft, zustand, erstellt_am, erstellt_von, geaendert_am, skelett, geloescht, daten, kv_version)
      values
        (r.eintrag_id, coalesce(case when jsonb_typeof(e -> 'modellVersion') = 'number' then (e ->> 'modellVersion')::numeric::int end, 1),
         e ->> 'kategorie', e ->> 'typ', coalesce(e ->> 'richtung', 'eingang'), e ->> 'name', e ->> 'verantwortlich',
         coalesce(case when jsonb_typeof(e -> 'versionen') = 'array' then e -> 'versionen' end, '[]'::jsonb),
         e ->> 'aktuelleVersionId', coalesce(case when jsonb_typeof(e -> 'herkunft') = 'object' then e -> 'herkunft' end, '{}'::jsonb), coalesce(case when jsonb_typeof(e -> 'zustand') = 'object' then e -> 'zustand' end, '{}'::jsonb),
         public.kv_ts(e ->> 'erstelltAm'), e ->> 'erstelltVon', public.kv_ts(e ->> 'geaendertAm'),
         coalesce(case when jsonb_typeof(e -> 'skelett') = 'boolean' then (e ->> 'skelett')::boolean end, false), coalesce(case when jsonb_typeof(e -> 'geloescht') = 'boolean' then (e ->> 'geloescht')::boolean end, false), e, p_version)
      on conflict (wurzel) do update set
        modell_version = excluded.modell_version, kategorie = excluded.kategorie, typ = excluded.typ,
        richtung = excluded.richtung, name = excluded.name, verantwortlich = excluded.verantwortlich,
        versionen = excluded.versionen, aktuelle_version_id = excluded.aktuelle_version_id,
        herkunft = excluded.herkunft, zustand = excluded.zustand, erstellt_am = excluded.erstellt_am,
        erstellt_von = excluded.erstellt_von, geaendert_am = excluded.geaendert_am,
        skelett = excluded.skelett, geloescht = excluded.geloescht, updated_at = now(), daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('dokumentregister', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    delete from public.dokumentregister t
     where t.daten is not null and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n where n.eintrag_id = t.wurzel);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_dokumentregister(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_dokumentregister_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with s as (select '[{"teil": "", "pfad": [], "form": "liste", "id": "wurzel"}]'::jsonb as spec),
  q as (select a.value from public.app_state a where a.key = 'state:dokumentregister'),
  kv as (
    select e.eintrag_id, e.daten
      from q, s, public.kv4_teile(q.value, s.spec) e
     where public.kv4_lesbar(q.value, s.spec)
  ), t as (select wurzel as i, daten from public.dokumentregister where daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from q, s where not public.kv4_lesbar(q.value, s.spec)),
    'ohne_id', (select coalesce(sum(public.kv4_ohne_id(q.value, s.spec)), 0) from q, s),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'andere_quelle', (select count(*) from public.dokumentregister where daten is null),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.i = kv.eintrag_id)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.eintrag_id = t.i)),
    'abweichend', (select count(*) from kv join t on t.i = kv.eintrag_id where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'dokumentregister' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_dokumentregister_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('dokumentregister', 'state:dokumentregister', false, 'kvs_dokumentregister', 'kvs_dokumentregister_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

create or replace function public.kvs_dokumentregister_zeiger(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_spec   constant jsonb := '[{"teil": "", "pfad": [], "form": "liste"}]';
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
      delete from public.dokumentregister_zeiger
       where id = r.eintrag_id and daten is not null and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      insert into public.dokumentregister_zeiger as t
        (id, wurzel, ziel_art, ziel_id, rolle, version, zeitraum, sids, gesetzt_von, gesetzt_am, bestaetigt, herkunft, stand, geschlossen_am, geschlossen_von, grund, daten, kv_version)
      values
        (r.eintrag_id, e ->> 'wurzel', e #>> '{ziel,art}', e #>> '{ziel,id}', e ->> 'rolle', coalesce(e ->> 'version', 'aktuell'),
         case when jsonb_typeof(e -> 'zeitraum') = 'object' then e -> 'zeitraum' end,
         case when jsonb_typeof(e -> 'sids') = 'array' then array(select jsonb_array_elements_text(e -> 'sids')) end,
         e ->> 'gesetztVon', public.kv_ts(e ->> 'gesetztAm'), coalesce(case when jsonb_typeof(e -> 'bestaetigt') = 'boolean' then (e ->> 'bestaetigt')::boolean end, false),
         e ->> 'herkunft', e ->> 'stand', public.kv_ts(e ->> 'geschlossenAm'), e ->> 'geschlossenVon', e ->> 'grund', e, p_version)
      on conflict (id) do update set
        wurzel = excluded.wurzel, ziel_art = excluded.ziel_art, ziel_id = excluded.ziel_id, rolle = excluded.rolle,
        version = excluded.version, zeitraum = excluded.zeitraum, sids = excluded.sids,
        gesetzt_von = excluded.gesetzt_von, gesetzt_am = excluded.gesetzt_am, bestaetigt = excluded.bestaetigt,
        herkunft = excluded.herkunft, stand = excluded.stand, geschlossen_am = excluded.geschlossen_am,
        geschlossen_von = excluded.geschlossen_von, grund = excluded.grund, updated_at = now(), daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('dokumentregister_zeiger', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    delete from public.dokumentregister_zeiger t
     where t.daten is not null and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n where n.eintrag_id = t.id);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_dokumentregister_zeiger(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_dokumentregister_zeiger_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with s as (select '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb as spec),
  q as (select a.value from public.app_state a where a.key = 'state:dokumentregister_zeiger'),
  kv as (
    select e.eintrag_id, e.daten
      from q, s, public.kv4_teile(q.value, s.spec) e
     where public.kv4_lesbar(q.value, s.spec)
  ), t as (select id as i, daten from public.dokumentregister_zeiger where daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from q, s where not public.kv4_lesbar(q.value, s.spec)),
    'ohne_id', (select coalesce(sum(public.kv4_ohne_id(q.value, s.spec)), 0) from q, s),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'andere_quelle', (select count(*) from public.dokumentregister_zeiger where daten is null),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.i = kv.eintrag_id)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.eintrag_id = t.i)),
    'abweichend', (select count(*) from kv join t on t.i = kv.eintrag_id where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'dokumentregister_zeiger' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_dokumentregister_zeiger_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('dokumentregister_zeiger', 'state:dokumentregister_zeiger', false, 'kvs_dokumentregister_zeiger', 'kvs_dokumentregister_zeiger_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();
