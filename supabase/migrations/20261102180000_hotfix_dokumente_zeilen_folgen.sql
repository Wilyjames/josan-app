-- =============================================================================
-- HOTFIX 02.11.2026 (Inhaber : « Va y, corrige tous les écarts ») —
-- DIE ZEILEN VON state:dokumente FOLGEN JEDER SCHREIBUNG, AUCH AN DER TÜR VORBEI.
-- =============================================================================
-- BEFUND (Prod, 02.11., lesend) : kv_zeilen_paritaet('dokumente') = 279 KV-
-- Einträge, 252 gleich, 27 fehlen in den Zeilen ; dazu 25 Zeilen ohne Fiche
-- im KV. Alle 52 sind Fassungen der Ketten aus dem Wochenplan
-- (« ausgangsdokument_version », 31.10.–01.11.) :
--  · die 25 Zeilen ohne KV = Vorgänger, die dokument_version_archivieren
--    (DOK-SCHLANK A) aus der Liste ins Archiv gelegt hat — die Zeile blieb ;
--  · die 27 KV ohne Zeile = Fassungen, die am heutigen Weg (dokument_setzen)
--    geboren wurden : nach einer Archivierung trägt die Basis des Geräts die
--    archivierte Fiche noch, listenAenderungen sagt « nicht als Zeilen
--    ausdrückbar » → ZEILE_BLOB → dokument_setzen, das keine Zeile bucht.
--    Darum fehlt in jeder schnellen Kette jede zweite Fassung.
--  Der Auslöser trg_97_u1_kv_zeilen_blob zieht hier nichts nach : dokumente
--  hat eine eigene Tür (kv_zeilen_domaenen.tuer), er überspringt sie.
--
-- WAS :
--  ① dokumente_zeilen_abgleichen(p_value, p_key) — die Zeilen eines Werts von
--    state:dokumente = seine Fiches (kv_zeilen_eintraege, dieselbe Regel wie
--    der Kern : erste Fiche je id) ; eine Fiche, die die Liste verlassen hat,
--    wird SQL-NULL (wie der Kern « entfernt » bucht). EIN Lesen des Werts.
--  ② trg_97_u2_dokumente_zeilen_folgen (AFTER INSERT/UPDATE OF value, nur
--    state:dokumente, nur Schalter schreib_zeile.dokumente EIN) :
--      · dokument_setzen (eine Fiche, josan.dokument_teil + md5 der Zeile
--        bewiesen, wie trg_97_dokumente_kopf_stand) : nur DIESE Zeile ;
--      · jede andere Schreibung (Archivierung, dokumente_entfernen, mehrere
--        Fiches, Umschreibung durch eine Wache) : der Abgleich ①.
--    Er blockiert NIE eine Schreibung : ein Fehler wird WARNING, die Parität
--    zeigt ihn. In der Tür (dokumente_zeilen_setzen) bucht die Tür danach
--    dieselben Daten noch einmal (Version +1, Geste gesetzt) — harmlos.
--  ③ Einmaliger Abgleich des heutigen Werts (Inhaber-Freigabe 02.11.) —
--    nur wenn der Schalter EIN ist ; ohne Wert oder AUS : nichts.
--
-- Rechte : keine Policy, kein GRANT an Clients ; ① nur service_role. Der KV-
-- Wert (die Quelle, die die App heute liest, lies_zeile.dokumente = AUS)
-- wird NICHT berührt. Neue Tabelle : keine.
-- REJOUABLE : create or replace, drop trigger if exists ; ③ ist idempotent.
-- ROLLBACK :
--   drop trigger if exists trg_97_u2_dokumente_zeilen_folgen on public.app_state;
--   drop function if exists public.dokumente_zeilen_folgen();
--   drop function if exists public.dokumente_zeilen_abgleichen(text, text);
--   (die gebuchten Zeilen bleiben richtig ; sie zu löschen ist nicht nötig)
-- =============================================================================

create or replace function public.dokumente_zeilen_abgleichen(p_value text, p_key text default 'state:dokumente')
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_spec jsonb;
  v_neu  int := 0;
  v_weg  int := 0;
begin
  if p_key is distinct from 'state:dokumente' or p_value is null then
    return jsonb_build_object('ok', false, 'grund', 'nicht_dokumente');
  end if;
  select d.spec into v_spec from public.kv_zeilen_domaenen d where d.domaene = 'dokumente';
  if v_spec is null then
    return jsonb_build_object('ok', false, 'grund', 'nicht_angemeldet');
  end if;
  with e as materialized (
    select x.teil, x.eintrag_id, x.daten from public.kv_zeilen_eintraege(p_value, v_spec) x
  ), ins as (
    insert into public.kv_zeilen as k (schluessel, teil, eintrag_id, domaene, daten, version, geaendert_am, geaendert_von, geste)
    select p_key, e.teil, e.eintrag_id, 'dokumente', e.daten, 1, now(), auth.uid(), null from e
    on conflict (schluessel, teil, eintrag_id) do update
      set daten = excluded.daten, version = k.version + 1, geaendert_am = now(), geaendert_von = auth.uid(),
          geste = null, domaene = excluded.domaene
      where k.daten is distinct from excluded.daten
    returning 1
  ), weg as (
    update public.kv_zeilen k
       set daten = null, version = k.version + 1, geaendert_am = now(), geaendert_von = auth.uid(), geste = null
     where k.schluessel = p_key and k.daten is not null
       and not exists (select 1 from e where e.teil = k.teil and e.eintrag_id = k.eintrag_id)
    returning 1
  )
  select (select count(*) from ins)::int, (select count(*) from weg)::int into v_neu, v_weg;
  return jsonb_build_object('ok', true, 'gebucht', v_neu, 'entfernt', v_weg);
end;
$$;
revoke all on function public.dokumente_zeilen_abgleichen(text, text) from public, anon, authenticated;
grant execute on function public.dokumente_zeilen_abgleichen(text, text) to service_role;

create or replace function public.dokumente_zeilen_folgen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_teil  text;
  v_daten text;
  v_spec  jsonb;
  v_dok   jsonb;
begin
  if new.key is distinct from 'state:dokumente' or new.value is null then return null; end if;
  if to_regprocedure('public.schreib_zeile_an(text)') is null or not public.schreib_zeile_an('dokumente') then
    return null;   -- Schalter AUS (oder Kern zurückgebaut) : wie heute, nichts
  end if;
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then return null; end if;
  begin
    -- dokument_setzen : eine Fiche, die Zeile ist bewiesen dieselbe, die die Porte genäht hat
    v_teil  := nullif(current_setting('josan.dokument_teil', true), '');
    v_daten := nullif(current_setting('josan.dokument_teil_daten', true), '');
    if v_teil is not null and v_daten is not null
       and md5(new.value) = current_setting('josan.dokument_teil_md5', true) then
      v_dok := v_daten::jsonb;
      select d.spec -> 0 into v_spec from public.kv_zeilen_domaenen d where d.domaene = 'dokumente';
      if jsonb_typeof(v_dok) = 'object' and coalesce(public.kv_zeilen_eid(v_dok, v_spec), '') = v_teil then
        insert into public.kv_zeilen as k (schluessel, teil, eintrag_id, domaene, daten, version, geaendert_am, geaendert_von, geste)
        values (new.key, '', v_teil, 'dokumente', v_dok, 1, now(), auth.uid(), null)
        on conflict (schluessel, teil, eintrag_id) do update
          set daten = excluded.daten, version = k.version + 1, geaendert_am = now(), geaendert_von = auth.uid(),
              geste = null, domaene = excluded.domaene
          where k.daten is distinct from excluded.daten;
        return null;
      end if;
    end if;
    perform public.dokumente_zeilen_abgleichen(new.value, new.key);
  exception when others then
    raise warning 'dokumente_zeilen_folgen : Zeilen nicht nachgezogen (%) — die Schreibung bleibt, kv_zeilen_paritaet zeigt es', sqlerrm;
  end;
  return null;
end;
$$;
revoke all on function public.dokumente_zeilen_folgen() from public, anon, authenticated;

drop trigger if exists trg_97_u2_dokumente_zeilen_folgen on public.app_state;
create trigger trg_97_u2_dokumente_zeilen_folgen
  after insert or update of value on public.app_state
  for each row when (new.key = 'state:dokumente')
  execute function public.dokumente_zeilen_folgen();

-- ③ der einmalige Abgleich des heutigen Werts (nur Schalter EIN)
select public.dokumente_zeilen_abgleichen(a.value, a.key)
  from public.app_state a
 where a.key = 'state:dokumente' and a.value is not null
   and to_regprocedure('public.schreib_zeile_an(text)') is not null and public.schreib_zeile_an('dokumente');
