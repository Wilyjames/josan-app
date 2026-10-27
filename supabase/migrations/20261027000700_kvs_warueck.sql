-- =============================================================================
-- PLAN KV, STUFE C — state:warueck → whatsapp_rueckmeldungen (un retour = une ligne)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:warueck v166,
-- 34 Ko, 52 retours (ids uniques) ; st ∈ {offen, validiert} ; antwort =
-- bestaetigt ; umfang ∈ {woche, schicht} (tous les « schicht » ont leur
-- schichtKey) ; quelle ∈ {whatsapp, telefon} ; tous ont un `tag`.
-- whatsapp_rueckmeldungen : 0 ligne, classe `betrieb` (state:warueck est dans
-- KOMPLETT_LEEREN), déclencheurs trg_00_entscheid_schutz (la décision exige
-- rueckmeldung.entscheiden, sauf josan.intern), trg_04_created_by,
-- trg_90_updated_at, trg_99_audit — aucun déclencheur de cloche.
--
-- LA CORRESPONDANCE est celle de la reprise uebernahme_rueckmeldungen
-- (20260912140000 §16.5), avec deux écarts :
--  · l'entrée ENTIÈRE va dans une colonne `daten` ajoutée : l'enum
--    bestaetigung_quelle n'a que app/whatsapp, la reprise rendait « telefon »
--    en « whatsapp » ; la colonne garde la parole telle qu'elle a été saisie ;
--  · l'homme n'est résolu par son nom QUE s'il y a exactement une fiche
--    active à ce nom (la reprise prenait la première).
-- LA DÉCISION : le miroir copie une décision DÉJÀ prise et gardée côté client
-- (seriellesRepository) ; il pose josan.intern le temps de sa copie, puis
-- REND la valeur qu'il a trouvée — rien ne fuit dans la suite de la
-- transaction de l'écran.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'warueck';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_warueck_paritaet();
--   drop function if exists public.kvs_warueck(text, text, bigint, text);
--   alter table public.whatsapp_rueckmeldungen drop column if exists daten, drop column if exists kv_version;
-- =============================================================================

alter table public.whatsapp_rueckmeldungen
  add column if not exists daten      jsonb,
  add column if not exists kv_version bigint;

create or replace function public.kvs_warueck(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt    text := case when p_alt is not null and public.kv_lesbar(p_alt, 'liste') then p_alt end;
  v_intern text := current_setting('josan.intern', true);
  r        record;
  v_tag    text;
  v_nk     text;
  v_sk     text;
  v_schr   int := 0;
  v_weg    int := 0;
  v_ohne   int := 0;
  v_fehler int := 0;
begin
  perform set_config('josan.intern', 'on', true);
  for r in select * from public.kv_aenderungen(v_alt, p_neu, 'liste') loop
    if r.weg then
      delete from public.whatsapp_rueckmeldungen where kv_id = r.eintrag_id and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    v_tag := nullif(r.daten ->> 'tag', '');
    if v_tag is null then v_ohne := v_ohne + 1; continue; end if;
    begin
      v_nk := public.namens_schluessel(coalesce(r.daten ->> 'name', ''));
      v_sk := nullif(r.daten ->> 'schichtKey', '');
      insert into public.whatsapp_rueckmeldungen as w (
        kv_id, woche_id, woche_tag, namens_schluessel, name, mitarbeiter_id,
        umfang, schicht_key, schicht_id, antwort, grund, quelle,
        empfangen_am, erfasst_von, erfasst_am, status,
        entschieden_von, entschieden_am, entscheid_grund, angewendet, uebersprungen, daten, kv_version)
      values (
        r.eintrag_id,
        (select p.id from public.plan_wochen p where p.tag = v_tag),
        v_tag, v_nk, nullif(r.daten ->> 'name', ''),
        (select min(m.id::text)::uuid from public.mitarbeiter m
          where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null
         having count(*) = 1),
        (case when coalesce(r.daten ->> 'umfang', '') = 'schicht' then 'schicht' else 'woche' end)::public.rueckmeldung_umfang,
        v_sk,
        (select s.id from public.schichten s
          where v_sk is not null
            and s.source_key = 'plan:' || v_tag || ':' || split_part(v_sk, ':', 1) || ':' || split_part(v_sk, ':', 2)),
        (case when coalesce(r.daten ->> 'antwort', '') = 'abgelehnt' then 'abgelehnt' else 'bestaetigt' end)::public.zuweisung_status,
        nullif(btrim(coalesce(r.daten ->> 'grund', '')), ''),
        (case when coalesce(r.daten ->> 'quelle', '') = 'app' then 'app' else 'whatsapp' end)::public.bestaetigung_quelle,
        coalesce(nullif(r.daten ->> 'empfangen_am', '')::timestamptz,
                 nullif(r.daten ->> 'erfasst_am', '')::timestamptz, now()),
        nullif(r.daten ->> 'erfasst_von', ''),
        coalesce(nullif(r.daten ->> 'erfasst_am', '')::timestamptz, now()),
        (case when coalesce(r.daten ->> 'st', '') in ('validiert', 'verworfen') then r.daten ->> 'st' else 'offen' end)::public.rueckmeldung_status,
        nullif(r.daten ->> 'entschieden_von', ''),
        nullif(r.daten ->> 'entschieden_am', '')::timestamptz,
        nullif(btrim(coalesce(r.daten ->> 'entscheid_grund', '')), ''),
        case when jsonb_typeof(r.daten -> 'angewendet') = 'array' then r.daten -> 'angewendet' else '[]'::jsonb end,
        case when jsonb_typeof(r.daten -> 'uebersprungen') = 'array' then r.daten -> 'uebersprungen' else '[]'::jsonb end,
        r.daten, p_version)
      on conflict (kv_id) do update set
        woche_id = excluded.woche_id, woche_tag = excluded.woche_tag, namens_schluessel = excluded.namens_schluessel,
        name = excluded.name, mitarbeiter_id = excluded.mitarbeiter_id, umfang = excluded.umfang,
        schicht_key = excluded.schicht_key, schicht_id = excluded.schicht_id, antwort = excluded.antwort,
        grund = excluded.grund, quelle = excluded.quelle, empfangen_am = excluded.empfangen_am,
        erfasst_von = excluded.erfasst_von, erfasst_am = excluded.erfasst_am, status = excluded.status,
        entschieden_von = excluded.entschieden_von, entschieden_am = excluded.entschieden_am,
        entscheid_grund = excluded.entscheid_grund, angewendet = excluded.angewendet,
        uebersprungen = excluded.uebersprungen, daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(w.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and w.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('warueck', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate,
              'retour refusé (message non gardé : donnée personnelle)');
    end;
  end loop;
  if v_alt is null and p_neu is not null then
    delete from public.whatsapp_rueckmeldungen t
     where t.kv_id is not null and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv_eintraege(p_neu, 'liste') n where n.eintrag_id = t.kv_id);
    get diagnostics v_weg = row_count;
  end if;
  perform set_config('josan.intern', coalesce(v_intern, ''), true);
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'ohne_tag', v_ohne, 'fehler', v_fehler);
exception when others then
  perform set_config('josan.intern', coalesce(v_intern, ''), true);
  raise;
end;
$$;
revoke all on function public.kvs_warueck(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_warueck_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with kv as (
    select e.eintrag_id, e.daten
      from public.app_state a, public.kv_eintraege(a.value, 'liste') e
     where a.key = 'state:warueck' and public.kv_lesbar(a.value, 'liste') and coalesce(e.daten ->> 'tag', '') <> ''
  ), t as (select kv_id, daten from public.whatsapp_rueckmeldungen where kv_id is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:warueck' and not public.kv_lesbar(a.value, 'liste')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.kv_id = kv.eintrag_id)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.eintrag_id = t.kv_id)),
    'abweichend', (select count(*) from kv join t on t.kv_id = kv.eintrag_id where t.daten is distinct from kv.daten),
    'ohne_mitarbeiter', (select count(*) from public.whatsapp_rueckmeldungen where kv_id is not null and mitarbeiter_id is null),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'warueck' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_warueck_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('warueck', 'state:warueck', false, 'kvs_warueck', 'kvs_warueck_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

select public.kv_spiegel_ausloeser_bauen();
