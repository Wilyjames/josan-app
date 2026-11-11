-- =============================================================================
-- M2.chef-serveur-2 11.11.2026 — AD-5 (décision du propriétaire) : L'ÉCRITURE
-- « STELLVERTRETEND » DES CONFIRMATIONS SUIT LA RÈGLE DE L'APP — DERRIÈRE
-- L'INTERRUPTEUR read_from["bestaetigung.stellvertretend_nur_app"] = "ein",
-- STANDARD AUS.
-- =============================================================================
-- CONSTAT : les policies de schicht_bestaetigungen (insert/update) et de
--  wochen_bestaetigungen (schreiben, for all), posées par
--  20260912140000_m1_planung_schichten_eigene_tabellen.sql:744-795 et jamais
--  redéfinies depuis, ouvrent l'écriture d'une confirmation « à la place de
--  l'homme » à TOUT porteur de plan.write : Teamleiter, et aussi fuhrpark,
--  kraftstoff, ln_manager, materialwirtschaft. La garde g6
--  (20261104030000, trg_00_spalten_check) laisse passer plan.anlegen
--  (Teamleiter compris). Un Teamleiter écrit donc par REST, avec son jeton,
--  une Schicht « bestaetigt » stellvertretend pour un autre homme
--  (banc src/__tests__/zero-ad5-1111/ad5-stellvertretend-pglite.test.js, AUS).
--  L'app, elle, réserve ce geste au domaine `bestaetigung`
--  (src/lib/roles.js:1101, standard master, chefin, einsatzleiter ;
--  modules/bestaetigung/befehle.js : darfSchreiben("bestaetigung", …)).
--
-- CHOIX : le droit serveur de ce domaine existe déjà : `schreiben.bestaetigung`
--  (20261028030000_w4_rechte_einheit.sql:246, standard master, chefin,
--  einsatzleiter = administrator, geschaeftsfuehrung, einsatzleiter), le MÊME
--  que lit l'app (schreibRollen → liveRollen("schreiben.bestaetigung")). Le
--  serveur juge donc par authorize('schreiben.bestaetigung') : une seule
--  source, réglable dans le Rechte-Editor, jamais un nom de rôle en dur.
--  Mécanisme : deux policies RESTRICTIVE neuves par table (insert, update),
--  ET-ées avec les policies permissives existantes, qui restent MOT POUR MOT.
--   · schicht_bestaetigungen : EIN → l'écriture exige schreiben.bestaetigung,
--     sauf l'homme pour lui-même, non stellvertretend ;
--   · wochen_bestaetigungen (pas de colonne stellvertretend) : EIN →
--     l'écriture au nom d'un autre exige schreiben.bestaetigung ; l'homme pour
--     lui-même reste libre.
--  AUS (clé absente ou ≠ 'ein') : la restrictive vaut `true` → aujourd'hui
--  mot pour mot.
--
-- CE QUI NE CHANGE PAS : les policies existantes (select, insert, update,
--  delete, schreiben) ; la lecture ; le delete (plan.anlegen / for all) ;
--  l'homme qui répond pour lui-même ; stellvertretend = true par l'homme lui-même
--  (refusé avant, refusé après) ; role_permissions ; les RPC SECURITY DEFINER
--  (schicht_bestaetigen, woche_bestaetigen …) et le miroir
--  state:conf2 → tables (kvs_bestaetigungen / uebernahme_bestaetigungen*,
--  SECURITY DEFINER, propriétaire : RLS non appliquée).
-- CHEMIN NON FERMÉ ICI (signalé) : app_state « state:conf2 ». La matrice
--  app_state (20261103180000:151) l'ouvre à plan.write ; la garde ps01
--  (20261107180000) refuse la procuration à une session MA seulement. Un
--  porteur de plan.write sans schreiben.bestaetigung peut donc encore poser
--  stellvertretend dans conf2, que le miroir recopie. Ce chemin n'est pas
--  fermé ici : la renumérotation des positions (repository.js:535-590,
--  positionsUmbau après insertion/suppression de lignes du plan) déplace
--  légitimement des entrées stellvertretend existantes sous la main d'un
--  planificateur — une garde naïve casserait l'édition du plan.
-- DROITS DE PROD (supabase/baseline/rollenrechte-produktion.json, 03.11) :
--  schreiben.bestaetigung = administrator, einsatzleiter, geschaeftsfuehrung,
--  ET teamleiter (Rechte-Editor). EIN retire donc en prod le geste à
--  fuhrpark, kraftstoff, ln_manager, materialwirtschaft ; le Teamleiter ne le
--  perd que lorsque la case « Bestätigungen (stellvertretend) » lui est
--  retirée dans le Rechte-Editor (ce qui aligne l'app du même coup).
-- SPERRE : create policy = verrou bref sur les deux tables. Aucune donnée.
-- REJOUABLE : create or replace ; drop policy if exists + create policy.
-- ALLUMER / RETOUR : docs/schalter/bestaetigung-stellvertretend-nur-app.md
-- ROLLBACK complet :
--   drop policy if exists schicht_bestaetigungen_ad5_einfuegen on public.schicht_bestaetigungen;
--   drop policy if exists schicht_bestaetigungen_ad5_aendern on public.schicht_bestaetigungen;
--   drop policy if exists wochen_bestaetigungen_ad5_einfuegen on public.wochen_bestaetigungen;
--   drop policy if exists wochen_bestaetigungen_ad5_aendern on public.wochen_bestaetigungen;
--   drop function if exists public.bestaetigung_stellvertretend_nur_app_an();
-- BANCS : src/__tests__/zero-ad5-1111/ad5-stellvertretend-pglite.test.js ;
--  w2/m02-manifest-rekonstruktion-pglite, w4/*, audit-g6/g6-plan-tabellen-wache-pglite.
-- =============================================================================

create or replace function public.bestaetigung_stellvertretend_nur_app_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'bestaetigung.stellvertretend_nur_app' = 'ein'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.bestaetigung_stellvertretend_nur_app_an() from public, anon;
grant execute on function public.bestaetigung_stellvertretend_nur_app_an() to authenticated, service_role;
comment on function public.bestaetigung_stellvertretend_nur_app_an() is
  'AD-5 (11.11.2026) : interrupteur read_from["bestaetigung.stellvertretend_nur_app"] = ''ein'' — écriture stellvertretend des confirmations = schreiben.bestaetigung.';

-- schicht_bestaetigungen --------------------------------------------------------
drop policy if exists schicht_bestaetigungen_ad5_einfuegen on public.schicht_bestaetigungen;
create policy schicht_bestaetigungen_ad5_einfuegen on public.schicht_bestaetigungen
  as restrictive
  for insert to authenticated
  with check (
    not (select public.bestaetigung_stellvertretend_nur_app_an())
    or (select public.authorize('schreiben.bestaetigung'))
    or (public.ist_eigener_name(namens_schluessel, mitarbeiter_id) and not stellvertretend)
  );
drop policy if exists schicht_bestaetigungen_ad5_aendern on public.schicht_bestaetigungen;
create policy schicht_bestaetigungen_ad5_aendern on public.schicht_bestaetigungen
  as restrictive
  for update to authenticated
  using (
    not (select public.bestaetigung_stellvertretend_nur_app_an())
    or (select public.authorize('schreiben.bestaetigung'))
    or public.ist_eigener_name(namens_schluessel, mitarbeiter_id)
  )
  with check (
    not (select public.bestaetigung_stellvertretend_nur_app_an())
    or (select public.authorize('schreiben.bestaetigung'))
    or (public.ist_eigener_name(namens_schluessel, mitarbeiter_id) and not stellvertretend)
  );

-- wochen_bestaetigungen ----------------------------------------------------------
drop policy if exists wochen_bestaetigungen_ad5_einfuegen on public.wochen_bestaetigungen;
create policy wochen_bestaetigungen_ad5_einfuegen on public.wochen_bestaetigungen
  as restrictive
  for insert to authenticated
  with check (
    not (select public.bestaetigung_stellvertretend_nur_app_an())
    or (select public.authorize('schreiben.bestaetigung'))
    or public.ist_eigener_name(namens_schluessel, mitarbeiter_id)
  );
drop policy if exists wochen_bestaetigungen_ad5_aendern on public.wochen_bestaetigungen;
create policy wochen_bestaetigungen_ad5_aendern on public.wochen_bestaetigungen
  as restrictive
  for update to authenticated
  using (
    not (select public.bestaetigung_stellvertretend_nur_app_an())
    or (select public.authorize('schreiben.bestaetigung'))
    or public.ist_eigener_name(namens_schluessel, mitarbeiter_id)
  )
  with check (
    not (select public.bestaetigung_stellvertretend_nur_app_an())
    or (select public.authorize('schreiben.bestaetigung'))
    or public.ist_eigener_name(namens_schluessel, mitarbeiter_id)
  );
