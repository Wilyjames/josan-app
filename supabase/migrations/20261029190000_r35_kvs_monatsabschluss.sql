-- =============================================================================
-- R35 · W2′ (b) — state:monatsabschluss → monatsabschluesse (un mois par ligne)
-- =============================================================================
-- CONSTAT (Écran-Retest 3.4, Staging, 28.10.2026, lu par la coordinatrice) :
-- state:monatsabschluss["2026-10"] = geschlossen (erzwungen, 08.10), mais
-- public.monatsabschluesse n'a AUCUNE ligne pour 2026-09 / 2026-10.
--
-- CAUSE. monatsabschluesse est la forme TABLE de state:monatsabschluss (canal
-- « baustelle ») : 20260912220000 l'a créée et remplie UNE fois (reprise L.8,
-- 12.09.2026), sans miroir ni écrivain. L'app n'écrit que le KV
-- (abschluss/repository.js) ; aucune ligne de src/ ne nomme la table. Tout
-- mois clos après le 12.09 manque donc à la table, et un mois rouvert y garde
-- son ancien statut. La Büro-Lohn est AILLEURS (state:bueroabschluss →
-- buero_monatsabschluss) : deux paies, deux clôtures (n°143, décision 29).
--
-- RÉPONSE : un MIROIR (gabarit ③ de 20261026230000), pas une table à part.
-- Avant toute bascule de lecture de ce domaine, la parité doit être nulle.
--
-- CE QUE CE FICHIER POSE, ET RIEN D'AUTRE :
--  · monatsabschluesse reçoit `daten` (l'entrée du KV entière) et `kv_version` ;
--  · kvs_monatsabschluss() : chaque mois du KV → sa ligne (canal baustelle) ;
--    un mois que le KV ne porte plus quitte la table, seulement s'il a été
--    posé par le miroir (`daten` non nul) — les lignes de la reprise restent ;
--  · kvs_monatsabschluss_paritaet() : kv / tabelle / fehlt / abweichend (statut,
--    erzwungen, geschlossen_am) / überzählig ;
--  · la ligne du registre kv_spiegel_quellen.
--  Le fil (monatsabschluss_verlauf) et les Kennzahlen ne sont PAS miroités :
--  la tête du mois suffit à la question « clos ou non » ; `daten` les porte.
--
-- CE QUE CE FICHIER NE FAIT PAS : il ne touche ni app_config (interrupteur
-- ABSENT = miroir ÉTEINT, rien ne change à l'écriture du KV), ni les données.
-- LE RATTRAPAGE (proposition, à jouer par le propriétaire, PAS par cette
-- migration, PAS sans l'accord de la coordination) :
--   1. update public.app_config set value = value || '{"monatsabschluss":"an"}'
--        where key = 'kv_spiegel';
--   2. select public.kv_spiegel_angleichen('monatsabschluss', true);
--   3. select public.kv_spiegel_angleichen('monatsabschluss', false);  → fehlt = abweichend = 0
--
-- ROLLBACK :
--   update public.app_config set value = value - 'monatsabschluss' where key = 'kv_spiegel';
--   delete from public.kv_spiegel_quellen where domaene = 'monatsabschluss';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_monatsabschluss_paritaet();
--   drop function if exists public.kvs_monatsabschluss(text, text, bigint, text);
--   delete from public.monatsabschluesse where daten is not null and kv_version is not null
--     and (kanal, monat) not in (select kanal, monat from public.monatsabschluss_verlauf);
--   alter table public.monatsabschluesse drop column if exists daten, drop column if exists kv_version;
-- =============================================================================

alter table public.monatsabschluesse add column if not exists daten jsonb;
alter table public.monatsabschluesse add column if not exists kv_version bigint;

create or replace function public.kvs_monatsabschluss(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r        record;
  e        jsonb;
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
begin
  for r in select * from public.kv_aenderungen(p_alt, p_neu, 'objekt') loop
    if r.eintrag_id !~ '^[0-9]{4}-(0[1-9]|1[0-2])$' then continue; end if;
    if r.weg then
      delete from public.monatsabschluesse
       where kanal = 'baustelle' and monat = r.eintrag_id and daten is not null
         and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      if jsonb_typeof(e) <> 'object' then
        raise exception 'Monat qui n''est pas un objet' using errcode = '22023';
      end if;
      insert into public.monatsabschluesse as t
        (kanal, monat, status, erzwungen, notiz, geschlossen_von_name, geschlossen_am,
         wiedergeoeffnet_grund, wiedergeoeffnet_am, wiedergeoeffnet_von_name, daten, kv_version, updated_at)
      values
        ('baustelle', r.eintrag_id,
         (case when e ->> 'status' = 'geschlossen' then 'geschlossen' else 'offen' end)::public.monat_status,
         coalesce((e ->> 'erzwungen')::boolean, false), nullif(e ->> 'notiz', ''),
         nullif(e ->> 'geschlossenVon', ''), public.kv_ts(e ->> 'geschlossenAm'),
         nullif(e ->> 'wiedergeoeffnetGrund', ''), public.kv_ts(e ->> 'wiedergeoeffnetAm'),
         nullif(e ->> 'wiedergeoeffnetVon', ''), e, p_version, now())
      on conflict (kanal, monat) do update set
        status = excluded.status, erzwungen = excluded.erzwungen, notiz = excluded.notiz,
        geschlossen_von_name = excluded.geschlossen_von_name, geschlossen_am = excluded.geschlossen_am,
        wiedergeoeffnet_grund = excluded.wiedergeoeffnet_grund, wiedergeoeffnet_am = excluded.wiedergeoeffnet_am,
        wiedergeoeffnet_von_name = excluded.wiedergeoeffnet_von_name,
        daten = excluded.daten, kv_version = excluded.kv_version, updated_at = now()
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('monatsabschluss', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_alt is null then
    delete from public.monatsabschluesse t
     where t.kanal = 'baustelle' and t.daten is not null and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv_eintraege(p_neu, 'objekt') n where n.eintrag_id = t.monat);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_monatsabschluss(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_monatsabschluss_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with kv as (
    select e.eintrag_id as monat,
           (case when e.daten ->> 'status' = 'geschlossen' then 'geschlossen' else 'offen' end) as status,
           coalesce((e.daten ->> 'erzwungen')::boolean, false) as erzwungen,
           public.kv_ts(e.daten ->> 'geschlossenAm') as geschlossen_am
      from public.app_state a, public.kv_eintraege(a.value, 'objekt') e
     where a.key = 'state:monatsabschluss' and public.kv_lesbar(a.value, 'objekt')
       and e.eintrag_id ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'
  ), t as (
    select monat, status::text as status, erzwungen, geschlossen_am, daten
      from public.monatsabschluesse where kanal = 'baustelle'
  )
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:monatsabschluss' and not public.kv_lesbar(a.value, 'objekt')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.monat = kv.monat)),
    'ueberzaehlig', (select count(*) from t where t.daten is not null and not exists (select 1 from kv where kv.monat = t.monat)),
    'abweichend', (select count(*) from kv join t on t.monat = kv.monat
                    where (t.status, t.erzwungen) is distinct from (kv.status, kv.erzwungen)
                       or t.geschlossen_am is distinct from kv.geschlossen_am),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'monatsabschluss' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_monatsabschluss_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('monatsabschluss', 'state:monatsabschluss', false, 'kvs_monatsabschluss', 'kvs_monatsabschluss_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();
