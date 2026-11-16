-- =============================================================================
-- M2.s-chantier 11.11.2026 — S-CHANTIER-18 (ln-09, ln-09bis) : SAKRA-KANAL, ZWEI
-- SCHREIBREGELN — HINTER DEM SCHALTER read_from["sakra:schreiben_fest"] = "an",
-- STANDARD AUS.
-- =============================================================================
-- BEFUND (Bank src/__tests__/m2-s-chantier/ln-rls-16-pglite.test.js) :
--  ln-09    sakra_kanal_nachrichten_insert : ein Mitarbeiter legt eine Nachricht mit
--           gepinnt = true an — Anheften ist sonst ln.bearbeiten vorbehalten
--           (Policy sakra_kanal_nachrichten_pinnen, UPDATE).
--  ln-09bis sakra_kanal_lesungen_eigene : ein Profil ohne Lesen des Kanals (material)
--           setzt « gelesen » auf eine Nachricht, die es nicht sieht.
--  Kein Bildschirm liest oder schreibt sakra_kanal_* direkt (grep src).
--
-- WAS :
--  ① sakra_schreiben_fest_an() : read_from["sakra:schreiben_fest"] = "an".
--  ② sakra_kanal_nachrichten_insert : heutige Bedingung UND (AUS oder nicht angeheftet
--     oder ln.bearbeiten).
--  ③ sakra_kanal_lesungen_eigene : heutige Bedingung UND (AUS oder die Nachricht ist
--     für den Schreibenden sichtbar — EXISTS unter der RLS von sakra_kanal_nachrichten).
--  NICHT GEÄNDERT : von_rolle / von_name einer neuen Nachricht (wer sie setzt, ist
--  offen : kein App-Weg schreibt die Tafel) ; jede andere Policy.
-- RECHTE : AUS ändert NICHTS. EIN : ein Mitarbeiter heftet nicht mehr beim Anlegen an ;
--  « gelesen » nur auf eine lesbare Nachricht.
-- WÄCHTER : nur ersetzt, wenn die Policy die heutige Form oder schon diese trägt.
-- SPERRE : drop/create policy, kurz. Keine Daten. REJOUABLE : ja.
-- EINSCHALTEN / ZURÜCK : docs/schalter/sakra-schreiben-fest.md
-- ROLLBACK ganz : die Policies in der heutigen Form (Text in der Fiche), danach
--  drop function if exists public.sakra_schreiben_fest_an().
-- =============================================================================

create or replace function public.sakra_schreiben_fest_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'sakra:schreiben_fest' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.sakra_schreiben_fest_an() from public, anon;
grant execute on function public.sakra_schreiben_fest_an() to authenticated, service_role;

do $do$
declare
  v_wc text;
begin
  select p.with_check into v_wc from pg_policies p
   where p.schemaname = 'public' and p.tablename = 'sakra_kanal_nachrichten' and p.policyname = 'sakra_kanal_nachrichten_insert';
  if v_wc is null or v_wc like '%sakra_schreiben_fest_an%'
     or (v_wc like '%autor_id = ( SELECT auth.uid() AS uid)%' and v_wc like '%ln.kanal.select%' and v_wc like '%eigene_mitarbeiter_id()%') then
    drop policy if exists sakra_kanal_nachrichten_insert on public.sakra_kanal_nachrichten;
    create policy sakra_kanal_nachrichten_insert on public.sakra_kanal_nachrichten for insert to authenticated
      with check (autor_id = (select auth.uid())
                  and ((select public.authorize('ln.kanal.select')) or (select public.eigene_mitarbeiter_id()) is not null)
                  and (not (select public.sakra_schreiben_fest_an()) or gepinnt is not true
                       or (select public.authorize('ln.bearbeiten'))));
  else
    raise notice '20261111421800 : sakra_kanal_nachrichten_insert trägt eine fremde Fassung, bleibt stehen';
  end if;

  select p.with_check into v_wc from pg_policies p
   where p.schemaname = 'public' and p.tablename = 'sakra_kanal_lesungen' and p.policyname = 'sakra_kanal_lesungen_eigene';
  if v_wc is null or v_wc like '%sakra_schreiben_fest_an%'
     or replace(v_wc, ' ', '') = replace('(leser_id = ( SELECT auth.uid() AS uid))', ' ', '') then
    drop policy if exists sakra_kanal_lesungen_eigene on public.sakra_kanal_lesungen;
    create policy sakra_kanal_lesungen_eigene on public.sakra_kanal_lesungen for insert to authenticated
      with check (leser_id = (select auth.uid())
                  and (not (select public.sakra_schreiben_fest_an())
                       or exists (select 1 from public.sakra_kanal_nachrichten n where n.id = sakra_kanal_lesungen.nachricht_id)));
  else
    raise notice '20261111421800 : sakra_kanal_lesungen_eigene trägt eine fremde Fassung, bleibt stehen';
  end if;
end
$do$;
