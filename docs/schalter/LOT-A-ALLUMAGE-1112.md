# LOT A — 9 interrupteurs, fiches d'allumage (M2.chef-serveur-2, 12.11.2026, 13:2xZ)

Base lue : prod `5c0d490e0d` (git grep). Je n'ai fait AUCUN geste en staging ni en prod, et lancé aucun banc. Ce document se lit seulement.
Format de chaque commande (le jeton ne s'imprime jamais) :
`node scripts/v10/balayage/sql-mondes.mjs staging "<sql>"`, puis la même chose avec `production` après la sonde staging.
Les valeurs JSON sont écrites avec `jsonb_build_object(...)` : il n'y a pas de guillemet double à échapper dans la commande.

**Garde commune, avant chaque allumage.** Ligne `E` (existence) de la sonde AVANT : si elle donne 0 ou null, la migration n'est pas posée dans ce monde → NE PAS ALLUMER.

**Ordre conseillé** :
1. ⑧ `sakra:schreiben_fest`, ② `chat:tabellen_schutz`, ⑥ `kraftstoff:server_eingang`, ③ `dispo:nachricht_grenze` : invisibles ou presque.
2. ⑨ `stammdaten.adresse_nur_recht`, ⑦ `material:uebergabe_tuer`.
3. ① `app_state:stempel` : table centrale, staging d'abord avec observation.
4. Puis, sous réserves : ④ `e42_40` (comptage à Wilfrid) et ⑤ `kraftstoff:geld_einsatzleitung_maske` (écran Wochenplan).

**Preuve des 21 profils (point 5)** : il n'en existe AUCUNE pour ces 9 clés. Les tours des 21 profils couvrent seulement `stammdaten.loehne_entfernen_lohn` (zqr1, 08:19Z) et les 10 clés déjà EIN (n9ie). Les relevés zqr1 et 98pp citent ⑥ et ⑨ comme « AUS, interrupteur à A » ; aucun tour avec la clé EIN.
**Colonne staging du récap (DEMANDE juu1)** : je n'ai pas accès au staging. Aucune preuve staging n'est sur le bus pour ces 9 clés. « non : à faire par A » est donc confirmé.

---

## ① `app_state:stempel` = `"server"` (la valeur n'est PAS "an")
1. **Code** : `supabase/migrations/20261111426000_s_rt_app_state_stempel_server.sql:40` → `app_state_stempel_modus()` lit `read_from->>'app_state:stempel' = 'server'`. Le trigger `trg_99z_app_state_stempel` (l.84) est toujours posé et ne fait rien en mode client. Aucune migration plus récente ne redéfinit ces fonctions.
2. **Allumer** :
   `node scripts/v10/balayage/sql-mondes.mjs staging "update public.app_config set value = value || jsonb_build_object('app_state:stempel','server') where key = 'read_from'"`
   **Retour** : `... "update public.app_config set value = value - 'app_state:stempel' where key = 'read_from'"`
3. **Sonde** : `select (select count(*) from pg_trigger where tgname='trg_99z_app_state_stempel') as e, public.app_state_stempel_modus() as modus`
   - AVANT : e=1, modus=`client`.
   - APRÈS : e=1, modus=`server`.
4. **Effet visible** : aucun écran ne change.
   - Version : elle ne recule jamais, et monte de +1 si la valeur change sans elle.
   - `updated_at` : il prend l'heure du serveur.
   - Poste sur une version périmée : il reçoit `0 ligne`, c'est-à-dire une collision que le client gère déjà.
   - Ni refus, ni droit, ni paie.
   - La fiche demande une observation en staging AVANT la prod (§ Observer).
5. **21 profils** : non. Banc : `app-state-stempel-pglite.test.js`. Note : A.mig l'a vu en rouge de charge à 12:16Z (timeout 20 s), puis 17/17 deux fois, rejoué seul.

## ② `chat:tabellen_schutz` = `"an"`
1. **Code** : `20261111423210_s_komm_chat_tabellen_schutz.sql:51/86/106` → `komm_schalter_an('chat:tabellen_schutz')`, qui teste `= 'an'` (`20261111423030:32`). 3 triggers `trg_05_*` sur `nachrichten`, `konversation_teilnehmer` et `interne_post_empfaenger`.
2. **Allumer** :
   `... staging "update public.app_config set value = value || jsonb_build_object('chat:tabellen_schutz','an') where key = 'read_from'"`
   **Retour** : `value - 'chat:tabellen_schutz'`.
3. **Sonde** : `select (select count(*) from pg_trigger where tgname in ('trg_05_nachricht_aenderung_schutz','trg_05_teilnehmer_aenderung_schutz','trg_05_post_empfaenger_aenderung_schutz')) as e, public.komm_schalter_an('chat:tabellen_schutz') as an`
   - AVANT : e=3, an=f.
   - APRÈS : e=3, an=t.
4. **Effet visible** : aucun. L'app ne corrige et ne retire que SES propres messages, et n'écrit que `letzte_lesung_am`. Le serveur refuse désormais de modifier le message d'un autre et ses champs protégés.
   ⚠ Fiche : avant l'allumage, demander à M1.t-chat si un profil de bureau doit pouvoir retirer le message d'un autre (modération). Si oui, il faut une porte à part.
5. **21 profils** : non. Banc : `lot3-chat-tabellen-pglite.test.js`.

## ③ `dispo:nachricht_grenze` = `"an"`
1. **Code** : `20261111423420_s_chantier_dispo_senden_grenze_reagieren_an.sql:42` → `dispo_nachricht_grenze_an()` (`= 'an'`), appelée au début de `dispo_nachricht_senden` par `dispo_nachricht_grenze_pruefen`.
2. **Allumer** :
   `... staging "update public.app_config set value = value || jsonb_build_object('dispo:nachricht_grenze','an') where key = 'read_from'"`
   **Retour** : `value - 'dispo:nachricht_grenze'`.
3. **Sonde** :
   - Interrupteur : `select (select count(*) from pg_proc where proname='dispo_nachricht_grenze_pruefen') as e, public.dispo_nachricht_grenze_an() as an`
     - AVANT : e=1, an=f.
     - APRÈS : e=1, an=t.
   - Comptage demandé par la fiche (attendu 0 / 0) :
     `select count(*) filter (where octet_length(m::text) > 65536) as zu_gross, count(*) filter (where (jsonb_typeof(m->'to')='array' and jsonb_array_length(m->'to') > 200) or (jsonb_typeof(m->'toIds')='array' and jsonb_array_length(m->'toIds') > 200)) as zu_viele from public.app_state a, jsonb_array_elements(case when jsonb_typeof(a.value::jsonb)='array' then a.value::jsonb else '[]'::jsonb end) m where a.key = 'state:dispomsgs'`
4. **Effet visible** : rien pour un envoi normal. Un message de plus de 64 Ko, plus de 200 destinataires ou daté de plus de 10 min dans le futur reçoit 22023 (« Nachricht zu groß », « Zu viele Empfänger », « Zeit in der Zukunft »). Le passé reste permis, pour l'envoi hors ligne.
5. **21 profils** : non. Banc : `dispo-senden-reagieren-pglite.test.js`.

## ④ `e42_40` : porte c15, `scharf = true` (pas dans read_from) — ⚠ RÉSERVE
1. **Code** : `20261111424000_m2_droits_konto_gueltig.sql` → `konto_gueltig()` lit `app_state_c15_schalter.scharf` pour `tuer='e42_40'`. Pas de migration plus récente qui redéfinit `konto_gueltig` ou `konto_gueltig_sperre_setzen`.
   Depuis `20261111424010`, la policy restrictive `konto_gueltig_sperre` n'existe PAS tant que la porte est AUS : il faut la poser avant d'ouvrir.
2. **Allumer**, en DEUX commandes et dans cet ordre :
   - `... staging "select public.konto_gueltig_sperre_setzen(true)"` (rend le nombre de tables couvertes, environ 262) ;
   - `... staging "update public.app_state_c15_schalter set scharf = true where tuer = 'e42_40'"`.

   **Retour** :
   - `set scharf = false where tuer = 'e42_40'` ;
   - retrait complet : `select public.konto_gueltig_sperre_setzen(false)`.
3. **Sonde** : `select (select scharf from public.app_state_c15_schalter where tuer='e42_40') as scharf, (select count(*) from pg_policies where policyname='konto_gueltig_sperre') as sperren`
   - AVANT : scharf=f (une ligne doit exister ; si aucune ligne → NE PAS ALLUMER), sperren=0.
   - APRÈS : scharf=t, sperren = le nombre rendu par `sperre_setzen`.

   Comptage AVANT, dans la fiche (lecture seule) :
   `select count(*) filter (where p.aktiv is false) as desactives, (select count(*) from auth.users u where not exists (select 1 from public.profiles p2 where p2.id = u.id)) as sans_profil from public.profiles p`
4. **Effet visible** :
   - Un compte DÉSACTIVÉ ou SANS profil ne reçoit plus rien du serveur : 42501 « Dieses Konto ist deaktiviert. » sur toute requête REST ou RPC. `GET /profiles` reste permis, pour afficher le motif.
   - Rien ne change pour les comptes actifs, le Mitarbeiter et anon.
   - ⚠ La fiche exige que les 2 nombres partent à **Wilfrid** AVANT l'allumage. Un compte sans profil peut être un compte technique.
   - Juste après : contrôle avec un compte actif Dispo et un compte Mitarbeiter (l'app s'ouvre, le plan se lit, une écriture passe).
   - « Sans risque paie », mais ça coupe des accès : je le classerais en dernier dans le lot A.
5. **21 profils** : non. Banc : `s-droits-01-konto-gueltig-pglite.test.js`.

## ⑤ `kraftstoff:geld_einsatzleitung_maske` = `"an"` — ⚠ RÉSERVE ÉCRAN
1. **Code** :
   - Serveur : `20261111422100_s_flotte_kraftstoff_geld_einsatzleitung_maske.sql:53` → `kraftstoff_geld_einsatzleitung_maske_an()` (`= 'an'`).
   - Client : `src/modules/fuhrpark/kfGeld.js:17` → `schalterAn(...)`, qui teste `=== "an"` (`backendFlag.js:171`). Ce masque est lu par `FuhrparkBereich.jsx` et `FahrzeugBedarf.jsx`.
2. **Allumer** :
   `... staging "update public.app_config set value = value || jsonb_build_object('kraftstoff:geld_einsatzleitung_maske','an') where key = 'read_from'"`
   **Retour** : `value - 'kraftstoff:geld_einsatzleitung_maske'`.
3. **Sonde** : `select (select count(*) from pg_proc where proname='kraftstoff_geld_einsatzleitung_maske_an') as e, public.kraftstoff_geld_einsatzleitung_maske_an() as an`
   - AVANT : e=1, an=f.
   - APRÈS : e=1, an=t.
4. **Effet visible** : pour l'**Einsatzleitung seulement**, les montants Kraftstoff disparaissent. Elle ne peut plus proposer de montant (`betragVorschlag`). Sa lecture de part passe de 38 à 130 ms (370 Ko). Les autres rôles ne changent pas.
   ⚠ La fiche §3 dit : « Basculer AN **après** que ces écrans lisent le masque ». À `5c0d490e0d`, `src/legacy/App.jsx` (Wochenplan) ne lit PAS le masque (git grep `kfGeldMaske|BETRAG_VERDECKT` = 0). Le Wochenplan afficherait `euro(undefined)` au lieu de « — ».
   → Je recommande de NE PAS l'allumer avant le OK d'A.u-app2 / A.chef-uniques sur App.jsx.
5. **21 profils** : non. Banc : `s-flotte-03-einsatzleitung-kraftstoff-geld-pglite.test.js`.

## ⑥ `kraftstoff:server_eingang` = `"an"`
1. **Code** :
   - `20261111422300_s_flotte_kraftstoff_anfrage_server_zeit.sql:47` → `kraftstoff_anfrage_server_zeit()` (`= 'an'`).
   - Client : `src/modules/kraftstoff/geraeteZeit.js`, sans interrupteur côté client. Il affiche `createdAtGeraet` seulement si le serveur l'a posé.
2. **Allumer** :
   `... staging "update public.app_config set value = value || jsonb_build_object('kraftstoff:server_eingang','an') where key = 'read_from'"`
   **Retour** : `value - 'kraftstoff:server_eingang'`.
3. **Sonde** : `select (select count(*) from pg_proc where proname='kraftstoff_anfrage_server_zeit') as e, (select value->>'kraftstoff:server_eingang' from public.app_config where key='read_from') as v`
   - AVANT : e=1, v=null.
   - APRÈS : e=1, v=`an`.
4. **Effet visible** : une Anfrage neuve reçoit `eingegangenAm` = l'heure du serveur. Une heure de téléphone absurde (absente, > now+5 min, < now−7 j) est remplacée, et l'écran montre en plus, discrètement, « Uhrzeit des Geräts: … ». Rien n'est refusé, rien d'ancien n'est réécrit.
5. **21 profils** : non. zqr1 et 98pp notent « AUS, personne pour la preuve ni l'allumage ». Banc : `s-flotte-10-anfrage-server-zeit-pglite.test.js`.

## ⑦ `material:uebergabe_tuer` = `"an"` (EXACTEMENT ; "ein" = AUS)
1. **Code** :
   - Client : `src/modules/material/uebergabeTuer.js:30` → `schalterAn(...) === true`, c'est-à-dire `=== "an"`, relu au plus toutes les 5 min.
   - Serveur : la porte `material_uebergabe_beantworten(text,jsonb,jsonb,jsonb)` (`20261111428700`) ne lit pas l'interrupteur. Elle n'est appelée qu'en AN.
2. **Allumer** :
   `... staging "update public.app_config set value = value || jsonb_build_object('material:uebergabe_tuer','an') where key = 'read_from'"`
   **Retour** : `value - 'material:uebergabe_tuer'`.
3. **Sonde** : `select has_function_privilege('authenticated','public.material_uebergabe_beantworten(text,jsonb,jsonb,jsonb)','execute') as e_auth, has_function_privilege('anon','public.material_uebergabe_beantworten(text,jsonb,jsonb,jsonb)','execute') as e_anon, (select value->>'material:uebergabe_tuer' from public.app_config where key='read_from') as v`
   - AVANT : e_auth=t, e_anon=f, v=null. Si la fonction est absente, la sonde lève 42883 → NE PAS ALLUMER.
   - APRÈS : t, f, `an`.
4. **Effet visible** : la réponse du Mitarbeiter à une Übergabe passe par la porte serveur, en UNE écriture (mouvement plus journal). Hors ligne : 3 essais, puis « Keine Verbindung — die Antwort ist NICHT gesendet ». Sans la porte (42883 / 404) : le chemin d'aujourd'hui.
   La fiche §3 prévoit en staging le parcours `p004-ma-material-browser` (navigateur → A seul, pas moi).
5. **21 profils** : non. Bancs : `p004-02-uebergabe-tuer-pglite`, `p004-02-uebergabe-tuer-client`.

## ⑧ `sakra:schreiben_fest` = `"an"`
1. **Code** : `20261111421800_s_chantier_sakra_schreiben_fest_schalter.sql:38` → `sakra_schreiben_fest_an()` (`= 'an'`).
2. **Allumer** :
   `... staging "update public.app_config set value = value || jsonb_build_object('sakra:schreiben_fest','an') where key = 'read_from'"`
   **Retour** : `value - 'sakra:schreiben_fest'`.
3. **Sonde** : `select (select count(*) from pg_proc where proname='sakra_schreiben_fest_an') as e, public.sakra_schreiben_fest_an() as an`
   - AVANT : e=1, an=f.
   - APRÈS : e=1, an=t.
4. **Effet visible** : aucun écran n'écrit ces tables directement.
   - Épingler (`gepinnt = true`) : réservé à `ln.bearbeiten`.
   - « gelesen » : seulement sur un message qu'on a le droit de lire.
   - Indépendant de `sakra:empfaenger_nur`, déjà EIN.
5. **21 profils** : non. Banc : `sakra-schreiben-fest-pglite.test.js`.

## ⑨ `stammdaten.adresse_nur_recht` = `"ein"` (la valeur n'est PAS "an")
1. **Code** :
   - Serveur : `20261111428800_m2_baustellen_adresse_nur_recht.sql:79` → `app_state_stammdaten_adresse_nur_recht_an()` (`= 'ein'`).
   - Client : `src/modules/stammdaten/baustellenAdressen.js:81` et `src/lib/baustelleCascade.js:3180` → `readFromKarte()[…] === "ein"`.
2. **Allumer** :
   `... staging "update public.app_config set value = value || jsonb_build_object('stammdaten.adresse_nur_recht','ein') where key = 'read_from'"`
   **Retour** : `value - 'stammdaten.adresse_nur_recht'`.
3. **Sonde** : `select (select count(*) from pg_proc where proname='app_state_stammdaten_adresse_nur_recht_an') as e, public.app_state_stammdaten_adresse_nur_recht_an() as an`
   - AVANT : e=1, an=f.
   - APRÈS : e=1, an=t.
   - La fiche dit en gras : « NICHT EINSCHALTEN, BEVOR 20261111428800 LIEGT ». La ligne e couvre cette condition. zqr1 dit « 428800 en prod ».
4. **Effet visible** : **rien** tant que les lignes de droits restent comme aujourd'hui. Les 15 rôles gardent les mêmes droits sur toutes les clés (banc ⑤). Les détenteurs du droit : administrator, einsatzleiter, geschaeftsfuehrung, teamleiter, unterkunft, verwaltung.
   L'effet n'apparaît que si l'Admin retire `baustellen_adresse` à un rôle :
   - modifier seulement l'adresse → 42501 ;
   - modifier l'adresse et un autre champ → le reste est écrit, l'adresse est ignorée.
5. **21 profils** : non (preuve s3 rendue …24l6, sans tour des 21). Banc : `adresse-recht-entzogen-pglite.test.js`.

---
**Deux valeurs pièges** :
- ① vaut `"server"`, ⑨ vaut `"ein"`. Avec `"an"`, les deux restent AUS sans erreur.
- ⑦ n'accepte que `"an"` : `"ein"` = AUS.
