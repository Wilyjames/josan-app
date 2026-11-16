-- =============================================================================
-- K1-BAU-KERN-N · KERN N1 (31.10.2026, Auflage K1-PRÜFER-R39 N1, Sonde SRX) — Muster-Schutz.
-- Der Nachzieh-Auslöser trg_97_u1_kv_zeilen_blob (161800/161900) rief bei JEDER app_state-Schreibung
-- kv_zeilen_domaene() auf — einen Regex über alle `muster` aus kv_zeilen_domaenen —, auch unter AUS.
-- Ein ungültiges Muster (`invalid regular expression`) blockierte so ALLE Schreibungen anderer Schlüssel.
-- Jetzt :
--  (a) Kurzschluss im Auslöser : ohne einen einzigen Schalter `schreib_zeile.*` = « ein » in read_from
--      kehrt er sofort zurück, vor jeder Muster-Auswertung (AUS = heute, ohne Regex). Unter EIN
--      unverändert : der Körper ist sonst Zeichen für Zeichen der aus 161900.
--  (b) Validierung : CHECK kv_zeilen_domaenen_muster_gueltig (kv_zeilen_muster_gueltig(muster)) —
--      ein ungültiges Muster wird beim Einfügen/Ändern abgelehnt (23514). NOT VALID angelegt, damit
--      diese Migration nie an einer schon vorhandenen Zeile scheitert ; sind alle vorhandenen Muster
--      gültig (heute der Fall), wird der CHECK gleich validiert, sonst eine WARNING mit den Domänen
--      (nichts gelöscht, nichts geändert ; vor EIN zu bereinigen, siehe docs/schalter/umzug-kern.md).
-- Rechte : keine Policy, kein Grant breiter ; kv_zeilen_muster_gueltig EXECUTE nur service_role.
-- Neue Migration, 161100–161900 bleiben. Rücknahme (vor 161900) :
--   alter table public.kv_zeilen_domaenen drop constraint if exists kv_zeilen_domaenen_muster_gueltig ;
--   drop function if exists public.kv_zeilen_muster_gueltig(text) ;
--   kv_zeilen_blob_nachziehen() aus 20261031161900 erneut einspielen.
-- =============================================================================

-- (b) ------------------------------------------------------------------------
create or replace function public.kv_zeilen_muster_gueltig(p_muster text)
returns boolean
language plpgsql
immutable
set search_path = pg_catalog, pg_temp
as $$
begin
  if p_muster is null then return false; end if;
  perform '' ~ p_muster;
  return true;
exception when invalid_regular_expression then
  return false;
end;
$$;
revoke all on function public.kv_zeilen_muster_gueltig(text) from public, anon, authenticated;
grant execute on function public.kv_zeilen_muster_gueltig(text) to service_role;
comment on function public.kv_zeilen_muster_gueltig(text) is
  'K1-BAU-KERN-N KERN N1 : true, wenn muster ein gueltiger regulaerer Ausdruck ist (CHECK auf kv_zeilen_domaenen.muster).';

do $$
declare
  v_kaputt text;
begin
  if not exists (select 1 from pg_constraint where conrelid = 'public.kv_zeilen_domaenen'::regclass
                  and conname = 'kv_zeilen_domaenen_muster_gueltig') then
    alter table public.kv_zeilen_domaenen
      add constraint kv_zeilen_domaenen_muster_gueltig check (public.kv_zeilen_muster_gueltig(muster)) not valid;
  end if;
  select string_agg(d.domaene, ', ' order by d.domaene) into v_kaputt
    from public.kv_zeilen_domaenen d where not public.kv_zeilen_muster_gueltig(d.muster);
  if v_kaputt is null then
    alter table public.kv_zeilen_domaenen validate constraint kv_zeilen_domaenen_muster_gueltig;
  else
    raise warning 'KERN N1 : ungueltige Muster in kv_zeilen_domaenen (%), CHECK bleibt NOT VALID — vor EIN bereinigen', v_kaputt;
  end if;
end;
$$;

-- (a) ------------------------------------------------------------------------
create or replace function public.kv_zeilen_blob_nachziehen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom   public.kv_zeilen_domaenen;
  v_teile text[];
begin
  if coalesce(current_setting('josan.kv_zeilen_tuer_aktiv', true), '') = txid_current()::text then
    return null;   -- die Tür schreibt : sie bucht ihre Zeilen selbst
  end if;
  if new.key like 'demo:%' then return null; end if;
  -- N1 (R39 SRX) : AUS-Kurzschluss. Steht in read_from kein einziger Schalter `schreib_zeile.*` auf « ein »,
  -- ist schreib_zeile_an() für jede Domäne falsch : es gibt nichts nachzuziehen. Dann wird auch KEIN Muster aus
  -- kv_zeilen_domaenen ausgewertet — ein ungültiges Muster kann unter AUS keine Schreibung mehr blockieren.
  -- (Dieselbe Bedingung wie schreib_zeile_an : value ->> 'schreib_zeile.<d>' = 'ein'.)
  if not exists (select 1 from public.app_config c
                   cross join lateral jsonb_each_text(case when jsonb_typeof(c.value) = 'object' then c.value else '{}'::jsonb end) e(k, v)
                  where c.key = 'read_from' and starts_with(e.k, 'schreib_zeile.') and e.v = 'ein') then
    return null;
  end if;
  if to_regprocedure('public.schreib_zeile_an(text)') is null then return null; end if;   -- KERN-Schalter fehlt (Rückbau) : wie AUS, nie eine Schreibung blockieren
  v_dom := public.kv_zeilen_domaene(new.key);
  if v_dom.domaene is null or v_dom.tuer is not null or not public.schreib_zeile_an(v_dom.domaene) then
    return null;   -- nicht angemeldet, eigene Tür, oder Schalter AUS : nichts (AUS = heute)
  end if;
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then return null; end if;
  -- v2h (D) : die Marke der Schreibung AN DER TÜR VORBEI (alter Client, Eigen-Weg, Rückfall) — eine Geste mit
  -- Regel über mehrere Einträge prüft sie über `pruefen: [{ teil: '*blob' }]` gegen ihre Basis-Version
  insert into public.kv_zeilen_fremd as f (schluessel, version, am) values (new.key, new.version, now())
  on conflict (schluessel) do update set version = case when tg_op = 'INSERT' then excluded.version else greatest(f.version, excluded.version) end, am = now();   -- neu angelegter Schlüssel : die Zählung beginnt neu
  v_teile := array(select coalesce(s ->> 'teil', '') from jsonb_array_elements(v_dom.spec) s where (s ->> 'form') in ('liste', 'objekt', 'wert'));
  insert into public.kv_zeilen as k (schluessel, teil, eintrag_id, domaene, daten, version, geaendert_am, geaendert_von, geste)
  select new.key, e.teil, e.eintrag_id, v_dom.domaene, e.daten, 1, now(), auth.uid(), null   -- v2h : ein vorhandener Eintrag behält seinen Wert (auch JSON-null eines `wert`-Teils) ; entfernt = SQL-NULL (unten)
    from public.kv_zeilen_eintraege(new.value, v_dom.spec) e
  on conflict (schluessel, teil, eintrag_id) do update
    set daten = excluded.daten, version = k.version + 1, geaendert_am = now(), geaendert_von = auth.uid(), geste = null,
        domaene = excluded.domaene
    where k.daten is distinct from excluded.daten;
  update public.kv_zeilen k
     set daten = null, version = k.version + 1, geaendert_am = now(), geaendert_von = auth.uid(), geste = null
   where k.schluessel = new.key and k.daten is not null and k.teil = any (v_teile)
     and not exists (select 1 from public.kv_zeilen_eintraege(new.value, v_dom.spec) e where e.teil = k.teil and e.eintrag_id = k.eintrag_id);
  return null;
end;
$$;
revoke all on function public.kv_zeilen_blob_nachziehen() from public, anon, authenticated;
