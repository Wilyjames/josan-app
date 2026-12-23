-- =============================================================================
-- 20261222180710 · K7 (compte 4, 23.12.2026) — LE LEITWERK : LES PETITES LECTURES D'UN MÊME INSTANT EN UNE DEMANDE
-- =============================================================================
-- CONSTAT (ordres 131, 133, 149 du Chef ; COORD2, 22:05) : à l'ouverture, le moteur du Leitwerk envoie une cinquantaine de petites lectures différentes
--   au même instant. Chacune est un aller-retour ; au téléphone, c'est lui qui coûte.
-- CE QUE CE FICHIER POSE : UNE fonction neuve, planspiel_buendel_lesen_1223(p_rufe jsonb), sur le modèle de team_buendel_lesen (20261111431000) et de
--   oeffnung_buendel_lesen (20261223632000). Elle joue des lectures qui existent déjà et rend, dans l'ordre, la réponse de chacune.
--   · SECURITY INVOKER : chaque lecture tourne avec les droits de l'appelant, RLS comprise, exactement comme seule. Aucun droit nouveau.
--   · Liste FERMÉE ci-dessous (59 lectures). Autre nom, ou un argument inconnu : 42883 pour cet appel seulement.
--   · Un bloc par appel : un refus n'emporte pas les autres. Après 2,5 s, les appels qui restent rendent « spaeter » : l'app les fait un par un,
--     avant que la limite du serveur n'arrête tout.
--   · { "ok": true, "d": <ce que l'API aurait rendu> } ou { "ok": false, "code", "message" }.
--   Rien n'est écrit par cette fonction. VOLATILE parce que quelques-unes de ces lectures le sont.
-- L'APP (planspielFassung/direkt/arbeiter/vorrat.js) l'essaie ; absente, refusée ou lente : chaque lecture part seule, comme aujourd'hui. Pas de clé neuve ;
--   planspiel:direkt_vorrat_aus_1223 = « an » l'arrête aussi.
-- INVERSE : supabase/rollback/20261222180710_planspiel_buendel_lesen_1223_inverse.sql
-- BANC : src/modules/planspielFassung/direkt/__tests__/buendel-pglite.test.js
-- =============================================================================
create or replace function public.planspiel_buendel_lesen_1223(p_rufe jsonb)
returns json
language plpgsql
volatile
security invoker
set search_path = ''
as $$
declare
  z jsonb;
  a jsonb;
  f text;
  erg json;
  aus json[] := '{}';
  st text; msg text;
  t0 timestamptz := clock_timestamp();
begin
  if jsonb_typeof(p_rufe) is distinct from 'array' or jsonb_array_length(p_rufe) > 20 then
    raise exception 'planspiel_buendel_lesen_1223: p_rufe (Liste, höchstens 20)' using errcode = '22023';
  end if;
  for z in select value from jsonb_array_elements(p_rufe) loop
    if clock_timestamp() - t0 > interval '2.5 seconds' then
      aus := aus || json_build_object('ok', false, 'code', 'spaeter', 'message', 'einzeln lesen');
      continue;
    end if;
    begin
      f := z ->> 'f';
      a := coalesce(z -> 'a', '{}'::jsonb);
      erg := null;
      if f = 'app_state_eigen_lesen' and a ?& array['p_key'] and a - 'p_key' = '{}'::jsonb then erg := to_json(public.app_state_eigen_lesen(p_key => a ->> 'p_key'));
      elsif f = 'app_state_lesbar' and a ?& array['p_key'] and a - 'p_key' = '{}'::jsonb then erg := to_json(public.app_state_lesbar(p_key => a ->> 'p_key'));
      elsif f = 'autopilot_stufen_lesen' and a = '{}'::jsonb then erg := to_json(public.autopilot_stufen_lesen());
      elsif f = 'client_fehler_uebersicht' and a ?& array['p_tage'] and a - 'p_tage' = '{}'::jsonb then select coalesce(json_agg(t), '[]'::json) into erg from public.client_fehler_uebersicht(p_tage => (a ->> 'p_tage')::int) t;
      elsif f = 'dispo_gruppe_lesen' and a ?& array['p_seit'] and a - 'p_seit' = '{}'::jsonb then erg := to_json(public.dispo_gruppe_lesen(p_seit => (a ->> 'p_seit')::timestamptz));
      elsif f = 'ma_status_lesen' and a ?& array['p_seit'] and a - 'p_seit' = '{}'::jsonb then erg := to_json(public.ma_status_lesen(p_seit => (a ->> 'p_seit')::date));
      elsif f = 'n3_ereignis_starts_lesen' and a = '{}'::jsonb then erg := to_json(public.n3_ereignis_starts_lesen());
      elsif f = 'netz_dossier_profil_lesen' and a ?& array['p_kette_id'] and a - 'p_kette_id' = '{}'::jsonb then erg := to_json(public.netz_dossier_profil_lesen(p_kette_id => a ->> 'p_kette_id'));
      elsif f = 'netz_eskalation_lesen' and a = '{}'::jsonb then erg := to_json(public.netz_eskalation_lesen());
      elsif f = 'netz_leitung_lesen' and a = '{}'::jsonb then erg := to_json(public.netz_leitung_lesen());
      elsif f = 'netz_messung' and a ?& array['p_tage'] and a - 'p_tage' = '{}'::jsonb then erg := to_json(public.netz_messung(p_tage => (a ->> 'p_tage')::int));
      elsif f = 'netz_profil_verteilung_lesen' and a = '{}'::jsonb then erg := to_json(public.netz_profil_verteilung_lesen());
      elsif f = 'netz_schritt_ende_lesen' and a = '{}'::jsonb then erg := to_json(public.netz_schritt_ende_lesen());
      elsif f = 'netz_signal_regler_waechter_tage' and a = '{}'::jsonb then erg := to_json(public.netz_signal_regler_waechter_tage());
      elsif f = 'netz_zwilling_verlauf' and a ?& array['p_tage'] and a - 'p_tage' = '{}'::jsonb then erg := to_json(public.netz_zwilling_verlauf(p_tage => (a ->> 'p_tage')::int));
      elsif f = 'planspiel_fassung_fakten' and a = '{}'::jsonb then erg := to_json(public.planspiel_fassung_fakten());
      elsif f = 'planspiel_gedaechtnis_zahlen' and a ?& array['p_montag'] and a - 'p_montag' = '{}'::jsonb then erg := to_json(public.planspiel_gedaechtnis_zahlen(p_montag => (a ->> 'p_montag')::date));
      elsif f = 'planspiel_kom_lesen' and a = '{}'::jsonb then erg := to_json(public.planspiel_kom_lesen());
      elsif f = 'planspiel_motoren_lesen_1223' and a = '{}'::jsonb then erg := to_json(public.planspiel_motoren_lesen_1223());
      elsif f = 'planspiel_regler_zahlen' and a = '{}'::jsonb then erg := to_json(public.planspiel_regler_zahlen());
      elsif f = 'planspiel_signale_zahlen' and a = '{}'::jsonb then erg := to_json(public.planspiel_signale_zahlen());
      elsif f = 'planspiel_tagesberichte_kurz_1223' and a ?& array['p_tage'] and a - 'p_tage' = '{}'::jsonb then erg := to_json(public.planspiel_tagesberichte_kurz_1223(p_tage => (a ->> 'p_tage')::int));
      elsif f = 'planspiel_zeit_lesen_1223' and a ?& array['p_bis'] and a - 'p_bis' = '{}'::jsonb then erg := to_json(public.planspiel_zeit_lesen_1223(p_bis => (a ->> 'p_bis')::date));
      elsif f = 'push_erreichbarkeit' and a = '{}'::jsonb then erg := to_json(public.push_erreichbarkeit());
      elsif f = 'smart_vorbereitungen_lesen' and a = '{}'::jsonb then erg := to_json(public.smart_vorbereitungen_lesen());
      elsif f = 'tagesbericht_ablaeufe_lesen' and a = '{}'::jsonb then erg := to_json(public.tagesbericht_ablaeufe_lesen());
      elsif f = 'tagesbericht_draehte_lesen' and a = '{}'::jsonb then erg := to_json(public.tagesbericht_draehte_lesen());
      elsif f = 'tagesbericht_konten_namen' and a = '{}'::jsonb then erg := to_json(public.tagesbericht_konten_namen());
      elsif f = 'tagesbericht_stamm_lesen' and a = '{}'::jsonb then erg := to_json(public.tagesbericht_stamm_lesen());
      elsif f = 'tagesbericht_stand' and a ?& array['p_von', 'p_bis'] and a - 'p_von' - 'p_bis' = '{}'::jsonb then erg := to_json(public.tagesbericht_stand(p_von => (a ->> 'p_von')::date, p_bis => (a ->> 'p_bis')::date));
      elsif f = 'tagesbericht_team' and a ?& array['p_von', 'p_bis'] and a - 'p_von' - 'p_bis' = '{}'::jsonb then erg := to_json(public.tagesbericht_team(p_von => (a ->> 'p_von')::date, p_bis => (a ->> 'p_bis')::date));
      elsif f = 'tagesbericht_vertretungsplan' and a ?& array['p_von', 'p_bis'] and a - 'p_von' - 'p_bis' = '{}'::jsonb then erg := to_json(public.tagesbericht_vertretungsplan(p_von => (a ->> 'p_von')::date, p_bis => (a ->> 'p_bis')::date));
      elsif f = 'team_alle_lesen' and a ?& array['p_seit'] and a - 'p_seit' = '{}'::jsonb then erg := to_json(public.team_alle_lesen(p_seit => (a ->> 'p_seit')::timestamptz));
      elsif f = 'v2_erinnerungen_zurueckgezogen' and a ?& array['p_von', 'p_bis'] and a - 'p_von' - 'p_bis' = '{}'::jsonb then select coalesce(json_agg(t), '[]'::json) into erg from public.v2_erinnerungen_zurueckgezogen(p_von => (a ->> 'p_von')::date, p_bis => (a ->> 'p_bis')::date) t;
      elsif f = 'v2_selbst_faelle' and a ?& array['p_tage'] and a - 'p_tage' = '{}'::jsonb then erg := to_json(public.v2_selbst_faelle(p_tage => (a ->> 'p_tage')::int));
      elsif f = 'v2_sichtbare_baustellen_1220' and a = '{}'::jsonb then erg := to_json(public.v2_sichtbare_baustellen_1220());
      elsif f = 'verbandbuch_lesen' and a = '{}'::jsonb then erg := to_json(public.verbandbuch_lesen());
      elsif f = 'zwilling_ablauf_stufen_lesen' and a = '{}'::jsonb then erg := to_json(public.zwilling_ablauf_stufen_lesen());
      elsif f = 'zwilling_auftraege_lesen' and a - 'p_status' = '{}'::jsonb then erg := to_json(public.zwilling_auftraege_lesen(p_status => case when jsonb_typeof(a -> 'p_status') = 'array' then array(select jsonb_array_elements_text(a -> 'p_status')) end));
      elsif f = 'zwilling_autonomie_lesen' and a = '{}'::jsonb then erg := to_json(public.zwilling_autonomie_lesen());
      elsif f = 'zwilling_buero_offen_lesen' and a = '{}'::jsonb then erg := to_json(public.zwilling_buero_offen_lesen());
      elsif f = 'zwilling_dossier_lesen' and a = '{}'::jsonb then erg := to_json(public.zwilling_dossier_lesen());
      elsif f = 'zwilling_ersatz_offene' and a = '{}'::jsonb then erg := to_json(public.zwilling_ersatz_offene());
      elsif f = 'zwilling_fakten_lesen' and a = '{}'::jsonb then erg := to_json(public.zwilling_fakten_lesen());
      elsif f = 'zwilling_fristen_wirksam' and a = '{}'::jsonb then erg := to_json(public.zwilling_fristen_wirksam());
      elsif f = 'zwilling_katalog_lesen' and a = '{}'::jsonb then erg := to_json(public.zwilling_katalog_lesen());
      elsif f = 'zwilling_katalog_stand' and a = '{}'::jsonb then erg := to_json(public.zwilling_katalog_stand());
      elsif f = 'zwilling_kette_woche_spanne' and a ?& array['p_wochen'] and a - 'p_wochen' = '{}'::jsonb then erg := to_json(public.zwilling_kette_woche_spanne(p_wochen => (a ->> 'p_wochen')::int));
      elsif f = 'zwilling_mein_zwilling_profil_lesen' and a = '{}'::jsonb then erg := to_json(public.zwilling_mein_zwilling_profil_lesen());
      elsif f = 'zwilling_messung_lesen' and a ?& array['p_profil'] and a - 'p_profil' = '{}'::jsonb then erg := to_json(public.zwilling_messung_lesen(p_profil => a ->> 'p_profil'));
      elsif f = 'zwilling_profilziel_soll_lesen' and a = '{}'::jsonb then erg := to_json(public.zwilling_profilziel_soll_lesen());
      elsif f = 'zwilling_regler_lesen' and a = '{}'::jsonb then erg := to_json(public.zwilling_regler_lesen());
      elsif f = 'zwilling_schutz_regler_lesen' and a = '{}'::jsonb then erg := to_json(public.zwilling_schutz_regler_lesen());
      elsif f = 'zwilling_selbststaendigkeit_lesen' and a = '{}'::jsonb then erg := to_json(public.zwilling_selbststaendigkeit_lesen());
      elsif f = 'zwilling_soll_lesen' and a = '{}'::jsonb then erg := to_json(public.zwilling_soll_lesen());
      elsif f = 'zwilling_stufe5_lesen' and a = '{}'::jsonb then erg := to_json(public.zwilling_stufe5_lesen());
      elsif f = 'zwilling_traeger_lesen' and a = '{}'::jsonb then erg := to_json(public.zwilling_traeger_lesen());
      elsif f = 'zwilling_vertretung_bis_lesen' and a = '{}'::jsonb then erg := to_json(public.zwilling_vertretung_bis_lesen());
      elsif f = 'zwilling_vorausblick_fakten' and a ?& array['p_wochen'] and a - 'p_wochen' = '{}'::jsonb then erg := to_json(public.zwilling_vorausblick_fakten(p_wochen => (a ->> 'p_wochen')::int));
      else raise exception 'planspiel_buendel_lesen_1223: % nicht in der Liste', coalesce(f, '?') using errcode = '42883';
      end if;
      aus := aus || json_build_object('ok', true, 'd', erg);
    exception when others then
      get stacked diagnostics st = returned_sqlstate, msg = message_text;
      aus := aus || json_build_object('ok', false, 'code', st, 'message', msg);
    end;
  end loop;
  return coalesce(array_to_json(aus), '[]'::json);
end
$$;

comment on function public.planspiel_buendel_lesen_1223(jsonb) is
  'K7 23.12.2026 : die kleinen Lesungen des Leitwerks in einer Anfrage (geschlossene Liste, Rechte des Aufrufers, ein Block je Lesung).';
revoke all on function public.planspiel_buendel_lesen_1223(jsonb) from public, anon;
grant execute on function public.planspiel_buendel_lesen_1223(jsonb) to authenticated, service_role;
