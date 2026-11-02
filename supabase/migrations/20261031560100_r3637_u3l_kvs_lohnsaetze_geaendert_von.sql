-- =============================================================================
-- r363.7.1 (K1-BAU-U3L, 31.10.2026) — Deploy LOW (2) aus dem U3-Review
-- (#43 6543585902, bestätigt R26 #43 6543799098) : `geaendert_von` auf dem
-- SPIEGEL-WEG kvs_lohnsaetze.
-- =============================================================================
-- WARUM. lohnsatz_schreiben setzt `geaendert_von = auth.uid()`. Der Spiegel
-- kvs_lohnsaetze (trg_95, über die Hülle kvs_lohnsaetze_voll) legte Sätze, die
-- nur über den KV kamen (Fall `saetze: nachgezogen` von lohnsaetze_zeile_setzen,
-- Blob-Schreibung ohne vorherige Sätze), OHNE Autor an : die Spalte blieb leer
-- bzw. trug den Autor einer FRÜHEREN Änderung.
--
-- WAS. kvs_lohnsaetze wie 20261026231200, Wort für Wort, mit EINER Ergänzung :
-- beim Setzen eines Satzes/Zusatzes `geaendert_von = auth.uid()` (der Aufrufer
-- der KV-Schreibung ; der Trigger läuft in seiner Transaktion). Ohne Sitzung
-- (auth.uid() null : service_role, Backfill) oder ohne Konto in auth.users
-- bleibt der bisherige Autor stehen (coalesce ; der FK wird nie verletzt) — nichts wird gelöscht. Entfernen, Garde PKV02, Rundung, Rechte
-- (SECURITY DEFINER, kein EXECUTE für anon/authenticated) : unverändert.
-- Keine Daten, keine neuen Rechte. 20261026231200 bleibt unverändert.
--
-- ROLLBACK : den Körper aus 20261026231200 erneut einspielen.
-- =============================================================================

create or replace function public.kvs_lohnsaetze(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt   jsonb := case when p_alt is null then null else p_alt::jsonb end;
  v_neu   jsonb;
  v_set   int := 0;
  v_zset  int := 0;
  v_weg   text[];
  v_zweg  text[];
  v_n     int := 0;
  v_garde boolean := false;
  v_von   uuid := (select u.id from auth.users u where u.id = auth.uid());   -- r363.7.1 : wer den KV schreibt (wie lohnsatz_schreiben) ; ohne Sitzung (service_role, Backfill) oder ohne Konto bleibt der bisherige Autor (FK nie verletzt)
begin
  if p_neu is null then return jsonb_build_object('geschrieben', 0); end if;
  v_neu := p_neu::jsonb;
  if jsonb_typeof(v_neu) <> 'object' then
    raise exception 'kvs_lohnsaetze : objet attendu, % lu', jsonb_typeof(v_neu) using errcode = '22023';
  end if;
  if v_alt is not null and jsonb_typeof(v_alt) <> 'object' then v_alt := null; end if;

  -- ① Les taux neufs ou changés par cette écriture.
  with n as (select * from public.lohnsaetze_aus_bloc(v_neu)),
       a as (select * from public.lohnsaetze_aus_bloc(coalesce(v_alt, '{}'::jsonb))),
       s as (select n.* from n
              where v_alt is null or not exists (
                select 1 from a where a.ref = n.ref and a.art = n.art
                  and a.funktion is not distinct from n.funktion and a.satz = n.satz)),
       q as (
    insert into public.lohn_stundensaetze as t (mitarbeiter_ref, mitarbeiter_id, art, funktion, satz, gueltig_ab, source_key, geaendert_von)
    select s.ref, public.lohn_ma_uuid(s.ref), s.art::public.lohn_satz_art, s.funktion, s.satz, date '1970-01-01',
           public.lohnsatz_quelle(s.ref, s.art, s.funktion), v_von
      from s
    on conflict (source_key) do update set
      satz = excluded.satz, mitarbeiter_id = coalesce(excluded.mitarbeiter_id, t.mitarbeiter_id), geaendert_am = now(),
      geaendert_von = coalesce(excluded.geaendert_von, t.geaendert_von)
    where t.satz is distinct from round(excluded.satz, 4)
       or t.mitarbeiter_id is distinct from coalesce(excluded.mitarbeiter_id, t.mitarbeiter_id)
    returning 1)
  select count(*) into v_set from q;

  with n as (select f.key funktion, (f.value #>> '{}')::numeric zusatz
               from jsonb_each(public.als_objekt(v_neu -> 'funktionsZusaetze')) f where jsonb_typeof(f.value) = 'number'),
       a as (select f.key funktion, f.value
               from jsonb_each(public.als_objekt(coalesce(v_alt, '{}'::jsonb) -> 'funktionsZusaetze')) f),
       s as (select n.* from n
              where v_alt is null or not exists (
                select 1 from a where a.funktion = n.funktion and a.value = to_jsonb(n.zusatz))),
       q as (
    insert into public.lohn_funktionszusaetze as t (funktion, zusatz, gueltig_ab, source_key, geaendert_von)
    select s.funktion, s.zusatz, date '1970-01-01', public.funktionszusatz_quelle(s.funktion), v_von from s
    on conflict (source_key) do update set zusatz = excluded.zusatz, geaendert_am = now(),
      geaendert_von = coalesce(excluded.geaendert_von, t.geaendert_von)
    where t.zusatz is distinct from round(excluded.zusatz, 4)
    returning 1)
  select count(*) into v_zset from q;

  -- ② Ce que cette écriture retire (jamais sans ancienne valeur).
  if v_alt is not null then
    select coalesce(array_agg(public.lohnsatz_quelle(a.ref, a.art, a.funktion)), '{}') into v_weg
      from public.lohnsaetze_aus_bloc(v_alt) a
     where not exists (select 1 from public.lohnsaetze_aus_bloc(v_neu) n
                        where n.ref = a.ref and n.art = a.art and n.funktion is not distinct from a.funktion);
    select coalesce(array_agg(public.funktionszusatz_quelle(f.key)), '{}') into v_zweg
      from jsonb_each(public.als_objekt(v_alt -> 'funktionsZusaetze')) f
     where jsonb_typeof(f.value) = 'number'
       and not (public.als_objekt(v_neu -> 'funktionsZusaetze') ? f.key);
    if cardinality(v_weg) + cardinality(v_zweg) > 20 then
      v_garde := true;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
      values ('lohnsaetze', p_key, p_version, 'PKV02',
              format('garde : %s taux retirés par une seule écriture, aucun retiré', cardinality(v_weg) + cardinality(v_zweg)));
    else
      delete from public.lohn_stundensaetze
       where gueltig_ab = date '1970-01-01' and source_key = any (v_weg);
      get diagnostics v_n = row_count;
      delete from public.lohn_funktionszusaetze
       where gueltig_ab = date '1970-01-01' and source_key = any (v_zweg);
    end if;
  end if;
  return jsonb_build_object('gesetzt', v_set, 'zusaetze_gesetzt', v_zset, 'entfernt', v_n, 'garde', v_garde);
end;
$$;
revoke all on function public.kvs_lohnsaetze(text, text, bigint, text) from public, anon, authenticated;
