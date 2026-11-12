-- =============================================================================
-- LOT A — 7 SONDES, une par clé (M2.t-serveur, 12.11.2026). Source des clés : récap josan-f5,
-- m2/schalter-recap-1112 @f4ab4af129 (docs/schalter/LOT-A-JOUER-1112.md). La 8e clé
-- (kraftstoff:geld_einsatzleitung_maske) est BLOQUÉE et n'est pas ici ; la porte e42_40 non plus.
--
-- CHAQUE SONDE : un SELECT en LECTURE SEULE (à jouer dans « begin read only; … rollback; »), qui ne
-- rend que des nombres ou des booléens (aucun nom, aucune paie). Ligne (cle, mesure, valeur).
-- À jouer AVANT l'allumage, puis APRÈS (≥ 5 min : le client relit read_from toutes les 5 minutes ;
-- le serveur lit la valeur à chaque requête). Staging d'abord, prod ensuite, par A.
-- « a_schalter » = la valeur stockée ; « b_serveur » = ce que la fonction du serveur en lit.
-- =============================================================================

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. chat:tabellen_schutz   VALEUR EXACTE : "an"
-- ─────────────────────────────────────────────────────────────────────────────
begin read only;
select 'chat:tabellen_schutz' as cle, 'a_schalter' as mesure, coalesce((select value ->> 'chat:tabellen_schutz' from public.app_config where key = 'read_from'), '(absent)') as valeur
union all select 'chat:tabellen_schutz', 'b_serveur_an',            public.komm_schalter_an('chat:tabellen_schutz')::text
union all select 'chat:tabellen_schutz', 'c_nachrichten',           (select count(*) from public.nachrichten)::text
union all select 'chat:tabellen_schutz', 'd_zurueckgezogen',        (select count(*) from public.nachrichten where zurueckgezogen)::text
union all select 'chat:tabellen_schutz', 'e_teilnehmer_zeilen',     (select count(*) from public.konversation_teilnehmer)::text
union all select 'chat:tabellen_schutz', 'f_post_empfaenger_zeilen', (select count(*) from public.interne_post_empfaenger)::text;
rollback;
-- ATTENDU AVANT : a = (absent) ; b = false. APRÈS : a = an ; b = true.
-- c à f : ne font que suivre l'usage normal (nouveaux messages / lectures) ; aucune ligne n'est réécrite par l'allumage.
-- RETOUR : update public.app_config set value = value - 'chat:tabellen_schutz' where key = 'read_from';

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. dispo:nachricht_grenze   VALEUR EXACTE : "an"
-- ─────────────────────────────────────────────────────────────────────────────
begin read only;
with m as (
  select e from public.app_state a,
         jsonb_array_elements(case when jsonb_typeof(nullif(btrim(a.value), '')::jsonb) = 'array' then a.value::jsonb else '[]'::jsonb end) e
   where a.key = 'state:dispomsgs'
)
select 'dispo:nachricht_grenze' as cle, 'a_schalter' as mesure, coalesce((select value ->> 'dispo:nachricht_grenze' from public.app_config where key = 'read_from'), '(absent)') as valeur
union all select 'dispo:nachricht_grenze', 'b_serveur_an', public.dispo_nachricht_grenze_an()::text
union all select 'dispo:nachricht_grenze', 'c_nachrichten', (select count(*) from m)::text
union all select 'dispo:nachricht_grenze', 'd_waeren_abgelehnt', (select count(*) from m where
    octet_length(e::text) > 65536
 or (jsonb_typeof(e -> 'to') = 'array' and jsonb_array_length(e -> 'to') > 200)
 or (jsonb_typeof(e -> 'toIds') = 'array' and jsonb_array_length(e -> 'toIds') > 200)
 or (e ->> 'ts' ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}' and (e ->> 'ts')::timestamptz > now() + interval '10 minutes'))::text;
rollback;
-- ATTENDU AVANT : a = (absent) ; b = false ; d = 0 (si d > 0 : NE PAS allumer, le dire à M2).
-- APRÈS : a = an ; b = true ; c suit l'usage ; d = 0 (la règle ne vise que les envois futurs).
-- RETOUR : update public.app_config set value = value - 'dispo:nachricht_grenze' where key = 'read_from';

-- ─────────────────────────────────────────────────────────────────────────────
-- 3. sakra:schreiben_fest   VALEUR EXACTE : "an"
-- ─────────────────────────────────────────────────────────────────────────────
begin read only;
select 'sakra:schreiben_fest' as cle, 'a_schalter' as mesure, coalesce((select value ->> 'sakra:schreiben_fest' from public.app_config where key = 'read_from'), '(absent)') as valeur
union all select 'sakra:schreiben_fest', 'b_serveur_an', public.sakra_schreiben_fest_an()::text
union all select 'sakra:schreiben_fest', 'c_nachrichten', (select count(*) from public.sakra_kanal_nachrichten)::text
union all select 'sakra:schreiben_fest', 'd_gepinnt',     (select count(*) from public.sakra_kanal_nachrichten where gepinnt)::text
union all select 'sakra:schreiben_fest', 'e_lesungen',    (select count(*) from public.sakra_kanal_lesungen)::text;
rollback;
-- ATTENDU AVANT : a = (absent) ; b = false. APRÈS : a = an ; b = true.
-- c, d, e : identiques hors usage normal (aucune ligne existante n'est touchée ; seules les créations futures sont jugées).
-- RETOUR : update public.app_config set value = value - 'sakra:schreiben_fest' where key = 'read_from';

-- ─────────────────────────────────────────────────────────────────────────────
-- 4. material:uebergabe_tuer   VALEUR EXACTE : "an"
-- ─────────────────────────────────────────────────────────────────────────────
begin read only;
select 'material:uebergabe_tuer' as cle, 'a_schalter' as mesure, coalesce((select value ->> 'material:uebergabe_tuer' from public.app_config where key = 'read_from'), '(absent)') as valeur
union all select 'material:uebergabe_tuer', 'b_tuer_da', (to_regprocedure('public.material_uebergabe_beantworten(text, jsonb, jsonb, jsonb)') is not null)::text
union all select 'material:uebergabe_tuer', 'c_authenticated_darf', coalesce(has_function_privilege('authenticated', to_regprocedure('public.material_uebergabe_beantworten(text, jsonb, jsonb, jsonb)'), 'execute'), false)::text
union all select 'material:uebergabe_tuer', 'd_anon_darf',          coalesce(has_function_privilege('anon', to_regprocedure('public.material_uebergabe_beantworten(text, jsonb, jsonb, jsonb)'), 'execute'), false)::text
union all select 'material:uebergabe_tuer', 'e_material_schluessel', (select count(*) from public.app_state where public.app_state_grundschluessel(key) = 'state:material')::text;
rollback;
-- ATTENDU AVANT ET APRÈS : b = true ; c = true ; d = false (sinon NE PAS allumer) ; e inchangé.
-- AVANT : a = (absent). APRÈS : a = an. (C'est le CLIENT qui lit la clé : il appelle la porte dans les 5 min.)
-- RETOUR : update public.app_config set value = value - 'material:uebergabe_tuer' where key = 'read_from';

-- ─────────────────────────────────────────────────────────────────────────────
-- 5. kraftstoff:server_eingang   VALEUR EXACTE : "an"
-- ─────────────────────────────────────────────────────────────────────────────
begin read only;
with an as (
  select e from public.app_state a,
         jsonb_array_elements(case when jsonb_typeof(nullif(btrim(a.value), '')::jsonb -> 'anfragen') = 'array' then a.value::jsonb -> 'anfragen' else '[]'::jsonb end) e
   where public.app_state_grundschluessel(a.key) = 'state:fuelreq'
)
select 'kraftstoff:server_eingang' as cle, 'a_schalter' as mesure, coalesce((select value ->> 'kraftstoff:server_eingang' from public.app_config where key = 'read_from'), '(absent)') as valeur
union all select 'kraftstoff:server_eingang', 'b_fuelreq_schluessel', (select count(*) from public.app_state where public.app_state_grundschluessel(key) = 'state:fuelreq')::text
union all select 'kraftstoff:server_eingang', 'c_anfragen',              (select count(*) from an)::text
union all select 'kraftstoff:server_eingang', 'd_mit_eingegangenAm',     (select count(*) from an where e ? 'eingegangenAm')::text
union all select 'kraftstoff:server_eingang', 'e_mit_createdAtGeraet',   (select count(*) from an where e ? 'createdAtGeraet')::text;
rollback;
-- ATTENDU AVANT : a = (absent) ; d = 0 ; e = 0.
-- APRÈS : a = an ; d = le nombre d'Anfragen créées DEPUIS l'allumage (les anciennes ne sont jamais réécrites) ;
--   e ≤ d (seulement les téléphones à l'heure fausse) ; c - d = le c d'AVANT (moins une Anfrage retirée par l'usage).
-- RETOUR : update public.app_config set value = value - 'kraftstoff:server_eingang' where key = 'read_from';

-- ─────────────────────────────────────────────────────────────────────────────
-- 6. stammdaten.adresse_nur_recht   VALEUR EXACTE : "ein"   (≠ "an" !)
-- ─────────────────────────────────────────────────────────────────────────────
begin read only;
select 'stammdaten.adresse_nur_recht' as cle, 'a_schalter' as mesure, coalesce((select value ->> 'stammdaten.adresse_nur_recht' from public.app_config where key = 'read_from'), '(absent)') as valeur
union all select 'stammdaten.adresse_nur_recht', 'b_serveur_an', public.app_state_stammdaten_adresse_nur_recht_an()::text
union all select 'stammdaten.adresse_nur_recht', 'c_rollen_mit_recht', (select count(distinct rolle) from public.role_permissions where permission = 'baustellen.adresse_bearbeiten')::text
union all select 'stammdaten.adresse_nur_recht', 'd_rollen_abdruck',   coalesce((select md5(string_agg(rolle::text, ',' order by rolle::text)) from public.role_permissions where permission = 'baustellen.adresse_bearbeiten'), '(aucune)');
rollback;
-- ATTENDU AVANT : a = (absent) ; b = false ; c = 6 (administrator, einsatzleiter, geschaeftsfuehrung, teamleiter,
--   unterkunft, verwaltung — si c ≠ 6 : NE PAS allumer, le dire à M2 : une rôle perdrait l'adresse).
-- APRÈS : a = ein ; b = true ; c et d IDENTIQUES (aucun droit n'est retiré par l'allumage).
-- RETOUR : update public.app_config set value = value - 'stammdaten.adresse_nur_recht' where key = 'read_from';

-- ─────────────────────────────────────────────────────────────────────────────
-- 7. app_state:stempel   VALEUR EXACTE : "server"   (≠ "an" !)
-- ─────────────────────────────────────────────────────────────────────────────
begin read only;
select 'app_state:stempel' as cle, 'a_schalter' as mesure, coalesce((select value ->> 'app_state:stempel' from public.app_config where key = 'read_from'), '(absent)') as valeur
union all select 'app_state:stempel', 'b_serveur_modus', public.app_state_stempel_modus()::text
union all select 'app_state:stempel', 'c_kv_zeilen',        (select count(*) from public.app_state)::text
union all select 'app_state:stempel', 'd_zeit_in_zukunft',  (select count(*) from public.app_state where updated_at > now() + interval '5 minutes')::text
union all select 'app_state:stempel', 'e_signal_version_abweichend', (select count(*) from public.app_state a join public.app_state_signal s using (key) where s.version is distinct from a.version)::text
union all select 'app_state:stempel', 'f_kollisionen_heute', (select coalesce(sum(n), 0) from public.kv_kollision_zaehler where tag = current_date)::text;
rollback;
-- ATTENDU AVANT : a = (absent) ; b = client ; e = 0.
-- APRÈS : a = server ; b = server ; c inchangé hors usage ; d ne monte plus (une écriture neuve porte l'heure du serveur) ;
--   e = 0 ; f peut monter BRIÈVEMENT (écritures périmées devenues visibles), puis redescendre jour après jour.
--   Si f monte durablement ou si e > 0 : RETOUR et le dire à M2.
-- RETOUR : update public.app_config set value = value - 'app_state:stempel' where key = 'read_from';
