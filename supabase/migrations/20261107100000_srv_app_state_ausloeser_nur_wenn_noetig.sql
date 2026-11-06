-- =============================================================================
-- SRV-APP-STATE-DECLENCHEURS (LAUF 4, point 9 de lenteur) — LES DÉCLENCHEURS DE
-- app_state NE TRAVAILLENT QUE QUAND C'EST UTILE.
-- =============================================================================
-- CONSTAT (inventaire pglite, base a1f95e4a4 + hygiène 150300-150330) :
--  53 déclencheurs sur app_state. À chaque écriture de N'IMPORTE QUELLE clé,
--  PostgreSQL appelle des fonctions plpgsql qui ressortent à leur 1re ligne :
--   · 6 gardes dont la WHEN est « tout sauf state:eventlog% » alors qu'elles
--     ne jugent qu'UNE clé (app_state_grundschluessel(key) = X, le préfixe demo:
--     seul est ôté) ;
--   · 3 gardes sans WHEN qui sortent sans JWT ou sous service_role ;
--   · la quittance d'écriture, sans WHEN, qui sort sans l'en-tête x-schreib-intent.
--  Fiche : docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/SRV-APP-STATE-DECLENCHEURS.md.
--
-- WAS (même sémantique, la WHEN est la 1re sortie de la fonction, recopiée) :
--  A · WHEN sur la clé réelle (X ou demo:X) :
--      app_state_override_trg, app_state_schreibrechte_garde_trg (app:stammdaten),
--      trg_10_dokumentregel_wache (app:stammdaten exacte : la fonction compare
--      new.key, sans grundschluessel), trg_15_app_state_ma_tausch
--      (state:sonstige_antraege), trg_15z_app_state_ist_pruefung (state:ist),
--      trg_18_app_state_material_code (state:material).
--  B · WHEN « JWT présent et pas service_role » : trg_15_app_state_ma_eigene
--      (1re sortie d'app_state_ma_sitzung), trg_16_app_state_teilrecht,
--      trg_17_app_state_feldprojektion. Le nullif rend l'expression sûre quel
--      que soit l'ordre d'évaluation ; des claims non JSON lèvent la MÊME erreur
--      qu'avant (le cast est le même). La WHEN n'appelle aucune fonction révoquée
--      (une WHEN s'évalue avec les droits de l'écrivain). Aucune clé n'est
--      filtrée : une écriture d'un MA (state:conf2, state:conf…) passe toujours
--      dans app_state_ma_eigene_garde (corps : lot B.ps01, non touché ici).
--  C · trg_97_schreib_quittung : WHEN sur la présence de x-schreib-intent dans
--      request.headers (1re sortie de schreib_quittung_setzen).
--
-- NICHT GEÄNDERT : trg_17_app_state_vorschuss. Sa fonction caste les claims AVANT
--  de lire la clé : une WHEN sur la clé ferait passer, avec des claims non JSON,
--  une écriture qui levait une erreur. Gain trop petit pour un écart de sémantique.
--  Les 42 autres déclencheurs, AUCUN corps de fonction (décision B : WHEN seulement ;
--  l'ordre des sorties de app_state_listen_papierkorb reste une piste), aucun droit,
--  aucune donnée. Pas de fusion : les paires x / x_weg existent parce qu'une WHEN
--  ne lit pas new en DELETE ; les fusionner ne retire aucun appel.
-- CONTRÔLE : après pose, total 53, par instruction 1, avec WHEN 50 (46 + 4).
--  Le K1 du contrôle 07.11 (coord/hygiene-controle) attend 46 : à lire en conséquence.
-- PROBE : dokumente_probe_wachen_angleichen() rejouée à la fin (copie LOT B des
--  BEFORE UPDATE, contrôlée par dokumente_probe_paritaet).
-- REJOUABLE : chaque déclencheur n'est refait que S'IL EXISTE (une base sans sa
--  migration d'origine reste sans lui : les bancs « rouge sans X » le demandent) ;
--  rejouée deux fois : même résultat.
-- ROLLBACK : rejouer les create trigger d'origine (sans WHEN pour 8, 12, 14, 48 ;
--  « new.key not like 'state:eventlog%' and new.key not like
--  'demo:state:eventlog%' » pour les six A).
-- Banc : src/__tests__/srv-app-state-declencheurs/ausloeser-nur-wenn-noetig-pglite.test.js
-- =============================================================================

-- A ---------------------------------------------------------------------------
do $do$ begin
  if exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'app_state_override_trg' and not tgisinternal) then
    drop trigger app_state_override_trg on public.app_state;
    create trigger app_state_override_trg
      after insert or update on public.app_state
      for each row
      when (new.key in ('app:stammdaten', 'demo:app:stammdaten'))
      execute function public.app_state_override_uebernehmen();
  end if;
end $do$;

do $do$ begin
  if exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'app_state_schreibrechte_garde_trg' and not tgisinternal) then
    drop trigger app_state_schreibrechte_garde_trg on public.app_state;
    create trigger app_state_schreibrechte_garde_trg
      before insert or update on public.app_state
      for each row
      when (new.key in ('app:stammdaten', 'demo:app:stammdaten'))
      execute function public.app_state_schreibrechte_garde();
  end if;
end $do$;

do $do$ begin
  if exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_10_dokumentregel_wache' and not tgisinternal) then
    drop trigger trg_10_dokumentregel_wache on public.app_state;
    create trigger trg_10_dokumentregel_wache
      before insert or update on public.app_state
      for each row
      when (new.key = 'app:stammdaten')
      execute function public.app_state_dokumentregel_wache();
  end if;
end $do$;

do $do$ begin
  if exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_15_app_state_ma_tausch' and not tgisinternal) then
    drop trigger trg_15_app_state_ma_tausch on public.app_state;
    create trigger trg_15_app_state_ma_tausch
      before insert or update on public.app_state
      for each row
      when (new.key in ('state:sonstige_antraege', 'demo:state:sonstige_antraege'))
      execute function public.app_state_ma_tausch_garde();
  end if;
end $do$;

do $do$ begin
  if exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_15z_app_state_ist_pruefung' and not tgisinternal) then
    drop trigger trg_15z_app_state_ist_pruefung on public.app_state;
    create trigger trg_15z_app_state_ist_pruefung
      before insert or update on public.app_state
      for each row
      when (new.key in ('state:ist', 'demo:state:ist'))
      execute function public.app_state_ist_pruefung_garde();
  end if;
end $do$;

do $do$ begin
  if exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_18_app_state_material_code' and not tgisinternal) then
    drop trigger trg_18_app_state_material_code on public.app_state;
    create trigger trg_18_app_state_material_code
      before insert or update on public.app_state
      for each row
      when (new.key in ('state:material', 'demo:state:material'))
      execute function public.app_state_material_code_garde();
  end if;
end $do$;

-- B ---------------------------------------------------------------------------
do $do$ begin
  if exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_15_app_state_ma_eigene' and not tgisinternal) then
    drop trigger trg_15_app_state_ma_eigene on public.app_state;
    create trigger trg_15_app_state_ma_eigene
      before insert or update on public.app_state
      for each row
      when (coalesce(current_setting('request.jwt.claims', true), '') <> ''
            and coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') <> 'service_role')
      execute function public.app_state_ma_eigene_garde();
  end if;
end $do$;

do $do$ begin
  if exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_16_app_state_teilrecht' and not tgisinternal) then
    drop trigger trg_16_app_state_teilrecht on public.app_state;
    create trigger trg_16_app_state_teilrecht
      before insert or update on public.app_state
      for each row
      when (coalesce(current_setting('request.jwt.claims', true), '') <> ''
            and coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') <> 'service_role')
      execute function public.app_state_teilrecht_garde();
  end if;
end $do$;

do $do$ begin
  if exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_17_app_state_feldprojektion' and not tgisinternal) then
    drop trigger trg_17_app_state_feldprojektion on public.app_state;
    create trigger trg_17_app_state_feldprojektion
      before insert or update on public.app_state
      for each row
      when (coalesce(current_setting('request.jwt.claims', true), '') <> ''
            and coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') <> 'service_role')
      execute function public.app_state_feldprojektion_garde();
  end if;
end $do$;

-- C ---------------------------------------------------------------------------
do $do$ begin
  if exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_97_schreib_quittung' and not tgisinternal) then
    drop trigger trg_97_schreib_quittung on public.app_state;
    create trigger trg_97_schreib_quittung
      after insert or update on public.app_state
      for each row
      when (strpos(coalesce(current_setting('request.headers', true), ''), 'x-schreib-intent') > 0)
      execute function public.schreib_quittung_setzen();
  end if;
end $do$;

-- La Probe des Wachen (LOT B, dokumente_wache_probe) trägt eine Kopie der
-- BEFORE-UPDATE-Auslöser von app_state : sie folgt den neuen WHEN (wie
-- 20261104095000), sonst meldet dokumente_probe_paritaet() « fehlt/zuviel ».
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
