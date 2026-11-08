-- =============================================================================
-- PLAN KV, LOT 4 — state:dokumentationen → dokumentationen (une ligne par pièce)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:dokumentationen =
-- { eintraege: [], zaehler: { 1 compteur } }, v38 — l'archive des pièces
-- (modules/dokumentation/archiv.js) : chaque entrée est UNE version d'une
-- pièce, `id` = « DOK-<année>-<Kürzel>-<nnnn>-v<version> ». Aucune pièce
-- archivée aujourd'hui en production ; le module en pose une à chaque
-- archivage (et le Monatsabschluss pour chaque Abteilung).
-- La table dokumentationen existe depuis le 12.09 (20260912220000 ; kv_id
-- unique = « DOK-2026-EL-0007-v2 », exactement l'id du KV) et porte 0 ligne ;
-- aucun écrivain de l'application ; déclencheur trg_99_audit seul (le
-- journal, aucune règle métier).
--
-- CE QUI CHANGE.
--  · dokumentationen reçoit `daten` (l'entrée telle que le KV la porte — la
--    gliederung comprise) et `kv_version` ; les colonnes suivent la reprise
--    du 12.09 (L.5), mêmes défauts pour les champs absents.
--  · le miroir n'efface QUE les lignes qu'il a posées (daten non NULL).
--
-- CE QUI N'EST PAS MIROITÉ, ET POURQUOI :
--  · `zaehler` (« <année>|<Kürzel> » et « akte|<année> » → n) : ce ne sont
--    pas des entités mais les compteurs des numéros sortis ; la base a SA
--    numérotation (dokumentation_nummernkreise, que seul
--    dokumentation_naechste_nummer incrémente). Y pousser le compteur du KV
--    ferait deux autorités pour le même numéro — décision de la bascule, pas
--    d'un miroir. Il reste dans la clé, la parité ne le compte pas ;
--  · dokumentation_gliederung (les lignes de chaque section) : la gliederung
--    reste dans `daten`.
-- Éteint par défaut (app_config.kv_spiegel.dokumentationen). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'dokumentationen';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_dokumentationen_paritaet();
--   drop function if exists public.kvs_dokumentationen(text, text, bigint, text);
--   alter table public.dokumentationen drop column if exists daten, drop column if exists kv_version;
--   (publication : alter publication supabase_realtime drop table public.dokumentationen;)
-- =============================================================================

alter table public.dokumentationen add column if not exists daten jsonb;
alter table public.dokumentationen add column if not exists kv_version bigint;

create or replace function public.kvs_dokumentationen(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_spec   constant jsonb := '[{"teil": "", "pfad": ["eintraege"], "form": "liste", "id": "id"}]';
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
      delete from public.dokumentationen
       where kv_id = r.eintrag_id and daten is not null and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      insert into public.dokumentationen as t
        (kv_id, nummer, version, schluessel_linie, abteilung_id, art, schluessel, fokus, variante,
         fingerprint, unterschied, titel, datei_name, datei_id, stand, erstellt_am,
         erstellt_von_name, erstellt_rolle, daten, kv_version)
      values
        (r.eintrag_id, e ->> 'nummer',
         coalesce(case when jsonb_typeof(e -> 'version') = 'number' then (e ->> 'version')::numeric::int end, 1),
         coalesce(nullif(e ->> 'schluesselLinie', ''), e ->> 'nummer'),
         coalesce(nullif(e ->> 'abteilungId', ''), '?'), coalesce(nullif(e ->> 'art', ''), '?'),
         coalesce(nullif(e ->> 'schluessel', ''), '?'), coalesce(e ->> 'fokus', ''), coalesce(e ->> 'variante', ''),
         coalesce(nullif(e ->> 'fingerprint', ''), md5(e::text)),
         coalesce(case when jsonb_typeof(e -> 'unterschied') = 'array'
                       then array(select u #>> '{}' from jsonb_array_elements(e -> 'unterschied') u) end, '{}'),
         nullif(e ->> 'titel', ''), nullif(e ->> 'dateiName', ''), nullif(e ->> 'dateiId', ''),
         case when e ->> 'stand' = 'endgueltig' then 'endgueltig' else 'vorlaeufig' end,
         coalesce(public.kv_ts(e ->> 'erstelltAm'), now()),
         nullif(e ->> 'von', ''), nullif(e ->> 'rolle', ''), e, p_version)
      on conflict (kv_id) do update set
        nummer = excluded.nummer, version = excluded.version, schluessel_linie = excluded.schluessel_linie,
        abteilung_id = excluded.abteilung_id, art = excluded.art, schluessel = excluded.schluessel,
        fokus = excluded.fokus, variante = excluded.variante, fingerprint = excluded.fingerprint,
        unterschied = excluded.unterschied, titel = excluded.titel, datei_name = excluded.datei_name,
        datei_id = excluded.datei_id, stand = excluded.stand, erstellt_am = excluded.erstellt_am,
        erstellt_von_name = excluded.erstellt_von_name, erstellt_rolle = excluded.erstellt_rolle,
        daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('dokumentationen', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    -- aligner toute la clé ; seules les lignes posées par le miroir (daten) partent
    delete from public.dokumentationen t
     where t.daten is not null and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n where n.eintrag_id = t.kv_id);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_dokumentationen(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_dokumentationen_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with s as (select '[{"teil": "", "pfad": ["eintraege"], "form": "liste", "id": "id"}]'::jsonb as spec),
  q as (select a.value from public.app_state a where a.key = 'state:dokumentationen'),
  kv as (
    select e.eintrag_id, e.daten
      from q, s, public.kv4_teile(q.value, s.spec) e
     where public.kv4_lesbar(q.value, s.spec)
  ), t as (select kv_id, daten from public.dokumentationen where daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from q, s where not public.kv4_lesbar(q.value, s.spec)),
    'ohne_id', (select coalesce(sum(public.kv4_ohne_id(q.value, s.spec)), 0) from q, s),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'andere_quelle', (select count(*) from public.dokumentationen where daten is null),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.kv_id = kv.eintrag_id)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.eintrag_id = t.kv_id)),
    'abweichend', (select count(*) from kv join t on t.kv_id = kv.eintrag_id where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'dokumentationen' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_dokumentationen_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('dokumentationen', 'state:dokumentationen', false, 'kvs_dokumentationen', 'kvs_dokumentationen_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'dokumentationen') then
    alter publication supabase_realtime add table public.dokumentationen;
  end if;
end $$;
