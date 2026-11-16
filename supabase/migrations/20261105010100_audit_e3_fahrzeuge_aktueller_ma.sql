-- =============================================================================
-- AUDIT 05.11.2026 · LOT E3 · AUD-D10-306 (zweiter Teil) — fahrzeuge.aktueller_mitarbeiter_id
-- WIRD BEI JEDER ZUORDNUNG GESETZT ; DIE FAHRZEITEN (fahrzeug_zuordnungen) LAUFEN.
-- =============================================================================
-- ENTSCHEID DES INHABERS (05.11.2026, DECISIONS.md « QCM VORSCHLAG lot B ») :
--  « fahrzeuge.aktueller_mitarbeiter_id : REMPLI par l'app à chaque attribution
--  (historique des périodes) ; banc + staging d'abord. »
--
-- BEFUND (nur lesend, 05.11.2026) : Staging 56 fahrzeuge / Prod 48, KEINE Zeile
--  mit aktueller_mitarbeiter_id, fahrzeug_zuordnungen 0 / 0 — obwohl der KV
--  (state:fuhrpark) Staging 11, Prod 3 Fahrzeugen einen Fahrer gibt (alle 14
--  über ma_von_source auf eine Fiche abbildbar). Ursache : der Spiegel
--  kvs_fuhrpark_fahrzeuge (20261027020900) setzt die Spalte nie (« le mapping
--  v1 ↔ uuid n'est pas câblé ») — trg_50_zuordnung (fahrzeug_zuordnung_sync,
--  20260717200000) feuert nur, wenn sie sich ändert, also nie.
--
-- WARUM AM SPIEGEL UND NICHT IM CLIENT : der Spiegel (kv_spiegel « fuhrpark » =
--  an, Staging und Prod) ist der EINZIGE Schreiber der Fahrzeug-Zeilen mit
--  daten (d5 : schreib_zeile.fuhrpark schreibt den KV, der Spiegel die Zeile ;
--  der Doppel-Schreiber tSpeichern schweigt, d5EinSchreiber). Jede Zuordnung
--  (zuordnen, zuordnungPeriodeSpeichern/-Bearbeiten/-Loeschen,
--  mitarbeiterEntfernt) schreibt fahrzeuge[].mitarbeiterId in den KV → der
--  Spiegel setzt die Spalte → trg_50_zuordnung schließt die offene Periode und
--  öffnet die neue. Das Mapping ist das der Maison : ma_von_source(maId)
--  (mitarbeiter.source_key = sd_id der Fiche, Konvention ma:<id> als Rückfall).
--  Eine Hand je Zeile ; der Client bleibt unverändert.
--
-- WAS :
--  ① kvs_fuhrpark_fahrzeuge : Körper von 20261027020900, plus
--     aktueller_mitarbeiter_id = ma_von_source(daten.mitarbeiterId) in INSERT
--     und UPDATE (unbekannte oder leere Fiche → null = Fahrzeug frei).
--  ② Nachzug der heutigen Zeilen (daten not null, Spalte weicht ab) : setzt die
--     Spalte (→ trg_50 öffnet die Periode) ; danach erhält die eben geöffnete
--     Periode das `von` der offenen KV-Zuordnung (statt now()), wenn es lesbar
--     ist. Rejouierbar : beim zweiten Lauf weicht keine Zeile mehr ab.
--
-- NICHT GEÄNDERT : der Client, kein Recht, keine Policy, der Trigger
--  fahrzeug_zuordnung_sync, die imp-* Zeilen ohne daten (20261104120200), kein
--  DELETE. Nebenwirkung, gewollt : die Policies, die nach
--  aktueller_mitarbeiter_id fragen (p9d 20260724130000 l.225, 20260912180000
--  l.842 : der MA liest die Unterlagen SEINES Fahrzeugs), greifen jetzt — ein
--  Recht kommt hinzu, keines geht.
--
-- ROLLBACK :
--   Körper von kvs_fuhrpark_fahrzeuge aus 20261027020900 erneut einspielen ;
--   update public.fahrzeuge set aktueller_mitarbeiter_id = null where daten is not null;
--   (trg_50 schließt die Perioden ; sie bleiben als Historie) ;
--   delete from public.fahrzeug_zuordnungen;   -- nur wenn die Historie verworfen werden soll
-- Bank : src/__tests__/audit-e3/e3-fahrzeuge-aktueller-ma-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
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
        (source_key, kennzeichen, typ, verbrauch_l_100km, tuev_bis, status, notiz, name, adac, adac_nummer, adac_bis, daten, kv_version,
         aktueller_mitarbeiter_id)
      values
        (r.eintrag_id, e ->> 'kennzeichen', coalesce(nullif(e ->> 'typ', ''), 'auto')::public.fahrzeug_typ,
         case when jsonb_typeof(e -> 'verbrauch') = 'number' then (e ->> 'verbrauch')::numeric end,
         case when (e ->> 'tuevBis') ~ '^\d{4}-\d{2}-\d{2}' then left(e ->> 'tuevBis', 10)::date end,
         coalesce(nullif(e ->> 'status', ''), 'verfuegbar')::public.fahrzeug_status, e ->> 'notiz', e ->> 'name',
         coalesce(case when jsonb_typeof(e -> 'adac') = 'boolean' then (e ->> 'adac')::boolean end, false),
         nullif(e ->> 'adacNummer', ''),
         case when (e ->> 'adacBis') ~ '^\d{4}-\d{2}-\d{2}' then left(e ->> 'adacBis', 10)::date end, e, p_version,
         -- AUD-E3 (05.11.2026) : le conducteur du KV (fiche → mitarbeiter.id), null si retiré ou inconnu
         public.ma_von_source(nullif(btrim(coalesce(e ->> 'mitarbeiterId', '')), '')))
      on conflict (source_key) do update set
        kennzeichen = excluded.kennzeichen, typ = excluded.typ, verbrauch_l_100km = excluded.verbrauch_l_100km,
        tuev_bis = excluded.tuev_bis, status = excluded.status, notiz = excluded.notiz, name = excluded.name,
        adac = excluded.adac, adac_nummer = excluded.adac_nummer, adac_bis = excluded.adac_bis, updated_at = now(), daten = excluded.daten, kv_version = excluded.kv_version,
        aktueller_mitarbeiter_id = excluded.aktueller_mitarbeiter_id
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

-- ② ---------------------------------------------------------------------------
do $$
declare
  r record;
  v_ma uuid;
  v_von timestamptz;
begin
  for r in
    select f.id, f.source_key, f.daten
      from public.fahrzeuge f
     where f.daten is not null
       and f.aktueller_mitarbeiter_id is distinct from
           public.ma_von_source(nullif(btrim(coalesce(f.daten ->> 'mitarbeiterId', '')), ''))
  loop
    v_ma := public.ma_von_source(nullif(btrim(coalesce(r.daten ->> 'mitarbeiterId', '')), ''));
    update public.fahrzeuge set aktueller_mitarbeiter_id = v_ma where id = r.id;
    if v_ma is null then continue; end if;
    -- das `von` der offenen KV-Zuordnung dieses Fahrzeugs, wenn lesbar
    v_von := null;
    begin
      select (z ->> 'von')::timestamptz into v_von
        from public.app_state a,
             jsonb_array_elements(case when jsonb_typeof(a.value::jsonb -> 'zuordnungen') = 'array'
                                       then a.value::jsonb -> 'zuordnungen' else '[]'::jsonb end) z
       where a.key = 'state:fuhrpark'
         and z ->> 'fahrzeugId' = r.source_key
         and coalesce(z ->> 'bis', '') = ''
         and coalesce(z ->> 'von', '') ~ '^\d{4}-\d{2}-\d{2}'
       order by z ->> 'von' desc
       limit 1;
    exception when others then v_von := null;
    end;
    if v_von is not null and v_von <= now() then
      update public.fahrzeug_zuordnungen
         set von = v_von
       where fahrzeug_id = r.id and bis is null and mitarbeiter_id = v_ma;
    end if;
  end loop;
end $$;
