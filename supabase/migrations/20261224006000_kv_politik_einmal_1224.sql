-- =============================================================================
-- 20261224006000 · SRV2 (24.12.2026, compte 4), audit V6 — LES TABLES MIROIRS JUGENT LE DROIT UNE FOIS PAR CLÉ, PLUS UNE FOIS PAR LIGNE.
-- ÉCRITE SEULEMENT : COORD la pose. AUCUN DROIT NE CHANGE.
--
-- CONSTAT : la règle de lecture de 25 tables miroirs est « app_state_lesbar(quelle) ». PostgreSQL l'appelle pour chaque ligne, avec à chaque fois la
--   même clé : 1 290 messages, 1 290 fois la même question, 455 ms au banc. Neuf petites tables font pareil avec un droit qui ne dépend pas de la ligne.
--   Aucun écran ne lit aujourd'hui ces miroirs en direct (les portes du serveur répondent) : c'est un piège retiré, pas une lenteur visible.
-- CORRECTIF : la même fonction, avec la même clé, demandée une fois par lecture (455 → 4 ms) ; toute autre clé (démo, fils de discussion, clé future)
--   garde le chemin d'hier, ligne par ligne. Les droits d'écriture (WITH CHECK) ne sont pas touchés.
-- GARDE : si une règle n'est pas celle attendue, la migration s'arrête et rien ne change. Rejouable.
-- INVERSE : supabase/rollback/20261224006000_kv_politik_einmal_1224_inverse.sql
-- BANC : src/__tests__/audit-serveur-1224/kv-politik-einmal-pglite.test.js
-- =============================================================================
do $do$
declare
  r record; v_ist text; v_soll text; v_name text;
begin
  for r in select * from (values
    ('anschlag_kv_eintraege', '{state:anschlaege,state:anschlag_lesungen,state:brett,state:brettack}'),
    ('antraege_kv_eintraege', '{state:antraege,state:sonstige_antraege}'),
    ('baustellen_kv_hinweise', '{state:hinweise}'),
    ('bestaetigung_kv_eintraege', '{state:conf,state:conf2}'),
    ('bestaetigung_kv_rueckmeldungen', '{state:warueck}'),
    ('chat_kv_nachrichten', '{state:dispomsgs,state:msgs}'),
    ('durchfuehrung_kv_eintraege', '{state:anwesen,state:durchfuehrung}'),
    ('fahrgemeinschaft_kv_eintraege', '{state:fahrgemeinschaft,state:fahrgemeinschaft_papierkorb,state:fahrgemeinschaft_probleme,state:fahrgemeinschaft_regeln,state:fahrgemeinschaft_vorschlaege,state:fahrgemeinschaften}'),
    ('fuhrpark_kv_eintraege', '{state:fuhrpark}'),
    ('kanal_kv_eintraege', '{state:chatindex,state:lnklaerung,state:sakrakanal}'),
    ('kaskade_kv_eintraege', '{state:kaskade_journal}'),
    ('koordination_kv_eintraege', '{state:koordination}'),
    ('kraftstoff_kv_eintraege', '{state:fuelreq,state:tankbelegzuordnung}'),
    ('lohn_kv_eintraege', '{state:azkeinstellungen,state:azkkorrektur,state:buero,state:bueroabschluss,state:buerokonfig,state:lohn,state:lohnexporte,state:lohnfreigabe,state:lohnkonditionen,state:lohnsonderfall,state:nachweis}'),
    ('lohnkosten_kv_perioden', '{state:lohnkosten}'),
    ('lohnsatz_kv_eintraege', '{state:lohnsaetze}'),
    ('ma_kv_qualis', '{state:qualis}'),
    ('material_kv_eintraege', '{state:material}'),
    ('monatsabschluss_kv_eintraege', '{state:monatsabschluss}'),
    ('notation_kv_eintraege', '{state:notation}'),
    ('personalakte_kv_dokumente', '{state:personalakte}'),
    ('plan_kv_index', '{plan:index}'),
    ('planung_kv_eintraege', '{state:aufgabenerinnerung,state:aufgabenerinnerung-zurueck,state:distanzmatrix,state:finanzen,state:ketten,state:lehren,state:planungsfaelle,state:smart-bilanz,state:steuerfaelle}'),
    ('rest_kv_eintraege', '{app:ui,state:abschluss,state:admin_reset_audit,state:baustelle_delete_audit,state:erloeszuordnung,state:showroom,state:woerterbuch}'),
    ('sentinelle_kv_eintraege', '{state:sentinelle}')
  ) w(t, k) loop
    if to_regclass('public.' || r.t) is null then raise notice '20261224006000 : % fehlt, nichts zu tun', r.t; continue; end if;
    v_name := r.t || '_lesen';
    select pg_get_expr(p.polqual, p.polrelid) into v_ist from pg_catalog.pg_policy p
     where p.polrelid = to_regclass('public.' || r.t) and p.polname = v_name and p.polcmd = 'r' and p.polpermissive;
    if position('CASE quelle' in v_ist) > 0 then continue; end if;   -- schon gestellt
    if v_ist is null or replace(v_ist, 'public.', '') is distinct from 'app_state_lesbar(quelle)' then
      raise exception '20261224006000 : die Regel von % ist nicht die erwartete (%), nichts geändert', r.t, coalesce(v_ist, 'fehlt');
    end if;
    select 'case quelle ' || string_agg(format('when %L then (select public.app_state_lesbar(%L))', k, k), ' ' order by k) || ' else public.app_state_lesbar(quelle) end'
      into v_soll from unnest(r.k::text[]) k;
    execute format('alter policy %I on public.%I using (%s)', v_name, r.t, v_soll);
  end loop;
end
$do$;

do $do$
declare
  r record; v_ist text; v_neu text;
begin
  for r in select * from (values
    ('arbzg_ausnahmen', 'arbzg_ausnahmen_lesen', $q$(hat_recht('sonder.arbzg_ausnahme'::text) OR hat_recht('sonder.vollzugriff'::text))$q$,
     $q$(select public.hat_recht('sonder.arbzg_ausnahme') or public.hat_recht('sonder.vollzugriff'))$q$,
     $q$( SELECT (hat_recht('sonder.arbzg_ausnahme'::text) OR hat_recht('sonder.vollzugriff'::text)))$q$),
    ('vertrag_kontingent_freigaben', 'vertrag_kontingent_freigaben_lesen', $q$(app_state_drole() IS NOT NULL)$q$,
     $q$(select public.app_state_drole()) is not null$q$,
     $q$(( SELECT app_state_drole() AS app_state_drole) IS NOT NULL)$q$),
    ('n3_prognose_ist', 'n3_prognose_ist_lesen', $q$n3_prognose_ist_darf()$q$,
     $q$(select public.n3_prognose_ist_darf())$q$,
     $q$( SELECT n3_prognose_ist_darf() AS n3_prognose_ist_darf)$q$),
    ('v2_signal_marken', 'v2_signal_marken_lesen', $q$(hat_recht('ansicht.plan'::text) AND v2_signal_profil_meins(profil))$q$,
     $q$(select public.hat_recht('ansicht.plan')) and public.v2_signal_profil_meins(profil)$q$,
     $q$(( SELECT hat_recht('ansicht.plan'::text) AS hat_recht) AND v2_signal_profil_meins(profil))$q$),
    ('v2_lektion', 'v2_lektion_lesen', $q$(v2_lernen_an() AND hat_recht('ansicht.plan'::text))$q$,
     $q$(select public.v2_lernen_an() and public.hat_recht('ansicht.plan'))$q$,
     $q$( SELECT (v2_lernen_an() AND hat_recht('ansicht.plan'::text)))$q$),
    ('v2_pilot_passage_validierung', 'v2_pilot_passage_lesen', $q$v2_pilot_passage_sieht()$q$,
     $q$(select public.v2_pilot_passage_sieht())$q$,
     $q$( SELECT v2_pilot_passage_sieht() AS v2_pilot_passage_sieht)$q$),
    ('v2_baustelle_sicht_1220', 'v2_baustelle_sicht_1220_lesen', $q$((user_id = auth.uid()) OR hat_recht('rechte.write'::text))$q$,
     $q$user_id = (select auth.uid()) or (select public.hat_recht('rechte.write'))$q$,
     $q$((user_id = ( SELECT auth.uid() AS uid)) OR ( SELECT hat_recht('rechte.write'::text) AS hat_recht))$q$),
    ('v2_baustelle_sicht_1220', 'v2_baustelle_sicht_1220_schreiben', $q$hat_recht('rechte.write'::text)$q$,
     $q$(select public.hat_recht('rechte.write'))$q$,
     $q$( SELECT hat_recht('rechte.write'::text) AS hat_recht)$q$),
    ('projekt_auftrag', 'projekt_auftrag_select', $q$(konzept_auftrag_daten_an() AND ( SELECT authorize('projekte.select'::text) AS authorize))$q$,
     $q$(select public.konzept_auftrag_daten_an()) and (select public.authorize('projekte.select'))$q$,
     $q$(( SELECT konzept_auftrag_daten_an() AS konzept_auftrag_daten_an) AND ( SELECT authorize('projekte.select'::text) AS authorize))$q$),
    ('projekt_auftrag', 'projekt_auftrag_schreiben', $q$(konzept_auftrag_daten_an() AND ( SELECT authorize('projekte.write'::text) AS authorize))$q$,
     $q$(select public.konzept_auftrag_daten_an()) and (select public.authorize('projekte.write'))$q$,
     $q$(( SELECT konzept_auftrag_daten_an() AS konzept_auftrag_daten_an) AND ( SELECT authorize('projekte.write'::text) AS authorize))$q$),
    ('v2_los_stand', 'v2_los_stand_lesen', $q$(konzept_auftrag_daten_an() AND konzept_los_entscheider())$q$,
     $q$(select public.konzept_auftrag_daten_an() and public.konzept_los_entscheider())$q$,
     $q$( SELECT (konzept_auftrag_daten_an() AND konzept_los_entscheider()))$q$),
    ('v2_los_stand', 'v2_los_stand_setzen', $q$(konzept_auftrag_daten_an() AND konzept_los_entscheider())$q$,
     $q$(select public.konzept_auftrag_daten_an() and public.konzept_los_entscheider())$q$,
     $q$( SELECT (konzept_auftrag_daten_an() AND konzept_los_entscheider()))$q$)
  ) w(t, n, alt, neu, fertig) loop
    if to_regclass('public.' || r.t) is null then raise notice '20261224006000 : % fehlt, nichts zu tun', r.t; continue; end if;
    select replace(pg_get_expr(p.polqual, p.polrelid), 'public.', '') into v_ist from pg_catalog.pg_policy p where p.polrelid = to_regclass('public.' || r.t) and p.polname = r.n and p.polpermissive;
    if v_ist is distinct from r.alt then
      if v_ist = replace(r.fertig, E'\r', '') then continue; end if;   -- schon gestellt
      raise exception '20261224006000 : die Regel % von % ist nicht die erwartete (%), nichts geändert', r.n, r.t, coalesce(v_ist, 'fehlt');
    end if;
    execute format('alter policy %I on public.%I using (%s)', r.n, r.t, r.neu);
  end loop;
end
$do$;
