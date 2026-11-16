-- =============================================================================
-- LOT G · PERF 03.11.2026 — DIE AUSLÖSER VON public.app_state OHNE WHEN :
-- NUR FEUERN, WO SIE ETWAS ZU SAGEN HABEN ; trg_97_u1 OHNE DOPPELTE ARBEIT.
-- =============================================================================
-- BEFUND (Prod 03.11., lesend : pg_trigger / pg_get_functiondef / read_from ;
-- gemessen in PGlite mit ALLEN Migrationen, read_from / kv_spiegel / Schalter
-- wie Prod, Werte in Prod-Grösse — Bank src/__tests__/lot-g/) :
--  · 45 Auslöser auf app_state, 13 ohne WHEN. Fünf davon urteilen nur über
--    wenige Schlüssel, werden aber bei JEDER Schreibung aufgerufen (plpgsql,
--    SECURITY DEFINER, SET search_path) und kehren sofort zurück :
--      trg_17_c15_e18_schreibluecken  (plan:week:*, state:admin_reset_audit, state:koordination)
--      trg_17_c15_e21_entscheiden     (state:antraege, state:abschluss)
--      trg_20_lohnklaerung_nur_die_antwort (state:lohnklaerung)
--    — jeweils auch demo:… (app_state_grundschluessel).
--    trg_96_kv_zeilen_form und trg_97_u1_kv_zeilen_blob kehren für demo:…
--    sofort zurück (erste Prüfung ihres Körpers).
--  · trg_97_u1_kv_zeilen_blob (kv_zeilen_blob_nachziehen), Schalter
--    schreib_zeile.* in Prod für ~100 Domänen EIN : bei jeder Schreibung
--      ① jsonb_each_text über die 252 Einträge von read_from (AUS-Kurzschluss N1 ;
--         gemessen < 1 µs — bleibt) ;
--      ② kv_zeilen_eintraege(new.value) ZWEIMAL (Einfügen, dann « entfernt ») —
--         der ganze Wert wird zweimal geparst und zerlegt ;
--      ③ « insert … on conflict do update … where daten is distinct » über
--         ALLE Einträge : jede unveränderte Zeile wird trotzdem GESPERRT
--         (ON CONFLICT sperrt die Zeile vor dem WHERE — ein WAL-Satz je Zeile,
--         nach einem Checkpoint ein ganzes Seitenbild je berührter Seite).
--    state:conf2 (130 Einträge, 156 Ko) : 129 von 130 Zeilen gesperrt, ohne
--    Änderung ; app:stammdaten ebenso.
--  · Die übrigen ohne WHEN bleiben, wie sie sind (siehe NICHT GEÄNDERT).
--
-- WAS (Urteile, Meldungen, errcodes, geschriebene Zeilen IDENTISCH) :
--  ① trg_17_c15_e18_schreibluecken → zwei Auslöser derselben Funktion :
--      trg_17_c15_e18_schreibluecken     BEFORE INSERT OR UPDATE  WHEN (Grundschlüssel von NEW betroffen)
--      trg_17_c15_e18_schreibluecken_weg BEFORE DELETE            WHEN (Grundschlüssel von OLD betroffen)
--    Die Funktion urteilt über coalesce(new.key, old.key) = new.key bei
--    INSERT/UPDATE, old.key bei DELETE — genau das, was WHEN prüft, mit
--    dem Körper von app_state_grundschluessel (IMMUTABLE, wörtlich als
--    Ausdruck — kein Funktionsrecht im WHEN nötig). Nicht betroffen gab sie
--    die Zeile unverändert zurück, ohne Nebenwirkung → nicht feuern ist gleich.
--  ② trg_17_c15_e21_entscheiden → ebenso (…_weg für DELETE).
--  ③ trg_20_lohnklaerung_nur_die_antwort → drei Auslöser derselben Funktion :
--      …_antwort      BEFORE UPDATE WHEN (OLD oder NEW ist state:lohnklaerung)
--      …_antwort_neu  BEFORE INSERT WHEN (NEW ist state:lohnklaerung)
--      …_antwort_weg  BEFORE DELETE WHEN (OLD ist state:lohnklaerung)
--    (die Funktion : « alt_key und neu_key beide nicht state:lohnklaerung →
--    return » als ERSTE Prüfung ; alt_key nur ohne INSERT, neu_key nur ohne
--    DELETE). Ein WHEN kann in einem INSERT-Auslöser OLD, in einem
--    DELETE-Auslöser NEW nicht nennen — darum je Ereignis ein Auslöser.
--  ④ trg_96_kv_zeilen_form (INSERT OR UPDATE) : WHEN (new.key not like 'demo:%')
--    — die erste Prüfung des Körpers nach dem DELETE-Zweig. _weg unverändert.
--  ⑤ trg_97_u1_kv_zeilen_blob : WHEN (new.key not like 'demo:%') (zweite
--    Prüfung des Körpers ; die erste, die Tür, kehrt ebenso ohne Wirkung
--    zurück) ; im Körper :
--      ① der AUS-Kurzschluss N1 bleibt wörtlich (ein jsonpath-Ersatz wäre
--        nicht gleich : im lax-Modus träfe er auch ["ein"] — Bank ; und der
--        Gewinn ist unter 1 µs, Postgres rechnet das exists einmal) ;
--      ② kv_zeilen_eintraege EINMAL (CTE materialized) für beide Schritte ;
--      ③ nur Einträge, deren daten sich von der liegenden Zeile
--        unterscheiden (oder die es nicht gibt), gehen in das upsert — der
--        WHERE des « do update » bleibt (gleiches Ergebnis : eine gleiche
--        Zeile wurde vorher gesperrt und NICHT geändert, jetzt nicht berührt).
--        « entfernt » (daten = NULL) unverändert, gegen dieselbe Menge.
--      Beide Schritte in EINER Anweisung (Einfügen als CTE) : sie berühren
--      disjunkte Zeilen (Einträge der neuen Menge / Zeilen ausserhalb von ihr).
--      Doppelte (teil, eintrag_id) in kv_zeilen_eintraege gibt es nicht
--      (distinct on je Teil ; Prod 03.11. : keine Domäne mit zwei gleichen
--      Teilen) ; die Muster sind per CHECK gültig (N1, in Prod validiert).
--    Gleichzeitigkeit : der Auslöser läuft unter der Zeilensperre von
--    app_state(key) ; jede Anweisung sieht den letzten committeten Stand.
--    Einziger Unterschied : unveränderte kv_zeilen-Zeilen werden nicht mehr
--    bis zum COMMIT gesperrt (keine Daten, kein Urteil hängt daran).
--
-- NICHT GEÄNDERT (gemessen, mit Grund) :
--  · trg_15_app_state_ma_eigene, trg_16_app_state_teilrecht,
--    trg_17_app_state_feldprojektion : ihr Urteil hängt an der Sitzung
--    (JWT, Profil, Schalter, Tabellen app_state_teilrecht / _feldprojektion),
--    das kann kein WHEN ; ihre ersten Prüfungen sind schon billig. Nicht
--    zusammengelegt : zwischen ihnen feuern andere Gardes (Reihenfolge).
--  · trg_90_app_state_signal : setzt updated_at = now() bei JEDER Schreibung
--    (auch ohne Änderung) — eine Wirkung, die der Client sieht.
--  · trg_97_schreib_quittung : prüft nur request.headers (eine GUC) — billiger
--    als jedes WHEN es wäre.
--  · trg_96_kv_zeilen_form_weg, Funktion kv_zeilen_form_trg (dokumente-Teil :
--    Lot B), trg_39_eventlog_stand_*, trg_97_archiv_marken* (Lot E),
--    trg_97_dokumente_* / dokument* (Lot B), der Client.
--  Keine Garde entfernt ; keine Policy, kein GRANT, keine Tabelle, keine Daten.
--
-- WELTEN : jeder Schritt nur, wenn die Basis die Prod-Fassung trägt (Auslöser :
-- pg_get_triggerdef wörtlich wie Prod 03.11. ; Funktion : md5(prosrc) wie
-- Prod 03.11.) oder schon diese — sonst NOTICE, nichts geändert (wie
-- 20261103120000). REJOUABLE : create or replace trigger / function.
-- Beweis : src/__tests__/lot-g/app-state-ausloeser-pglite.test.js.
-- ROLLBACK (die Fassung von vorher = Prod 03.11.) :
--   drop trigger if exists trg_17_c15_e18_schreibluecken_weg on public.app_state;
--   create or replace trigger trg_17_c15_e18_schreibluecken before insert or update or delete on public.app_state
--     for each row execute function public.c15_e18_garde();
--   drop trigger if exists trg_17_c15_e21_entscheiden_weg on public.app_state;
--   create or replace trigger trg_17_c15_e21_entscheiden before insert or update or delete on public.app_state
--     for each row execute function public.c15_e21_garde();
--   drop trigger if exists trg_20_lohnklaerung_nur_die_antwort_neu on public.app_state;
--   drop trigger if exists trg_20_lohnklaerung_nur_die_antwort_weg on public.app_state;
--   create or replace trigger trg_20_lohnklaerung_nur_die_antwort before insert or update or delete on public.app_state
--     for each row execute function public.lohnklaerung_nur_die_antwort();
--   create or replace trigger trg_96_kv_zeilen_form after insert or update on public.app_state
--     for each row execute function public.kv_zeilen_form_trg();
--   create or replace trigger trg_97_u1_kv_zeilen_blob after insert or update of value on public.app_state
--     for each row execute function public.kv_zeilen_blob_nachziehen();
--   -- und kv_zeilen_blob_nachziehen() aus 20261031161950 (create or replace, Abschnitt (a)).
--   (Ein Teil-Rollback lässt eine Lücke : die Auslöser _neu/_weg zuerst entfernen
--   NUR zusammen mit dem create or replace des Hauptauslösers — in EINER Transaktion.)
-- =============================================================================

-- ①–④ Auslöser -----------------------------------------------------------------
do $do$
declare
  -- Prod 03.11. (pg_get_triggerdef, lesend) : nur von DIESER Fassung aus wird umgebaut
  v_prod constant jsonb := jsonb_build_object(
    'trg_17_c15_e18_schreibluecken', 'CREATE TRIGGER trg_17_c15_e18_schreibluecken BEFORE INSERT OR DELETE OR UPDATE ON public.app_state FOR EACH ROW EXECUTE FUNCTION c15_e18_garde()',
    'trg_17_c15_e21_entscheiden', 'CREATE TRIGGER trg_17_c15_e21_entscheiden BEFORE INSERT OR DELETE OR UPDATE ON public.app_state FOR EACH ROW EXECUTE FUNCTION c15_e21_garde()',
    'trg_20_lohnklaerung_nur_die_antwort', 'CREATE TRIGGER trg_20_lohnklaerung_nur_die_antwort BEFORE INSERT OR DELETE OR UPDATE ON public.app_state FOR EACH ROW EXECUTE FUNCTION lohnklaerung_nur_die_antwort()',
    'trg_96_kv_zeilen_form', 'CREATE TRIGGER trg_96_kv_zeilen_form AFTER INSERT OR UPDATE ON public.app_state FOR EACH ROW EXECUTE FUNCTION kv_zeilen_form_trg()',
    'trg_97_u1_kv_zeilen_blob', 'CREATE TRIGGER trg_97_u1_kv_zeilen_blob AFTER INSERT OR UPDATE OF value ON public.app_state FOR EACH ROW EXECUTE FUNCTION kv_zeilen_blob_nachziehen()');
  v_name text;
  v_def  text;
begin
  for v_name in select jsonb_object_keys(v_prod) loop
    select replace(pg_get_triggerdef(t.oid), 'EXECUTE FUNCTION public.', 'EXECUTE FUNCTION ') into v_def from pg_trigger t
     where t.tgrelid = 'public.app_state'::regclass and t.tgname = v_name and not t.tgisinternal;
    if v_def is distinct from v_prod ->> v_name and coalesce(v_def, '') not like '% WHEN %' then
      raise notice 'LOT G : % unveraendert (diese Welt traegt nicht die Prod-Fassung : %)', v_name, coalesce(v_def, 'fehlt');
      continue;
    end if;
    if v_name = 'trg_17_c15_e18_schreibluecken' then
      -- zuerst der neue (DELETE), dann der alte eingeengt : nie eine Lücke
      create or replace trigger trg_17_c15_e18_schreibluecken_weg
        before delete on public.app_state for each row
        when ((case when old.key like 'demo:%' then substring(old.key from 6) else old.key end) like 'plan:week:%'
              or (case when old.key like 'demo:%' then substring(old.key from 6) else old.key end) in ('state:admin_reset_audit', 'state:koordination'))
        execute function public.c15_e18_garde();
      create or replace trigger trg_17_c15_e18_schreibluecken
        before insert or update on public.app_state for each row
        when ((case when new.key like 'demo:%' then substring(new.key from 6) else new.key end) like 'plan:week:%'
              or (case when new.key like 'demo:%' then substring(new.key from 6) else new.key end) in ('state:admin_reset_audit', 'state:koordination'))
        execute function public.c15_e18_garde();
    elsif v_name = 'trg_17_c15_e21_entscheiden' then
      create or replace trigger trg_17_c15_e21_entscheiden_weg
        before delete on public.app_state for each row
        when ((case when old.key like 'demo:%' then substring(old.key from 6) else old.key end) in ('state:antraege', 'state:abschluss'))
        execute function public.c15_e21_garde();
      create or replace trigger trg_17_c15_e21_entscheiden
        before insert or update on public.app_state for each row
        when ((case when new.key like 'demo:%' then substring(new.key from 6) else new.key end) in ('state:antraege', 'state:abschluss'))
        execute function public.c15_e21_garde();
    elsif v_name = 'trg_20_lohnklaerung_nur_die_antwort' then
      create or replace trigger trg_20_lohnklaerung_nur_die_antwort_neu
        before insert on public.app_state for each row
        when ((case when new.key like 'demo:%' then substring(new.key from 6) else new.key end) = 'state:lohnklaerung')
        execute function public.lohnklaerung_nur_die_antwort();
      create or replace trigger trg_20_lohnklaerung_nur_die_antwort_weg
        before delete on public.app_state for each row
        when ((case when old.key like 'demo:%' then substring(old.key from 6) else old.key end) = 'state:lohnklaerung')
        execute function public.lohnklaerung_nur_die_antwort();
      create or replace trigger trg_20_lohnklaerung_nur_die_antwort
        before update on public.app_state for each row
        when ((case when old.key like 'demo:%' then substring(old.key from 6) else old.key end) = 'state:lohnklaerung'
              or (case when new.key like 'demo:%' then substring(new.key from 6) else new.key end) = 'state:lohnklaerung')
        execute function public.lohnklaerung_nur_die_antwort();
    elsif v_name = 'trg_96_kv_zeilen_form' then
      create or replace trigger trg_96_kv_zeilen_form
        after insert or update on public.app_state for each row
        when (new.key not like 'demo:%')
        execute function public.kv_zeilen_form_trg();
    elsif v_name = 'trg_97_u1_kv_zeilen_blob' then
      create or replace trigger trg_97_u1_kv_zeilen_blob
        after insert or update of value on public.app_state for each row
        when (new.key not like 'demo:%')
        execute function public.kv_zeilen_blob_nachziehen();
    end if;
  end loop;
end
$do$;

-- ⑤ kv_zeilen_blob_nachziehen ---------------------------------------------------
do $do$
declare
  v_md5 text := (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.kv_zeilen_blob_nachziehen()'));
begin
  -- da2dc582… = Prod 03.11. (= 20261031161950) ; schon diese Fassung : « LOT G » im Körper
  if v_md5 is distinct from 'da2dc582105da911f3dc8411fc96c44d'
     and position('LOT G' in coalesce((select prosrc from pg_proc where oid = to_regprocedure('public.kv_zeilen_blob_nachziehen()')), '')) = 0 then
    raise notice 'LOT G : kv_zeilen_blob_nachziehen unveraendert (diese Welt traegt nicht die Prod-Fassung)';
    return;
  end if;
  execute $fn$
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
  -- LOT G (03.11.) : die Einträge EINMAL ; ins upsert nur, was sich von der liegenden Zeile unterscheidet
  -- (eine gleiche Zeile wurde vorher gesperrt und nicht geändert) ; « entfernt » gegen dieselbe Menge.
  -- Die beiden Schritte berühren disjunkte Zeilen.
  with e as materialized (
         select t.teil, t.eintrag_id, t.daten from public.kv_zeilen_eintraege(new.value, v_dom.spec) t),
       ein as (
         insert into public.kv_zeilen as k (schluessel, teil, eintrag_id, domaene, daten, version, geaendert_am, geaendert_von, geste)
         select new.key, e.teil, e.eintrag_id, v_dom.domaene, e.daten, 1, now(), auth.uid(), null   -- v2h : ein vorhandener Eintrag behält seinen Wert (auch JSON-null eines `wert`-Teils) ; entfernt = SQL-NULL (unten)
           from e
          where not exists (select 1 from public.kv_zeilen z
                             where z.schluessel = new.key and z.teil = e.teil and z.eintrag_id = e.eintrag_id
                               and z.daten is not distinct from e.daten)
         on conflict (schluessel, teil, eintrag_id) do update
           set daten = excluded.daten, version = k.version + 1, geaendert_am = now(), geaendert_von = auth.uid(), geste = null,
               domaene = excluded.domaene
           where k.daten is distinct from excluded.daten
         returning 1)
  update public.kv_zeilen k
     set daten = null, version = k.version + 1, geaendert_am = now(), geaendert_von = auth.uid(), geste = null
   where k.schluessel = new.key and k.daten is not null and k.teil = any (v_teile)
     and not exists (select 1 from e where e.teil = k.teil and e.eintrag_id = k.eintrag_id);
  return null;
end;
$$
$fn$;
end
$do$;
revoke all on function public.kv_zeilen_blob_nachziehen() from public, anon, authenticated;
