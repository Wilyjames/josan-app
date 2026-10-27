-- =============================================================================
-- PLAN KV, CORRECTION DES LOTS 4 ET 5 — aucune valeur hors liste ne se perd
-- en silence, et les valeurs que le code écrit vraiment sont reprises.
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026, relevé de la coordination) :
-- state:verf ne porte que 'plus' et 'nein' (28 jours). 'plus' = « möchte
-- arbeiten » (lib/planungsErklaerung.js, WILL_WORT) ; l'écrivain
-- (legacy/App.jsx, la case du Mitarbeiter) fait tourner plus → nein → rien.
-- 20261027020400 lisait 'ja'|'nein' : chaque jour 'plus' tombait dans
-- kv_spiegel_fehler et TOUS les jours positifs manquaient à ma_verfuegbarkeit.
--
-- REVUE DE TOUS LES MIROIRS DES LOTS 4 ET 5 (valeurs → enum / liste fermée) :
--  · verf          : 'plus' et 'ja' → ja, 'nein' → nein ; toute autre valeur
--                    lève (→ kv_spiegel_fehler, nommée dans le message).
--  · bareme        : barem_strategie n'avait que 4 des 7 stratégies du code
--                    (einsatzsteuerung/logic.js, STRATEGIE, clause 306) :
--                    freiwillige, erfahrung, last_teilen s'ajoutent à l'enum.
--  · dokumentationen : « tout ce qui n'est pas endgueltig = vorlaeufig » se
--                    taisait ; le code n'écrit que vorlaeufig|endgueltig
--                    (ou rien) — une autre valeur lève désormais.
--  · inchangés, déjà conformes (une valeur inconnue lève dans le cast et va à
--    kv_spiegel_fehler) : ist (ok|offen|abgelehnt, défaut offen comme l'écran),
--    elkontrolle (bestaetigt|abgeschlossen), lohnklaerung (LOHN_KLAERUNG_STATUS,
--    défaut « Klärung erforderlich » comme klaerung.js), fuhrpark (typ auto|bus,
--    status = FAHRZEUG_STATUS, défauts de fuhrpark/logic.js).
--  · ce qui ne passe pas par un enum et n'est pas une perte : une entrée sans
--    identifiant (comptée « ohne_id » par chaque parité), une date illisible
--    (colonne vide, l'original reste dans `daten`).
--
-- APRÈS LA MIGRATION, si le miroir verf est allumé : relancer l'alignement
--   node scripts/w2-kv/kv-spiegel.mjs anwenden verf --ref <ref> --ja
--   (puis bareme et dokumentationen s'ils sont allumés), parité 0 exigée.
--
-- ROLLBACK : rejouer les définitions de 20261027020400 et 20261027011000 ;
-- les valeurs ajoutées à barem_strategie restent (un enum ne les retire pas,
-- et elles ne gênent rien).
-- =============================================================================

alter type public.barem_strategie add value if not exists 'freiwillige';
alter type public.barem_strategie add value if not exists 'erfahrung';
alter type public.barem_strategie add value if not exists 'last_teilen';

-- La valeur d'un jour de state:verf, ramenée à l'enum ; une valeur inconnue LÈVE.
create or replace function public.kvs_verf_wert(p_e jsonb)
returns public.verfuegbarkeit_wert
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  w text := p_e #>> '{}';
begin
  if w in ('plus', 'ja') then return 'ja'; end if;
  if w = 'nein' then return 'nein'; end if;
  raise exception 'kvs_verf : valeur inconnue « % » (attendu plus|ja|nein)', coalesce(w, 'null') using errcode = '22023';
end;
$$;
revoke all on function public.kvs_verf_wert(jsonb) from public, anon, authenticated;

-- Le stand d'une dokumentation : vorlaeufig (ou absent) | endgueltig ; une autre valeur LÈVE.
create or replace function public.kvs_dokumentationen_stand(p_e jsonb)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  w text := nullif(p_e ->> 'stand', '');
begin
  if w is null or w = 'vorlaeufig' then return 'vorlaeufig'; end if;
  if w = 'endgueltig' then return 'endgueltig'; end if;
  raise exception 'kvs_dokumentationen : stand inconnu « % » (attendu vorlaeufig|endgueltig)', w using errcode = '22023';
end;
$$;
revoke all on function public.kvs_dokumentationen_stand(jsonb) from public, anon, authenticated;

create or replace function public.kvs_verf(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_spec   constant jsonb := '[{"teil": "", "pfad": [], "form": "objekt2"}]';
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
      delete from public.ma_verfuegbarkeit
       where source_key = 'state:verf|' || r.eintrag_id and daten is not null
         and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      insert into public.ma_verfuegbarkeit as t
        (mitarbeiter_id, tag, wert, gesetzt_am, source_key, daten, kv_version)
      values
        (public.ma_von_source(split_part(r.eintrag_id, '|', 1)),
         case when split_part(r.eintrag_id, '|', 2) ~ '^\d{4}-\d{2}-\d{2}$' then split_part(r.eintrag_id, '|', 2)::date end,
         public.kvs_verf_wert(e), now(), 'state:verf|' || r.eintrag_id, e, p_version)
      on conflict (mitarbeiter_id, tag) do update set
        wert = excluded.wert, gesetzt_am = now(), source_key = excluded.source_key, daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('verf', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    delete from public.ma_verfuegbarkeit t
     where left(t.source_key, 11) = 'state:verf|' and t.daten is not null
       and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n where 'state:verf|' || n.eintrag_id = t.source_key);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_verf(text, text, bigint, text) from public, anon, authenticated;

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
         public.kvs_dokumentationen_stand(e),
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
