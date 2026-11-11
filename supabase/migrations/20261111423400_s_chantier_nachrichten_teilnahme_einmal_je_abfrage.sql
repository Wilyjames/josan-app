-- =============================================================================
-- M2.s-chantier 11.11.2026 — S-KOMM-36 (gefunden von M2.s-komm) : die Policy
-- nachrichten_select ruft ist_teilnehmer() JE ZEILE.
-- =============================================================================
-- BEFUND : nachrichten_select (20260718500000_p6_chat_schicht.sql) =
--   ist_teilnehmer(konversation_id) OR EXISTS (archivierter Schicht-Fil AND
--   (select authorize('chat.archiv.select'))).
--  ist_teilnehmer ist SECURITY DEFINER (nicht inlinebar) : ein Funktionsaufruf mit
--  Index-Suche je Nachricht. M2.s-komm : 39 000 ungelesene Nachrichten 546 ms
--  gegen 9,7 ms ohne RLS.
--
-- WAS : dieselbe Sichtbarkeit, EINMAL je Abfrage beurteilt (InitPlan) :
--  · nachrichten_teilnahme_ids() (SECURITY DEFINER, STABLE) : die Fils, in denen der
--    Aufrufer Teilnehmer ist — jede Kandidatin noch einmal durch ist_teilnehmer()
--    geprüft (einmal je eigener Teilnahme, nicht je Nachricht) : wird ist_teilnehmer
--    später enger, folgt diese Menge mit ;
--  · Policy : konversation_id = any ((select nachrichten_teilnahme_ids())) OR
--    ((select authorize('chat.archiv.select')) AND EXISTS (derselbe Archiv-Test)).
--    Das authorize steht vorne : ohne das Recht wird das EXISTS nicht je Zeile gerechnet.
--  Gleichwertig : ist_teilnehmer(x) ⇔ x ∈ Menge ; konversation_id NULL → beide falsch ;
--  authorize NULL/falsch → beide falsch.
-- RECHTE : NICHTS geändert (Bank : 16 Rollen + MA + Nicht-Teilnehmer, dieselben Zeilen).
--  Kein Schalter nötig. Andere Policies (insert, update, konversationen,
--  konversation_teilnehmer) bleiben unberührt.
-- REIHENFOLGE : die Policy wird nur ersetzt, wenn sie noch die Form von 20260718500000
--  hat (ist_teilnehmer(konversation_id) im Text) ; sonst NOTICE und nichts.
-- SPERRE : kurz, ACCESS EXCLUSIVE auf nachrichten für drop/create policy. Keine Daten.
-- REJOUABLE : ja.
-- ROLLBACK : drop policy nachrichten_select ; create policy nachrichten_select on
--  public.nachrichten for select to authenticated using (public.ist_teilnehmer(konversation_id)
--  or exists (select 1 from public.konversationen k where k.id = nachrichten.konversation_id
--  and k.typ = 'schicht' and k.status = 'archiviert' and (select public.authorize('chat.archiv.select'))));
-- Bank : src/__tests__/m2-s-chantier/nachrichten-teilnahme-perf-pglite.test.js
-- =============================================================================

create or replace function public.nachrichten_teilnahme_ids()
returns uuid[]
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce(array_agg(t.konversation_id), '{}'::uuid[])
    from public.konversation_teilnehmer t
   where t.profil_id = auth.uid()
     and public.ist_teilnehmer(t.konversation_id)
$$;
revoke all on function public.nachrichten_teilnahme_ids() from public;
grant execute on function public.nachrichten_teilnahme_ids() to authenticated, service_role;

do $$
declare v_qual text;
begin
  select p.qual into v_qual from pg_policies p
   where p.schemaname = 'public' and p.tablename = 'nachrichten' and p.policyname = 'nachrichten_select';
  if v_qual is not null and v_qual not like '%ist_teilnehmer(konversation_id)%'
     and v_qual not like '%nachrichten_teilnahme_ids()%' then
    raise notice 'S-KOMM-36 : nachrichten_select hat eine fremde Form — nicht ersetzt : %', v_qual;
    return;
  end if;
  drop policy if exists nachrichten_select on public.nachrichten;
  create policy nachrichten_select on public.nachrichten
    for select to authenticated
    using (
      konversation_id = any ((select public.nachrichten_teilnahme_ids())::uuid[])
      or ((select public.authorize('chat.archiv.select'))
          and exists (select 1 from public.konversationen k
                       where k.id = nachrichten.konversation_id
                         and k.typ = 'schicht'
                         and k.status = 'archiviert'))
    );
end $$;
