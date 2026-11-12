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

-- =============================================================================
-- SURVEILLANCE DES LOGS — les 15 minutes après l'allumage (une clé à la fois)
-- (ajout demandé par M2 à 13:24Z ; rien n'est lancé par ce fichier)
--
-- OÙ REGARDER : Supabase › Logs › « API » (PostgREST : statut HTTP + code Postgres) et « Postgres »
-- (texte de l'erreur). Filtrer sur la fenêtre [heure d'allumage, + 15 min]. Les refus du serveur
-- n'écrivent rien dans event_log ; seul le compteur ⓢ plus bas est en base.
-- Le client relit read_from au plus toutes les 5 min : pour material (client), compter les 15 min
-- à partir de l'allumage quand même (les 5 premières peuvent être vides).
-- « RETOUR » = la ligne RETOUR de la clé plus haut, puis prévenir M2. Seuils = proposition de
-- M2.t-serveur, à valider par M2.
--
-- 1. chat:tabellen_schutz
--    Erreurs (HTTP 403, code 42501), sur PATCH /nachrichten, /konversation_teilnehmer, /interne_post_empfaenger :
--      « Identität einer Nachricht ist unveränderlich » · « Nur die eigene Nachricht darf geändert werden »
--      « Archivierter Chat — nur Lesezugriff » · « Nur der eigene Lesestand darf geändert werden »
--      « Nur die eigene Lesebestätigung darf geändert werden »
--    Écrans : Chat (Dispo : DispoChatFaeden, DispoPosteingang ; MA : MaChatSchichten, AlleMitarbeiterKanal),
--      Interne Post (BaustellenPostfach, Unterkunft › Häuser) — corriger / retirer son message, épingler, « lu ».
--    Normal : 0 (l'app ne change que SES messages, « gepinnt » et letzte_lesung_am / gelesen).
--    RETOUR : dès 1 de ces erreurs sur un geste normal de l'app (« lu », épingler, corriger son propre message).
--
-- 2. dispo:nachricht_grenze
--    Erreurs (HTTP 400, code 22023) sur POST /rpc/dispo_nachricht_senden :
--      « Nachricht zu groß » · « Zeit ungültig » · « Zeit in der Zukunft » · « Zu viele Empfänger » · « Empfänger ungültig »
--      (« Nachricht zu lang » / Titel : existaient déjà avant, ne comptent pas.)
--    Écrans : Dispoteam › Komm (KommTeam) — envoi d'une Direktnachricht Dispo.
--    Normal : 0. Cas le plus probable : un téléphone avec l'heure en avance de plus de 10 min (« Zeit in der Zukunft »).
--    RETOUR : dès 1 « Zeit in der Zukunft » ou « Zeit ungültig » (un vrai message perdu) ; ou ≥ 2 erreurs de la liste.
--
-- 3. sakra:schreiben_fest
--    Erreurs (HTTP 403, code 42501) « new row violates row-level security policy for table
--      "sakra_kanal_nachrichten" » ou « … "sakra_kanal_lesungen" » (POST / upsert).
--    Écrans : LN › Sakra-Kanal (ln/kanal.js, kanalRepository.js) — « gelesen » et épingler.
--    Normal : 0 (aucun écran ne crée de message déjà épinglé ; « lu » seulement sur un message visible).
--    RETOUR : dès 1 erreur sur sakra_kanal_lesungen (« lu » refusé = écran cassé) ; ≥ 2 sur sakra_kanal_nachrichten.
--
-- 4. material:uebergabe_tuer
--    Sur POST /rpc/material_uebergabe_beantworten :
--      ATTENDU, pas un problème : 22023 « Übergabe bereits beantwortet » (fenêtre périmée ; l'écran dit
--        « Diese Übergabe wurde inzwischen beantwortet — bitte die Ansicht neu laden »).
--      PROBLÈME : P0002 « state:material fehlt am Server » · 22023 « state:material illisible au serveur »
--        · 42501 « Keine Berechtigung — das Mitarbeiterkonto beantwortet nur eigene Übergaben » / « Keine Berechtigung
--        für state:material » / « … pas de session » · 404 / PGRST202 / 42883 (porte absente : le client repasse
--        par l'ancien chemin, mais c'est le signe que la migration manque)
--        · tout autre 22023 (« Bewegung der Antwort ungültig », « Erhaltene Menge … », « Antwort zu groß » …).
--      Côté client : « Keine Verbindung — die Antwort ist NICHT gesendet ».
--    Écrans : MA-App › Material (MaterialMa, MaterialBlattUebergabe), Material › MA-Bereich (MaterialMaBereich) —
--      « ✓ Alles annehmen » / « ✗ Ablehnen » d'une Übergabe.
--    RETOUR : dès 1 P0002 / « illisible » / 404-PGRST202-42883 ; dès 1 42501 sur une Übergabe adressée à ce MA ;
--      ≥ 2 autres 22023 (hors « bereits beantwortet »). Plus de 3 « bereits beantwortet » : pas de RETOUR, le dire à M2.
--
-- 5. kraftstoff:server_eingang
--    Le serveur ne refuse rien de neuf (il pose eingegangenAm / createdAtGeraet dans trg_11 sur state:fuelreq).
--    Erreurs DÉJÀ connues avant, ne comptent pas : 23514 « Dieser Tankbeleg wurde bereits eingereicht »,
--      42501 « Einen zweiten Tankbeleg gibt nur der Kraftstoff-Manager frei … ».
--    PROBLÈME : toute AUTRE erreur sur l'écriture de state:fuelreq (PATCH/POST /app_state ou RPC kv) — 22xxx,
--      42xxx, 500, « kraftstoff_anfrage_server_zeit » dans le texte ; ou 409 en série sur state:fuelreq.
--    Écrans : Kraftstoff › Anfrage (KraftstoffAnfrage, MeineAnfragen), Leitstand (LeitstandAnfragen, KraftstoffLeitstand),
--      MA-App › Tank (TankMa, TankBlattBeleg).
--    RETOUR : dès 1 erreur nouvelle sur state:fuelreq ; ou si la sonde 5 (d) ne monte pas alors que des Anfragen
--      ont été créées pendant les 15 min.
--
-- 6. stammdaten.adresse_nur_recht
--    Erreur (HTTP 403, code 42501) sur l'écriture de app:stammdaten :
--      « Keine Berechtigung — dieser Teil von app:stammdaten gehört nicht zum eigenen Schreibbereich (…) ».
--    Écrans : Stammdaten › Baustellen-Adressen (BaustellenAdressenPanel) ; aussi Plan / Einsatzsteuerung et Import des
--      Stammdaten (ils renvoient la valeur entière : doivent passer).
--    Normal : 0 (les 6 rôles qui écrivent l'adresse ont tous le droit — sonde 6, c = 6).
--    RETOUR : dès 1 de ces erreurs pendant les 15 min (personne ne doit la voir tant que les 6 rôles gardent le droit).
--
-- 7. app_state:stempel
--    Le serveur ne refuse rien. Signes de problème :
--      · réponses « 0 ligne » / HTTP 409 sur PATCH /app_state en série pour la même clé ;
--      · event_log « system / ausstand_nachsenden_abgebrochen » avec grund = kollision (compteur ⓢ, colonne s_abgebrochen) ;
--      · kv_kollision_zaehler du jour (sonde 7, f) ; écart signal ≠ version (sonde 7, e).
--    Écrans : TOUS ceux qui écrivent app_state (Wochenplan, Dispo, Material, Kraftstoff, MA-App …) — table centrale.
--    Normal : une petite hausse de f (écritures périmées devenues visibles), e = 0.
--    RETOUR : e > 0 ; ou s_abgebrochen ≥ 3 en 15 min ; ou f monte de plus de 50 en 15 min ; ou 409 en boucle
--      (> 10 / min) sur une même clé.
--
-- ⓢ Compteur en base pour les 15 min (lecture seule, nombres seulement) :
begin read only;
select 'surveillance' as cle, 's_abgebrochen_15min' as mesure,
       (select count(*) from public.event_log where domaene = 'system' and aktion = 'ausstand_nachsenden_abgebrochen'
          and grund = 'kollision' and am > now() - interval '15 minutes')::text as valeur
union all select 'surveillance', 's_kollisionen_heute', (select coalesce(sum(n), 0) from public.kv_kollision_zaehler where tag = current_date)::text
union all select 'surveillance', 's_signal_version_abweichend', (select count(*) from public.app_state a join public.app_state_signal s using (key) where s.version is distinct from a.version)::text;
rollback;
-- À jouer juste avant l'allumage, puis à + 5, + 10, + 15 min. ATTENDU : s_abgebrochen_15min ≤ 2 ; s_signal_version_abweichend = 0.
