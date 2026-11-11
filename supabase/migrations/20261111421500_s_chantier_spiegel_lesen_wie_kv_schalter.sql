-- =============================================================================
-- M2.s-chantier 11.11.2026 — S-CHANTIER-04 (pd-01, uk-05) : ZWEI TAFELN ZEIGEN MEHR
-- ALS DIE KV-PART DESSELBEN PROFILS — HINTER DEM SCHALTER
-- read_from["chantier:spiegel_lesen_wie_kv"] = "an", STANDARD AUS.
-- =============================================================================
-- BEFUND :
--  pd-01 (Bank pd-dokumentation-archiv-pglite) : public.dokumentationen, Spiegel von
--   state:dokumentationen, liest jeder mit dokumentation.select. Seit D-3
--   (20261107115200) liest ein Profil OHNE lohn.betraege_lesen nur die Part der
--   Archivliste OHNE die Einträge « mit Beträgen » (betraege = true, oder Abteilung
--   lohn mit leerer Variante). Ist der Spiegel an (app_config.kv_spiegel.dokumentationen),
--   lesen 12 Profile im Spiegel Titel, Fokus (Name) und dateiId genau dieser Einträge.
--  uk-05 (Bank uk-droits-16-pglite) : public.unterkuenfte (alte Kopie), Zweig EXISTS
--   für den Mitarbeiter : er liest kosten_monat und eigentuemer seines Hauses, die
--   seine KV-Part ihm verbirgt. Heute ohne Wirkung in Produktion (Q7, 20261104100000,
--   hat authenticated die Tafelrechte genommen) — die Policy bleibt falsch.
--
-- WAS :
--  ① chantier_spiegel_lesen_wie_kv_an() : read_from["chantier:spiegel_lesen_wie_kv"] = "an".
--  ② dokumentationen_select : AUS = heute ; EIN = dokumentation.select UND
--     (lohn.betraege_lesen oder die Zeile ist kein Eintrag « mit Beträgen »), dieselbe
--     Regel « wenn_eines » wie app_state_eigen_spec (D-3), auf daten (= der Eintrag).
--  ②b dokumentationen_schreiben (FOR ALL) gab Schreibern AUCH das Lesen, an
--     dokumentationen_select vorbei. Sie wird in drei Policies (insert / update /
--     delete) mit DERSELBEN Bedingung geteilt (Text aus pg_policies übernommen,
--     also mit oder ohne den Schalter von 20261111421300) : Lesen regelt nur noch
--     dokumentationen_select. dokumentation.write ⊆ dokumentation.select in Produktion
--     (rollenrechte-produktion.json) : AUS bleibt gleich (Bank).
--  ③ unterkuenfte_select : AUS = heute ; EIN = nur noch unterkunft.select (der
--     Mitarbeiter liest sein Haus über seine KV-Part, nicht über diese Tafel).
--
-- RECHTE : AUS ändert NICHTS. EIN nimmt 12 Dispo-Profilen im SPIEGEL die Einträge, die
--  ihnen der KV seit D-3 schon verbirgt (Bank : Spiegel = KV-Part, Profil für Profil),
--  und dem Mitarbeiter die alte Kopie. Kein Bildschirm liest diese Tafeln direkt.
-- WÄCHTER : eine Policy wird nur ersetzt, wenn sie die heutige Form oder schon die
--  Form dieser Migration trägt (sonst NOTICE, bleibt stehen).
-- SPERRE : drop/create policy, kurz. Keine Daten berührt. REJOUABLE : ja.
-- EINSCHALTEN / ZURÜCK : docs/schalter/chantier-spiegel-lesen-wie-kv.md
-- ROLLBACK ganz : die Policies in der heutigen Form neu anlegen (Text in der Fiche ;
--  dokumentationen_schreiben_* wieder zu einer FOR ALL zusammenlegen), danach
--  drop function if exists public.chantier_spiegel_lesen_wie_kv_an().
-- =============================================================================

create or replace function public.chantier_spiegel_lesen_wie_kv_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'chantier:spiegel_lesen_wie_kv' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.chantier_spiegel_lesen_wie_kv_an() from public, anon;
grant execute on function public.chantier_spiegel_lesen_wie_kv_an() to authenticated, service_role;

do $do$
declare
  v_qual text;
begin
  -- ② dokumentationen_select
  select p.qual into v_qual from pg_policies p
   where p.schemaname = 'public' and p.tablename = 'dokumentationen' and p.policyname = 'dokumentationen_select';
  if v_qual is null or replace(v_qual, ' ', '') = replace('( SELECT authorize(''dokumentation.select''::text) AS authorize)', ' ', '')
     or v_qual like '%chantier_spiegel_lesen_wie_kv_an%' then
    drop policy if exists dokumentationen_select on public.dokumentationen;
    create policy dokumentationen_select on public.dokumentationen for select to authenticated
      using ((select public.authorize('dokumentation.select'))
             and (not (select public.chantier_spiegel_lesen_wie_kv_an())
                  or (select public.authorize('lohn.betraege_lesen'))
                  or not (coalesce(daten, '{}'::jsonb) @> '{"betraege": true}'::jsonb
                          or coalesce(daten, '{}'::jsonb) @> '{"abteilungId": "lohn", "variante": ""}'::jsonb)));
  else
    raise notice '20261111421500 : dokumentationen_select trägt eine fremde Fassung, bleibt stehen';
  end if;

  -- ②b dokumentationen_schreiben (FOR ALL) → insert / update / delete, dieselbe Bedingung
  select p.qual into v_qual from pg_policies p
   where p.schemaname = 'public' and p.tablename = 'dokumentationen' and p.policyname = 'dokumentationen_schreiben' and p.cmd = 'ALL';
  if v_qual is not null then
    drop policy dokumentationen_schreiben on public.dokumentationen;
    execute format('create policy dokumentationen_schreiben_einfuegen on public.dokumentationen for insert to authenticated with check (%s)', v_qual);
    execute format('create policy dokumentationen_schreiben_aendern on public.dokumentationen for update to authenticated using (%s) with check (%s)', v_qual, v_qual);
    execute format('create policy dokumentationen_schreiben_loeschen on public.dokumentationen for delete to authenticated using (%s)', v_qual);
  end if;

  -- ③ unterkuenfte_select
  select p.qual into v_qual from pg_policies p
   where p.schemaname = 'public' and p.tablename = 'unterkuenfte' and p.policyname = 'unterkuenfte_select';
  if v_qual is null or v_qual like '%chantier_spiegel_lesen_wie_kv_an%'
     or (v_qual like '%authorize(''unterkunft.select''::text)%' and v_qual like '%unterkunft_belegungen b%' and v_qual like '%eigene_mitarbeiter_id()%') then
    drop policy if exists unterkuenfte_select on public.unterkuenfte;
    create policy unterkuenfte_select on public.unterkuenfte for select to authenticated
      using ((select public.authorize('unterkunft.select'))
             or (not (select public.chantier_spiegel_lesen_wie_kv_an())
                 and exists (select 1 from public.unterkunft_belegungen b
                              where b.unterkunft_id = unterkuenfte.id
                                and b.mitarbeiter_id = (select public.eigene_mitarbeiter_id()))));
  else
    raise notice '20261111421500 : unterkuenfte_select trägt eine fremde Fassung, bleibt stehen';
  end if;
end
$do$;
