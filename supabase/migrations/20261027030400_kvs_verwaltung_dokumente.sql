-- =============================================================================
-- PLAN KV — state:verwaltung.maDokumente / dokumentTypen → ma_dokumente /
--           dokument_typen (décision du propriétaire, 27.10.2026)
-- =============================================================================
-- DÉCISION : le DB-Agent reprend ce miroir (rapport du matin, point 3), la règle
-- trg_60_planbar joue comme elle est écrite, la parité se montre avant d'armer.
--
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:verwaltung porte
-- maDokumente 553 (400 ids uuid, 153 non ; 118 à la corbeille ; 96 archivées ;
-- 3 d'un type inconnu ; les 553 hommes retrouvés par ma_von_source) et
-- dokumentTypen 26 (ids uuid ; 16 Voraussetzung, 0 Pflicht ; corbeille vide).
-- Tables : 0 ligne. Déclencheurs de ma_dokumente : trg_05_status (le statut se
-- calcule), trg_60_planbar, trg_90_updated_at, trg_99_audit.
--
-- CE QUE LA RÈGLE FERAIT EN ARMANT (simulé sur le KV de Production, règle
-- ma_voraussetzung_offen telle qu'écrite) :
--   · 4 hommes ACTIFS, planbar aujourd'hui, deviendraient non planifiables
--     (cloche « kritisch » Einsatzleiter, « wichtig » Verwaltung, un todo
--     chacun) — c'est la règle, miroir de verwaltung/logic.js#maPlanbar ;
--   · 25 hommes SORTIS (aktiv = false, planbar = false posé par
--     sd_austritt_ablegen) seraient rendus planifiables : un effet faux.
--     CORRIGÉ ICI (③) : un homme inactif garde son planbar.
--
-- LE GESTE :
--  ① dokument_typen / ma_dokumente gagnent `daten` (l'entrée du KV) et
--    `kv_version` (le garde d'ordre), comme urlaub_konto ;
--  ② kvs_verwaltung (domaine verwaltung, une seule fonction par clé) appelle
--    kvs_verwaltung_dokumente quand app_config.kv_spiegel.verwaltung_dokumente
--    = 'an' — un SECOND interrupteur, éteint : armer urlaubKonto n'arme pas les
--    pièces. kv_spiegel_angleichen('verwaltung', true) le respecte aussi ;
--  ③ mitarbeiter_planbar_setzen : un homme inactif garde son planbar (sa liste
--    gesperrte_funktionen se tient toujours à jour) ;
--  ④ kvs_verwaltung_paritaet rend en plus `dokumente` (types et pièces).
--
-- LA CORRESPONDANCE (la même clé que le double-écrivain du client,
-- verwaltung/repository.js tUpsert, et que la reprise personalakte :
-- source_key = l'id du KV) :
--  · type : id = l'id du KV s'il est un uuid, sinon un uuid tiré de l'id
--    (kv_doktyp_id) ; dokumentTypen → aktiv, dokumentTypenPapierkorb →
--    aktiv = false ; un type qui disparaît des deux : aktiv = false,
--    deleted_at posé (une pièce peut encore le citer, jamais d'effacement) ;
--    kategorie hors de l'enum → sonstiges ;
--  · pièce : id par kv_madok_id (même règle) ; mitarbeiter par ma_von_source,
--    typ par source_key ; sans homme ou sans type : comptée, pas écrite ;
--    deletedAt → deleted_at, archiviertGrund → archiviert_grund,
--    pruefung {status, wer, am} → pruefung_status / _wer / _am ; le statut,
--    trg_05_status le calcule ; une pièce qui disparaît du KV : deleted_at.
--  · GARDE (comme PKV02) : une écriture qui fait disparaître plus de 20 pièces
--    d'un coup n'en retire aucune et se nomme dans kv_spiegel_fehler.
--  · n'écrit que les entrées CHANGÉES (comparées à l'ancienne valeur par id).
-- Personne ne lit encore ces tables : le miroir ne change rien à l'écran.
--
-- ROLLBACK :
--   rejouer kvs_verwaltung et kvs_verwaltung_paritaet de 20261026231400 ;
--   rejouer mitarbeiter_planbar_setzen de 20260911100000 ;
--   drop function if exists public.kvs_verwaltung_dokumente_paritaet();
--   drop function if exists public.kvs_verwaltung_dokumente(jsonb, jsonb, bigint, text);
--   drop function if exists public.kv_madok_id(text);
--   drop function if exists public.kv_doktyp_id(text);
--   delete from public.ma_dokumente where kv_version is not null;
--   delete from public.dokument_typen where kv_version is not null;
--   alter table public.ma_dokumente drop column if exists daten, drop column if exists kv_version;
--   alter table public.dokument_typen drop column if exists daten, drop column if exists kv_version;
-- =============================================================================

alter table public.dokument_typen
  add column if not exists daten      jsonb,
  add column if not exists kv_version bigint;
alter table public.ma_dokumente
  add column if not exists daten      jsonb,
  add column if not exists kv_version bigint;

-- l'id de table d'un id du KV : lui-même s'il est un uuid, sinon un uuid stable
create or replace function public.kv_doktyp_id(p text)
returns uuid
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when p ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then p::uuid
              else md5('vw:dokumenttyp:' || p)::uuid end
$$;
create or replace function public.kv_madok_id(p text)
returns uuid
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when p ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then p::uuid
              else md5('vw:madok:' || p)::uuid end
$$;
revoke all on function public.kv_doktyp_id(text) from public, anon;
revoke all on function public.kv_madok_id(text) from public, anon;
grant execute on function public.kv_doktyp_id(text) to authenticated, service_role;
grant execute on function public.kv_madok_id(text) to authenticated, service_role;

create or replace function public.kvs_verwaltung_dokumente(p_alt jsonb, p_neu jsonb, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r        record;
  v_ma     uuid;
  v_typ    uuid;
  v_t      int := 0;
  v_d      int := 0;
  v_ohne_m int := 0;
  v_ohne_t int := 0;
  v_weg_t  int := 0;
  v_weg_d  int := 0;
  v_fehler int := 0;
begin
  -- 1) les types d'abord : une pièce cite son type
  for r in
    with n as (select e.k, true as aktiv from jsonb_array_elements(public.als_array(p_neu -> 'dokumentTypen')) e(k)
               union all
               select e.k, false from jsonb_array_elements(public.als_array(p_neu -> 'dokumentTypenPapierkorb')) e(k)),
         a as (select e.k, true as aktiv from jsonb_array_elements(public.als_array(p_alt -> 'dokumentTypen')) e(k)
               union all
               select e.k, false from jsonb_array_elements(public.als_array(p_alt -> 'dokumentTypenPapierkorb')) e(k))
    select n.k, n.aktiv from n
      left join a on a.k ->> 'id' = n.k ->> 'id' and a.aktiv = n.aktiv
     where jsonb_typeof(n.k) = 'object' and coalesce(n.k ->> 'id', '') <> ''
       and a.k is distinct from n.k
  loop
    begin
      insert into public.dokument_typen as t
        (id, name, kategorie, voraussetzung_fuer_funktionen, warnung_tage, pflicht, aktiv,
         source_key, daten, kv_version)
      values (public.kv_doktyp_id(r.k ->> 'id'),
              coalesce(nullif(btrim(coalesce(r.k ->> 'name', '')), ''), '(ohne Namen)'),
              case when exists (select 1 from pg_enum
                                 where enumtypid = 'public.dokument_kategorie'::regtype
                                   and enumlabel = r.k ->> 'kategorie')
                   then (r.k ->> 'kategorie')::public.dokument_kategorie
                   else 'sonstiges'::public.dokument_kategorie end,
              array(select x from jsonb_array_elements_text(public.als_array(r.k -> 'voraussetzungFuerFunktionen')) x),
              case when jsonb_typeof(r.k -> 'warnungTage') = 'array'
                   then array(select x::int from jsonb_array_elements_text(r.k -> 'warnungTage') x where x ~ '^\d{1,4}$')
                   else '{30,7}'::int[] end,
              coalesce((r.k ->> 'pflicht')::boolean, false), r.aktiv,
              r.k ->> 'id', r.k, p_version)
      on conflict (source_key) do update set
        name = excluded.name, kategorie = excluded.kategorie,
        voraussetzung_fuer_funktionen = excluded.voraussetzung_fuer_funktionen,
        warnung_tage = excluded.warnung_tage, pflicht = excluded.pflicht, aktiv = excluded.aktiv,
        deleted_at = null, geloescht_grund = null,
        daten = excluded.daten, kv_version = excluded.kv_version
      where (t.kv_version is null or t.kv_version <= excluded.kv_version)
        and (t.daten is distinct from excluded.daten or t.aktiv is distinct from excluded.aktiv
             or t.deleted_at is not null);
      v_t := v_t + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('verwaltung', p_key, p_version, left(md5(coalesce(r.k ->> 'id', '')), 12), sqlstate,
              'type refusé : ' || left(sqlerrm, 300));
    end;
  end loop;

  -- un type qui n'est plus dans aucune des deux listes : éteint, jamais effacé
  update public.dokument_typen t
     set aktiv = false, deleted_at = coalesce(t.deleted_at, now()),
         geloescht_grund = coalesce(t.geloescht_grund, 'KV : type retiré'), kv_version = p_version
   where t.kv_version is not null and t.deleted_at is null
     and t.source_key in (select e.k ->> 'id' from jsonb_array_elements(public.als_array(p_alt -> 'dokumentTypen')
                                                   || public.als_array(p_alt -> 'dokumentTypenPapierkorb')) e(k))
     and t.source_key not in (select coalesce(e.k ->> 'id', '') from jsonb_array_elements(public.als_array(p_neu -> 'dokumentTypen')
                                                   || public.als_array(p_neu -> 'dokumentTypenPapierkorb')) e(k));
  get diagnostics v_weg_t = row_count;

  -- 2) les pièces changées
  for r in
    with a as (select e.k from jsonb_array_elements(public.als_array(p_alt -> 'maDokumente')) e(k))
    select n.k from jsonb_array_elements(public.als_array(p_neu -> 'maDokumente')) n(k)
      left join a on a.k ->> 'id' = n.k ->> 'id'
     where jsonb_typeof(n.k) = 'object' and coalesce(n.k ->> 'id', '') <> ''
       and a.k is distinct from n.k
  loop
    begin
      v_ma := public.ma_von_source(r.k ->> 'mitarbeiterId');
      if v_ma is null then v_ohne_m := v_ohne_m + 1; continue; end if;
      select t.id into v_typ from public.dokument_typen t where t.source_key = r.k ->> 'typId';
      if v_typ is null then v_ohne_t := v_ohne_t + 1; continue; end if;
      insert into public.ma_dokumente as d
        (id, mitarbeiter_id, typ_id, ausgestellt_am, ablauf_am,
         pruefung_status, pruefung_wer, pruefung_am, archiviert_grund, deleted_at, created_at,
         source_key, daten, kv_version)
      values (public.kv_madok_id(r.k ->> 'id'), v_ma, v_typ,
              public.kv_datum(r.k ->> 'ausgestelltAm'), public.kv_datum(r.k ->> 'ablaufAm'),
              case when r.k -> 'pruefung' ->> 'status' in ('geprueft', 'unklar', 'ungueltig')
                   then (r.k -> 'pruefung' ->> 'status')::public.dokument_pruefung_status end,
              nullif(r.k -> 'pruefung' ->> 'wer', ''), public.kv_ts(r.k -> 'pruefung' ->> 'am'),
              nullif(r.k ->> 'archiviertGrund', ''), public.kv_ts(r.k ->> 'deletedAt'),
              coalesce(public.kv_ts(r.k ->> 'createdAt'), now()),
              r.k ->> 'id', r.k, p_version)
      on conflict (source_key) do update set
        mitarbeiter_id = excluded.mitarbeiter_id, typ_id = excluded.typ_id,
        ausgestellt_am = excluded.ausgestellt_am, ablauf_am = excluded.ablauf_am,
        pruefung_status = excluded.pruefung_status, pruefung_wer = excluded.pruefung_wer,
        pruefung_am = excluded.pruefung_am, archiviert_grund = excluded.archiviert_grund,
        deleted_at = excluded.deleted_at, daten = excluded.daten, kv_version = excluded.kv_version
      where (d.kv_version is null or d.kv_version <= excluded.kv_version)
        and (d.daten is distinct from excluded.daten or d.deleted_at is distinct from excluded.deleted_at);
      v_d := v_d + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('verwaltung', p_key, p_version, left(md5(coalesce(r.k ->> 'id', '')), 12), sqlstate,
              'pièce refusée (message non gardé : donnée personnelle)');
    end;
  end loop;

  -- 3) les pièces disparues du KV : à la corbeille — sauf une disparition en masse
  select count(*) into v_weg_d
    from jsonb_array_elements(public.als_array(p_alt -> 'maDokumente')) e(k)
   where coalesce(e.k ->> 'id', '') <> ''
     and not exists (select 1 from jsonb_array_elements(public.als_array(p_neu -> 'maDokumente')) n(k)
                      where n.k ->> 'id' = e.k ->> 'id');
  if v_weg_d > 20 then
    insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
    values ('verwaltung', p_key, p_version, 'PKV02',
            'pièces : ' || v_weg_d || ' disparues d''un coup — aucune retirée (garde)');
    v_weg_d := 0;
  elsif v_weg_d > 0 then
    update public.ma_dokumente d
       set deleted_at = now(), kv_version = p_version
     where d.kv_version is not null and d.deleted_at is null
       and d.source_key in (select e.k ->> 'id' from jsonb_array_elements(public.als_array(p_alt -> 'maDokumente')) e(k))
       and d.source_key not in (select coalesce(n.k ->> 'id', '') from jsonb_array_elements(public.als_array(p_neu -> 'maDokumente')) n(k));
    get diagnostics v_weg_d = row_count;
  end if;

  return jsonb_build_object('typen', v_t, 'typen_weg', v_weg_t, 'dokumente', v_d, 'dokumente_weg', v_weg_d,
                            'ohne_mitarbeiter', v_ohne_m, 'ohne_typ', v_ohne_t, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_verwaltung_dokumente(jsonb, jsonb, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_verwaltung_dokumente_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with v as (select a.value::jsonb v from public.app_state a
              where a.key = 'state:verwaltung' and public.kv_lesbar(a.value, 'objekt')),
  kt as (select e.k, true as aktiv from v, jsonb_array_elements(public.als_array(v.v -> 'dokumentTypen')) e(k)
         union all
         select e.k, false from v, jsonb_array_elements(public.als_array(v.v -> 'dokumentTypenPapierkorb')) e(k)),
  kd as (select e.k, public.ma_von_source(e.k ->> 'mitarbeiterId') ma
           from v, jsonb_array_elements(public.als_array(v.v -> 'maDokumente')) e(k)
          where jsonb_typeof(e.k) = 'object' and coalesce(e.k ->> 'id', '') <> ''),
  kd2 as (select kd.*, exists (select 1 from kt where kt.k ->> 'id' = kd.k ->> 'typId') typ_da from kd)
  select jsonb_build_object(
    'typen_kv', (select count(*) from kt),
    'typen_tabelle', (select count(*) from public.dokument_typen),
    'typen_fehlt', (select count(*) from kt where not exists (select 1 from public.dokument_typen t where t.source_key = kt.k ->> 'id')),
    'typen_abweichend', (select count(*) from kt join public.dokument_typen t on t.source_key = kt.k ->> 'id'
                          where t.daten is distinct from kt.k or t.aktiv is distinct from kt.aktiv),
    'kv', (select count(*) from kd2),
    'tabelle', (select count(*) from public.ma_dokumente),
    'ohne_mitarbeiter', (select count(*) from kd2 where ma is null),
    'ohne_typ', (select count(*) from kd2 where ma is not null and not typ_da),
    'fehlt', (select count(*) from kd2 where ma is not null and typ_da
               and not exists (select 1 from public.ma_dokumente d where d.source_key = kd2.k ->> 'id')),
    'abweichend', (select count(*) from kd2 join public.ma_dokumente d on d.source_key = kd2.k ->> 'id'
                    where d.daten is distinct from kd2.k),
    'ueberzaehlig', (select count(*) from public.ma_dokumente d
                      where d.deleted_at is null
                        and not exists (select 1 from kd2 where kd2.k ->> 'id' = d.source_key)),
    'nicht_planbar_aktiv', (select count(*) from public.mitarbeiter m where m.deleted_at is null and m.aktiv and m.planbar is false))
$$;
revoke all on function public.kvs_verwaltung_dokumente_paritaet() from public, anon, authenticated;

-- ③ un homme inactif garde son planbar
create or replace function public.mitarbeiter_planbar_setzen(p_ma uuid)
returns boolean
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_alt      boolean;
  v_neu      boolean;
  v_gesperrt text[];
  v_aktiv    boolean;
begin
  select planbar, aktiv into v_alt, v_aktiv from public.mitarbeiter where id = p_ma;
  if v_alt is null then
    return null;  -- MA inconnu
  end if;

  v_gesperrt := public.ma_gesperrte_funktionen(p_ma);
  -- 11.09.2026 — `planbar` SE DÉCIDE SUR LE MOTIF, PAS SUR LA LONGUEUR DE LA
  -- LISTE. Miroir de `maPlanbar(...).planbar === (gruende.length === 0)`. La
  -- liste dit SUR QUOI il est fermé ; elle est vide quand un Pflicht ferme
  -- tout chez un homme qui n'a pas encore de fonction au registre, et lire
  -- cette liste-là aurait rouvert la porte exactement là (voir §4bis).
  v_neu := not public.ma_voraussetzung_offen(p_ma);

  update public.mitarbeiter
     set gesperrte_funktionen = v_gesperrt
   where id = p_ma
     and gesperrte_funktionen is distinct from v_gesperrt;

  -- W2 27.10.2026 — UN HOMME INACTIF GARDE SON planbar. Sorti
  -- (sd_austritt_ablegen pose aktiv = false ET planbar = false), il n'est
  -- planifiable pour personne ; lui écrire une pièce ne doit ni le rouvrir
  -- (« planbar_frei » faux : 25 cas mesurés en Production le 27.10) ni sonner.
  if v_aktiv is false then
    return v_alt;
  end if;

  if v_neu is distinct from v_alt then
    update public.mitarbeiter set planbar = v_neu where id = p_ma;
    if not v_neu then
      perform public.benachrichtige_rolle('einsatzleiter', 'dokument_planbar', 'kritisch',
        'Mitarbeiter nicht planbar', 'Ein Voraussetzungs-Dokument ist abgelaufen — vor Planung erneuern.',
        'mitarbeiter', p_ma);
      perform public.benachrichtige_rolle('verwaltung', 'dokument_planbar', 'wichtig',
        'Dokument abgelaufen — Mitarbeiter gesperrt', 'Bitte Voraussetzungs-Dokument aktualisieren.',
        'mitarbeiter', p_ma);
      insert into public.todos (besitzer_rolle, titel, beschreibung, quelle, ref_tabelle, ref_id, prioritaet)
      values ('verwaltung', 'Voraussetzungs-Dokument erneuern',
              'Mitarbeiter ist gesperrt (planbar=false) bis das Dokument erneuert ist.',
              'auto_vorschlag', 'mitarbeiter', p_ma, 'kritisch');
      perform public.log_event('mitarbeiter.planbar_gesperrt', 'mitarbeiter', p_ma,
        jsonb_build_object('grund', 'voraussetzung_abgelaufen',
                           'gesperrte_funktionen', to_jsonb(v_gesperrt)));
    else
      perform public.log_event('mitarbeiter.planbar_frei', 'mitarbeiter', p_ma, '{}'::jsonb);
    end if;
  end if;

  return v_neu;
end;
$$;
revoke execute on function public.mitarbeiter_planbar_setzen(uuid) from public;
grant execute on function public.mitarbeiter_planbar_setzen(uuid) to service_role;

-- ② le domaine verwaltung appelle les pièces derrière leur interrupteur
create or replace function public.kvs_verwaltung(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt    jsonb := case when p_alt is null then null else p_alt::jsonb end;
  v_neu    jsonb;
  r        record;
  v_ma     uuid;
  v_jahr   int;
  v_schr   int := 0;
  v_ohne   int := 0;
  v_fehler int := 0;
  v_dok    jsonb;
begin
  if p_neu is null then return jsonb_build_object('geschrieben', 0); end if;
  v_neu := p_neu::jsonb;
  if jsonb_typeof(v_neu) <> 'object' then
    raise exception 'kvs_verwaltung : objet attendu, % lu', jsonb_typeof(v_neu) using errcode = '22023';
  end if;
  if v_alt is not null and jsonb_typeof(v_alt) <> 'object' then v_alt := null; end if;

  for r in
    select e.key as ref, e.value as k from jsonb_each(public.als_objekt(v_neu -> 'urlaubKonto')) e
     where jsonb_typeof(e.value) = 'object'
       and (v_alt is null or (public.als_objekt(v_alt -> 'urlaubKonto') -> e.key) is distinct from e.value)
  loop
    begin
      v_ma := public.ma_von_source(r.ref);
      if v_ma is null then v_ohne := v_ohne + 1; continue; end if;
      v_jahr := coalesce(nullif(r.k ->> 'jahr', '')::int, extract(year from current_date)::int);
      insert into public.urlaub_konto as u
        (mitarbeiter_id, jahr, anspruch, uebertrag, verbraucht,
         basis_anspruch, basis_genommen, basis_uebertrag, source_key, daten, kv_version)
      values (v_ma, v_jahr,
              coalesce(nullif(r.k ->> 'anspruch', '')::numeric, 0),
              coalesce(nullif(r.k ->> 'uebertrag', '')::numeric, 0),
              coalesce(nullif(r.k ->> 'genommen', '')::numeric, 0),
              nullif(r.k -> 'basis' ->> 'anspruch', '')::numeric,
              nullif(r.k -> 'basis' ->> 'genommen', '')::numeric,
              nullif(r.k -> 'basis' ->> 'uebertrag', '')::numeric,
              'vw:urlaubkonto:' || r.ref || ':' || v_jahr, r.k, p_version)
      on conflict (mitarbeiter_id, jahr) do update set
        anspruch = excluded.anspruch, uebertrag = excluded.uebertrag, verbraucht = excluded.verbraucht,
        basis_anspruch = excluded.basis_anspruch, basis_genommen = excluded.basis_genommen,
        basis_uebertrag = excluded.basis_uebertrag, daten = excluded.daten, kv_version = excluded.kv_version
      where (u.kv_version is null or u.kv_version <= excluded.kv_version)
        and u.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('verwaltung', p_key, p_version, left(md5(r.ref), 12), sqlstate,
              'compte refusé (message non gardé : donnée personnelle)');
    end;
  end loop;
  -- W2 27.10.2026 : les pièces et leurs types, derrière leur propre interrupteur
  if public.kv_spiegel_an('verwaltung_dokumente') then
    v_dok := public.kvs_verwaltung_dokumente(v_alt, v_neu, p_version, p_key);
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'ohne_mitarbeiter', v_ohne, 'fehler', v_fehler)
         || case when v_dok is null then '{}'::jsonb else jsonb_build_object('dokumente', v_dok) end;
end;
$$;
revoke all on function public.kvs_verwaltung(text, text, bigint, text) from public, anon, authenticated;

-- ④ la parité dit aussi les pièces
create or replace function public.kvs_verwaltung_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with v as (select a.value::jsonb v from public.app_state a
              where a.key = 'state:verwaltung' and public.kv_lesbar(a.value, 'objekt')),
  kv as (select e.key ref, e.value k, public.ma_von_source(e.key) ma,
                coalesce(nullif(e.value ->> 'jahr', '')::int, extract(year from current_date)::int) jahr
           from v, jsonb_each(public.als_objekt(v.v -> 'urlaubKonto')) e where jsonb_typeof(e.value) = 'object')
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:verwaltung' and not public.kv_lesbar(a.value, 'objekt')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from public.urlaub_konto),
    'ohne_mitarbeiter', (select count(*) from kv where kv.ma is null),
    'fehlt', (select count(*) from kv where kv.ma is not null
               and not exists (select 1 from public.urlaub_konto u where u.mitarbeiter_id = kv.ma and u.jahr = kv.jahr)),
    'abweichend', (select count(*) from kv join public.urlaub_konto u on u.mitarbeiter_id = kv.ma and u.jahr = kv.jahr
                    where u.daten is distinct from kv.k),
    'nicht_gespiegelt', (select jsonb_build_object(
        'maDokumente', jsonb_array_length(public.als_array(v.v -> 'maDokumente')),
        'dokumentTypen', jsonb_array_length(public.als_array(v.v -> 'dokumentTypen')),
        'maFunktionen', (select count(*) from jsonb_object_keys(public.als_objekt(v.v -> 'maFunktionen')))) from v),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler e
                    where e.domaene = 'verwaltung' and e.am > now() - interval '24 hours'))
  || jsonb_build_object('dokumente', public.kvs_verwaltung_dokumente_paritaet())
$$;
revoke all on function public.kvs_verwaltung_paritaet() from public, anon, authenticated;
