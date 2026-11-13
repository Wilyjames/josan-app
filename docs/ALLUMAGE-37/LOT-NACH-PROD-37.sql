-- ============================================================
--  ALLUMAGE APRÈS LA PROD DU 37 — M1.allumage, 13.11.2026 12:2xZ, décision M1 12:20Z.
--  M1 EXÉCUTE, STAGING D'ABORD, puis prod. Valeurs EIN exactes lues dans le code (an = schalterAn/=== "an" ; ein = smartSchalterAn/josanSchalterAn).
--  Bancs : rendu-37 (m1/rendu-37-1113 @e77a1fd87b, 21/21) et rendu-vorwarnung + E9 (m1/rendu-vorwarnung-1113 @6b651ecef4, 25/25), joués par nav37, 0 sortie.
--  HORS LOT : josan.vorwarnen (attend l'OK du propriétaire) ; josan.woher, zustaendig, handeln, deutsch_zuerst, arbzg_tor (pas jugés
--  au rendu) ; josan.lernen à part en ③b (attend son banc) ; 315 ; C6 ; 334 (fiche absente).
--  Croisé avec les lignes INTERDIT de registre/jetons.md : aucune.
-- ============================================================

-- ① SONDE AVANT (attendu : ∅ partout ; une clé déjà à sa valeur = DÉJÀ, on la retire du lot)
select 'ma:plan_nur_echter_storno' as k, coalesce((select value ->> 'ma:plan_nur_echter_storno' from public.app_config where key='read_from'),'∅') as wert, 'an' as ein;
select 'komm:anfragen_nur_mit_recht' as k, coalesce((select value ->> 'komm:anfragen_nur_mit_recht' from public.app_config where key='read_from'),'∅') as wert, 'an' as ein;
select 'smart.zwilling_woche' as k, coalesce((select value ->> 'smart.zwilling_woche' from public.app_config where key='read_from'),'∅') as wert, 'an' as ein;
select 'smart.ma_pastille' as k, coalesce((select value ->> 'smart.ma_pastille' from public.app_config where key='read_from'),'∅') as wert, 'ein' as ein;
select 'josan.ma_heute' as k, coalesce((select value ->> 'josan.ma_heute' from public.app_config where key='read_from'),'∅') as wert, 'ein' as ein;
select 'smart.morgen_abend' as k, coalesce((select value ->> 'smart.morgen_abend' from public.app_config where key='read_from'),'∅') as wert, 'ein' as ein;
select 'smart.kette_kompass' as k, coalesce((select value ->> 'smart.kette_kompass' from public.app_config where key='read_from'),'∅') as wert, 'an' as ein;
select 'smart.vorschau_kette' as k, coalesce((select value ->> 'smart.vorschau_kette' from public.app_config where key='read_from'),'∅') as wert, 'an' as ein;
select 'smart.staffelstab_lage' as k, coalesce((select value ->> 'smart.staffelstab_lage' from public.app_config where key='read_from'),'∅') as wert, 'ein' as ein;
select 'smart.radar_lage' as k, coalesce((select value ->> 'smart.radar_lage' from public.app_config where key='read_from'),'∅') as wert, 'ein' as ein;
select 'smart.ziele_44' as k, coalesce((select value ->> 'smart.ziele_44' from public.app_config where key='read_from'),'∅') as wert, 'ein' as ein;
select 'smart.dauerauftrag_server' as k, coalesce((select value ->> 'smart.dauerauftrag_server' from public.app_config where key='read_from'),'∅') as wert, 'ein' as ein;

-- ② ALLUMER — lot principal (10 clés), une seule écriture
update public.app_config set value = value || jsonb_build_object(
  'ma:plan_nur_echter_storno','an',
  'komm:anfragen_nur_mit_recht','an',
  'smart.zwilling_woche','an',
  'smart.ma_pastille','ein',
  'josan.ma_heute','ein',
  'smart.morgen_abend','ein',
  'smart.kette_kompass','an',
  'smart.vorschau_kette','an',
  'smart.staffelstab_lage','ein',
  'smart.radar_lage','ein'
) where key='read_from'
returning value->>'ma:plan_nur_echter_storno' as "ma:plan_nur_echter_storno", value->>'komm:anfragen_nur_mit_recht' as "komm:anfragen_nur_mit_recht", value->>'smart.zwilling_woche' as "smart.zwilling_woche", value->>'smart.ma_pastille' as "smart.ma_pastille", value->>'josan.ma_heute' as "josan.ma_heute", value->>'smart.morgen_abend' as "smart.morgen_abend", value->>'smart.kette_kompass' as "smart.kette_kompass", value->>'smart.vorschau_kette' as "smart.vorschau_kette", value->>'smart.staffelstab_lage' as "smart.staffelstab_lage", value->>'smart.radar_lage' as "smart.radar_lage";

-- ②b OPTION ACCEPTÉE par M1 12:22Z (vertes au même banc)
update public.app_config set value = value || jsonb_build_object('smart.ziele_44','ein', 'smart.dauerauftrag_server','ein') where key='read_from'
returning value->>'smart.ziele_44' as "smart.ziele_44", value->>'smart.dauerauftrag_server' as "smart.dauerauftrag_server";

-- ③b josan.lernen — LIGNE SÉPARÉE (M1 12:24Z) : seulement si le banc lernen-rendu-browser (m1/rendu-vorwarnung-1113) est VERT.
--     Les 3 RPC josan_rueckmeldung_* sont en prod (sonde M1 12:24Z).
select coalesce((select value ->> 'josan.lernen' from public.app_config where key='read_from'),'∅') as wert;   -- attendu ∅ (sinon DÉJÀ)
update public.app_config set value = value || jsonb_build_object('josan.lernen','ein') where key='read_from' returning value->>'josan.lernen' as wert;
-- retour : update public.app_config set value = value - 'josan.lernen' where key='read_from' returning coalesce(value->>'josan.lernen','∅') as wert;

-- ③ SONDE APRÈS : relancer ①, attendu = colonne ein ; puis err24.mjs staging ≤ 0,3 après 15 min.

-- ④ RETOUR (tout le lot, ordre sans importance : clés indépendantes)
update public.app_config set value = value - array['ma:plan_nur_echter_storno', 'komm:anfragen_nur_mit_recht', 'smart.zwilling_woche', 'smart.ma_pastille', 'josan.ma_heute', 'smart.morgen_abend', 'smart.kette_kompass', 'smart.vorschau_kette', 'smart.staffelstab_lage', 'smart.radar_lage']::text[] where key='read_from'
returning coalesce(value->>'ma:plan_nur_echter_storno','∅') as "ma:plan_nur_echter_storno", coalesce(value->>'komm:anfragen_nur_mit_recht','∅') as "komm:anfragen_nur_mit_recht", coalesce(value->>'smart.zwilling_woche','∅') as "smart.zwilling_woche", coalesce(value->>'smart.ma_pastille','∅') as "smart.ma_pastille", coalesce(value->>'josan.ma_heute','∅') as "josan.ma_heute", coalesce(value->>'smart.morgen_abend','∅') as "smart.morgen_abend", coalesce(value->>'smart.kette_kompass','∅') as "smart.kette_kompass", coalesce(value->>'smart.vorschau_kette','∅') as "smart.vorschau_kette", coalesce(value->>'smart.staffelstab_lage','∅') as "smart.staffelstab_lage", coalesce(value->>'smart.radar_lage','∅') as "smart.radar_lage";
-- ④b retour de l'option
update public.app_config set value = value - array['smart.ziele_44', 'smart.dauerauftrag_server']::text[] where key='read_from' returning coalesce(value->>'smart.ziele_44','∅') as "smart.ziele_44", coalesce(value->>'smart.dauerauftrag_server','∅') as "smart.dauerauftrag_server";

-- Qui perd quoi : seule 326 est de classe C (Teamleiter et QM perdent « LN prüfen » et « Bewerten » dans Team › Anfragen ; écrans LN et
-- Stellungnahme toujours lisibles, aucun droit serveur ne change). Les autres ajoutent une vue ou un style, sans rien retirer.

-- Détail par clé :
--   ma:plan_nur_echter_storno = an : 307 · rendu-37 v2 vert (nav37 …qfnk)
--   komm:anfragen_nur_mit_recht = an : 326 · rendu-37 v4 vert, (b) par la bande (…8dys) ; C : Teamleiter et QM perdent « LN prüfen » et « Bewerten »
--   smart.zwilling_woche = an : E9 · Plan, zwilling.woche (…duhj)
--   smart.ma_pastille = ein : E9 · MA heute, josan-knopf non muet (…duhj)
--   josan.ma_heute = ein : E9 · MA heute, assistent.vers (…duhj)
--   smart.morgen_abend = ein : E9 · Lage, heute-zuerst (…duhj)
--   smart.kette_kompass = an : E9 · Lage, ketten (…duhj)
--   smart.vorschau_kette = an : E9 · Lage, fristketten (…duhj)
--   smart.staffelstab_lage = ein : E9 · Lage, relais (…duhj)
--   smart.radar_lage = ein : E9 · Lage, radar + menu auditmappe (…duhj)
--   smart.ziele_44 = ein : E9 · feuille tactile Lage + Assistent, verte (…duhj) — Lage ET Assistent
--   smart.dauerauftrag_server = ein : E9 · Assistent › Heute, dauer.server, vert (…duhj) — hors Lage
