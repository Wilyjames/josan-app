-- ============================================================
-- HF2 · Q1 chantier ③ #9 (13.12.2026) — des cloches de plus routées par leur ligne du catalogue
-- ADDITIF : des rattachements « glocke » neufs dans zwilling_anker (aucune ligne existante touchée, aucune table neuve,
-- aucune fonction redéfinie). zwilling_glocke_ziele (20261213110000) ne rend des destinataires que pour une ligne
-- rattachée « glocke » et « sicher » : ces lignes deviennent demandables. Le client ne les demande que sous la clé
-- zwilling:q1_konzept_1213 (src/modules/zwillingRegler/q1Konzept/glockeAnker.js, Q1_GLOCKE_ANKER — mêmes paires) ;
-- clé AUS : aucun appel ne les nomme, rien ne change. Droits : la table reste fermée à tout appel direct (RLS, revoke de
-- 20261213030000) ; seules les fonctions security definer existantes la lisent.
-- Écartés : paie, absences, santé, Kraftstoff, cloches adressées à la personne seule, lignes du profil Lohn.
-- Inverse : supabase/rollback/20261213740100_zwilling_q1_glocke_anker_inverse.sql (n'efface rien).
-- ============================================================
insert into public.zwilling_anker (art, element, katalog_id, sicher, notiz)
select a ->> 'art', a ->> 'element', a ->> 'id', coalesce((a ->> 'sicher')::boolean, true), coalesce(a ->> 'notiz', '')
  from jsonb_array_elements($q1glocke$
[{"art": "glocke", "element": "bericht_anlage_nachgereicht", "id": "9f1ae31118", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "bericht_gelesen", "id": "9f1ae31118", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "dokument_unterschrieben_zurueck", "id": "feb880dfda", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "einsatz_freigabe_abgelehnt", "id": "8823095b87", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "einsatz_freigabe_angefordert", "id": "afdc63859b", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "einsatz_freigabe_freigegeben", "id": "8823095b87", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "fahrgemeinschaft_bestaetigt", "id": "1553f994dc", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "fahrgemeinschaft_bestaetigung_aufgehoben", "id": "1553f994dc", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "fahrgemeinschaft_empfang", "id": "03d6b53c90", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "fahrgemeinschaft_fahrer_ausgefallen", "id": "1553f994dc", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "fahrgemeinschaft_geaendert", "id": "1553f994dc", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "fahrgemeinschaft_passagier_offen", "id": "d336bd5be5", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "fahrgemeinschaft_sonstiges", "id": "d336bd5be5", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "fahrgemeinschaft_vorschlag", "id": "2a32f01f13", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "fz_ohne_uebergabe", "id": "5f7ca88583", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "fz_protokoll", "id": "53ab44e270", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "ln_erwartung_bestaetigt", "id": "fe89b54d25", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "ln_erwartung_zurueckgenommen", "id": "fe89b54d25", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "ln_kw_geoeffnet", "id": "fe89b54d25", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "ln_kw_geschlossen", "id": "fe89b54d25", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "material_geplant", "id": "2f5c51e962", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "material_mitgenommen", "id": "0938aa84b5", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "material_offen_nach_austritt", "id": "b0f6d8ff12", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "material_uebergabe_abgelehnt", "id": "bca6fe319f", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "material_uebergabe_teilweise", "id": "bca6fe319f", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "material_verbrauch_zurueckgenommen", "id": "ab221db4da", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "material_verlust_verschuldet", "id": "8fb1808b71", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "qm_nachfass", "id": "c1fc0e2d44", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "recht_geaendert", "id": "d1d567d97b", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "statistik_daten_unvollstaendig", "id": "fc53a8071f", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "statistik_erloes_offen", "id": "fc53a8071f", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "statistik_prognose_rot", "id": "fc53a8071f", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "statistik_rot_ohne_entscheidung", "id": "fc53a8071f", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "statistik_stunden_ohne_ln", "id": "fc53a8071f", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "stellungnahme_beantwortet", "id": "a5663f17fc", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "unterkunft_belegung_beendet", "id": "06a74c1bf0", "sicher": true, "notiz": "HF2 Q1 #9"},
{"art": "glocke", "element": "unterkunft_pruefung_kandidat", "id": "27fdf05202", "sicher": true, "notiz": "HF2 Q1 #9"}]
$q1glocke$::jsonb) a
 where exists (select 1 from public.zwilling_katalog k where k.id = a ->> 'id')
on conflict (art, element) do nothing;
