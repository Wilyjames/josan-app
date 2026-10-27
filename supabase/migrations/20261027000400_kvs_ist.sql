-- =============================================================================
-- PLAN KV, STUFE C — state:ist → ist_zeiten (une ligne par poste d'un jour)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:ist v277, 14 Ko,
-- 131 entrées, toutes à la clé `<semaine>_<bloc>_<jour>_<poste>` ; champs
-- von, bis, st, plan, ts ; `st` absent ou « ok » ; von/bis tous au format HH:MM ;
-- plan toujours un nombre. ist_zeiten : 0 ligne, classe `betrieb` (la sortie
-- d'usine vide state:ist, KOMPLETT_LEEREN : la table suit). Déclencheurs :
-- trg_90_updated_at, trg_99_audit. schichten : 399 lignes (le lien schicht_id
-- se résout par source_key, comme la reprise).
--
-- LA CORRESPONDANCE est celle de la reprise (reprise_durchfuehrung_aus_kv,
-- 20261008100000 §3) : von/bis, st → status (vide = offen), motiv, plan →
-- plan_minuten, ts → gemeldet_am, le reste dans kv_rest. Une entrée retirée
-- du KV (spiegelEintragWennGleich) quitte la table.
--
-- CE QUI PEUT ÊTRE REFUSÉ, et reste au journal des erreurs (le KV fait foi) :
-- une heure hors HH:MM (contrainte ist_zeiten_hhmm), un refus sans motif
-- (ist_zeiten_ablehnung_motiv). Mesuré aujourd'hui : 0 cas.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'ist';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_ist_paritaet();
--   drop function if exists public.kvs_ist(text, text, bigint, text);
--   alter table public.ist_zeiten drop column if exists kv_version;
-- =============================================================================

alter table public.ist_zeiten add column if not exists kv_version bigint;

create or replace function public.kvs_ist(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt    text := case when p_alt is not null and public.kv_lesbar(p_alt, 'objekt') then p_alt end;
  r        record;
  m        text[];
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
  v_ohne   int := 0;
begin
  if p_neu is not null and not public.kv_lesbar(p_neu, 'objekt') then
    raise exception 'kvs_ist : objet attendu' using errcode = '22023';
  end if;
  for r in select * from public.kv_aenderungen(v_alt, p_neu, 'objekt') loop
    m := regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$');
    if m is null then v_ohne := v_ohne + 1; continue; end if;
    if r.weg then
      delete from public.ist_zeiten
       where woche_tag = m[1] and block_idx = m[2]::int and tag_idx = m[3]::int and pos_idx = m[4]::int
         and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    if jsonb_typeof(r.daten) <> 'object' then v_ohne := v_ohne + 1; continue; end if;
    begin
      insert into public.ist_zeiten as i
        (woche_tag, block_idx, tag_idx, pos_idx, von, bis, status, motiv,
         plan_minuten, gemeldet_am, schicht_id, kv_rest, kv_version)
      select m[1], m[2]::int, m[3]::int, m[4]::int,
             nullif(r.daten ->> 'von', ''), nullif(r.daten ->> 'bis', ''),
             coalesce(nullif(r.daten ->> 'st', ''), 'offen')::public.ist_status,
             nullif(r.daten ->> 'motiv', ''),
             case when jsonb_typeof(r.daten -> 'plan') = 'number' then (r.daten ->> 'plan')::numeric::int end,
             coalesce(nullif(r.daten ->> 'ts', '')::timestamptz, now()),
             (select s.id from public.schichten s
               where s.source_key = 'plan:' || m[1] || ':b' || m[2] || ':t' || m[3] limit 1),
             r.daten - array['von', 'bis', 'st', 'motiv', 'plan', 'ts'],
             p_version
      on conflict (woche_tag, block_idx, tag_idx, pos_idx) do update set
        von = excluded.von, bis = excluded.bis, status = excluded.status, motiv = excluded.motiv,
        plan_minuten = excluded.plan_minuten, gemeldet_am = excluded.gemeldet_am,
        schicht_id = excluded.schicht_id, kv_rest = excluded.kv_rest, kv_version = excluded.kv_version
      where coalesce(i.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and (i.von, i.bis, i.status, i.motiv, i.plan_minuten, i.gemeldet_am, i.kv_rest)
            is distinct from (excluded.von, excluded.bis, excluded.status, excluded.motiv,
                              excluded.plan_minuten, excluded.gemeldet_am, excluded.kv_rest);
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('ist', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if v_alt is null and p_neu is not null then
    delete from public.ist_zeiten t
     where coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv_eintraege(p_neu, 'objekt') n
                        where n.eintrag_id = t.woche_tag || '_' || t.block_idx || '_' || t.tag_idx || '_' || t.pos_idx);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'ohne_schluessel', v_ohne, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_ist(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_ist_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with kv as (
    select e.eintrag_id, e.daten
      from public.app_state a, public.kv_eintraege(a.value, 'objekt') e
     where a.key = 'state:ist' and public.kv_lesbar(a.value, 'objekt')
       and e.eintrag_id ~ '^.*_\d+_\d+_\d+$' and jsonb_typeof(e.daten) = 'object'
  ), t as (
    select woche_tag || '_' || block_idx || '_' || tag_idx || '_' || pos_idx as id, von, bis, status, motiv, plan_minuten
      from public.ist_zeiten
  )
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:ist' and not public.kv_lesbar(a.value, 'objekt')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.id = kv.eintrag_id)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.eintrag_id = t.id)),
    'abweichend', (select count(*) from kv join t on t.id = kv.eintrag_id
                    where (t.von, t.bis, t.status::text, t.motiv)
                          is distinct from (nullif(kv.daten ->> 'von', ''), nullif(kv.daten ->> 'bis', ''),
                                            coalesce(nullif(kv.daten ->> 'st', ''), 'offen'), nullif(kv.daten ->> 'motiv', ''))),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'ist' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_ist_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('ist', 'state:ist', false, 'kvs_ist', 'kvs_ist_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

select public.kv_spiegel_ausloeser_bauen();
