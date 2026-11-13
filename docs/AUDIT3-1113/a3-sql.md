# AUDIT 3 (13.11.2026) — SQL métier kvs_ et uebernahme_ (M1.a3-sql)

Base : ee18deeb2c (train 36, en prod). Seule compte la DERNIÈRE définition de chaque fonction. Elle est lue dans un monde PGlite où toutes les migrations d'ee18 sont jouées (`pg_get_functiondef`, `pg_proc.proacl`), puis rattachée à sa migration d'origine.

## 1. Ce qui a été lu, et comment

| groupe | nombre | lecture |
|---|---|---|
| kvs_ lues en partie au 2e tour | 12 | en entier, par moi : erinner, wa, psaq, dossiers, fuhrpark, fuhrpark_fahrzeuge, dokumentregister, dokumentregister_zeiger, verf_wert, sentinelle_voll, material_voll, notifstatus_lesbar |
| kvs_ enveloppes kv4 (11 lignes) | 84 | spec contre le JSON du client, et contre kv_spiegel_quellen (sous-tâche W) |
| kvs_ parités sur mesure | 38 | en entier, contre leur miroir (sous-tâche P) |
| kvs_ parités génériques (kv4_paritaet) | 87 | relevé automatique du 2e tour (spec identique au miroir) ; non relues |
| uebernahme_ jamais lues | 20 | en entier (2 sous-tâches de 10), chaque faute revérifiée par moi contre le lecteur réel |

Lectures PROD (agrégées, lancées par M1 en lecture seule, bus `passation/A/lectures/a3-sql-Q1-Q3-0609Z.md`) :
- `kv_spiegel_fehler` est vide ;
- aucun `cron.job` n'appelle uebernahme_, kvs_ ou kv_spiegel ;
- miroirs allumés en prod, entre autres : fuhrpark, wa, erinner, psaq, verf, material, rechnreg, warueck, notifstatus, personalakte, lnanfragen ;
- `read_from` : notifications = tables ; ln, antraege, notation, personal, chat = kv.

## 2. Droits : SECURITY DEFINER et grants

Mesuré dans le monde PGlite (decor Supabase : `alter default privileges … grant all on functions to anon, authenticated, service_role`) :
- 294 fonctions (264 kvs_, 30 uebernahme_). 289 sont SECURITY DEFINER, et toutes ont `search_path = public, pg_temp`.
- **Les 294 ont pour ACL `postgres` et `service_role` seulement.** Aucune n'est exécutable par anon ni par authenticated.
- Les points d'entrée vivants : le déclencheur `trg_95_kv_spiegel` / `_weg` sur app_state, avec `kv_spiegel_trg` (DEFINER, sans grant) qui choisit la fonction dans `kv_spiegel_quellen` (121 lignes, aucune fonction manquante).
- Fonctions hors préfixe qui appellent une kvs_ : `dokument_setzen` (authenticated, INVOKER), `dokumente_fiches_folgen` (authenticated, gardée, déjà vue au 2e tour), `mitarbeiter_planbar_setzen` (service_role), les autres sans grant.

**Aucun SECURITY DEFINER appelable sans garde.** La faute de droit trouvée vient d'une table miroir (A3-a3-sql-01), pas d'une fonction.

## 3. FAUTES

Lecture des gravités. Le 13.11, entre 04:33Z et 06:01Z, environ 87 clés `read_from` ont été basculées en prod (lohn, planung, verwaltung = tables ; une cinquantaine de `kvs:<d>` = tables). Les tables miroirs sont donc **lues** aujourd'hui, et les parités sont le dernier filet.
- Pour les domaines `kvs:<d>`, la porte de lecture `kv_tabellen_lesen` recompose la valeur depuis `daten` et le reste (`kv_lese_form.r`) : une partie que la spec oublie n'est pas perdue à l'écran.
- En revanche, la TABLE est fausse ou incomplète, et la parité kv4 ne le voit pas.
- Une reprise `uebernahme_` est « latente » quand rien ne la rejoue (Q3 : aucun cron) et qu'aucun lecteur vivant ne lit sa table, ou bien quand la prod mesure 0 dégât (Q4, Q5).

### MAJEUR (1, avec banc)

| id | où (dernière définition) | geste | attendu | obtenu | preuve |
|---|---|---|---|---|---|
| **A3-a3-sql-01** | policy `fahrzeuge_select using (true)`, 20260717200000_p3_fuhrpark_dateien.sql:299 ; colonnes remplies par `kvs_fuhrpark_fahrzeuge`, 20261105010100_audit_e3_fahrzeuge_aktueller_ma.sql:53 (`notiz = e->>'notiz'`, `daten = e`) | n'importe quel compte connecté (Mitarbeiter, compte désactivé) fait `GET /rest/v1/fahrzeuge?select=notiz,daten` | un compte qui ne lit pas `state:fuhrpark` dans le KV ne lit pas la note libre ni l'objet KV entier du véhicule ; il garde la liste dont l'app a besoin (`kraftstoff/repository.js:2580` : id, kennzeichen, typ, verbrauch, status, conducteur, tuev_bis) | il lit notiz et daten de tous les véhicules | PGlite (monde complet, miroir fuhrpark allumé) : 7 comptes sur 7 lisent notiz, dont 5 qui ne lisent pas `state:fuhrpark` (Teamleiter, Verwaltung désactivé, 3 Mitarbeiter dont 1 désactivé). Prod (M1, 06:23Z) : miroir fuhrpark = an, **notiz remplie pour 46 véhicules sur 48**. Banc `src/__tests__/audit3-1113/a3-sql/a3-sql-01-fahrzeuge-notiz-pglite.rouge.test.js` : 5 verts, 1 ROUGE sur ee18 (« le Mitarbeiter ne doit lire ni notiz ni daten »), sous le piège v2 @497c453ffc, tentatives sortantes : 0. |

La correction (porteur) :
- elle passe par un interrupteur `fuhrpark:fahrzeug_notiz_eng`, AUS par défaut ;
- elle ne retire qu'à ceux qui ne lisent pas le KV : la lecture REST de `notiz` et `daten`. La liste des véhicules et le conducteur restent pour tous ;
- « qui perd quoi » est mesuré par profil dans le rendu de correction.

### Moyennes

| id | où | constat | exemple / preuve |
|---|---|---|---|
| A3-a3-sql-02 | `kvs_fuhrpark_fahrzeuge` 20261105010100:53 (garde `and t.daten is distinct from excluded.daten`) ; parité `kvs_fuhrpark_fahrzeuge_paritaet` 20261027020900:152 (ne compare que `daten`) | le conducteur `aktueller_mitarbeiter_id` est résolu une seule fois. S'il vaut null à l'écriture (fiche pas encore là), aucun réalignement ne le recalcule, et la parité affiche 0. Il commande la liste du Kraftstoff et les policies « documents de MON véhicule ». Même mécanisme pour d'autres colonnes de liaison : `bestaetigung_erinnerungen.mitarbeiter_id/woche_id` (20261027011300:43), `ist_zeiten.schicht_id` (20261112418590:29), `einsatz_kontrollen.schicht_id` (20261027020100:36), `medizinisch_zugriffe.mitarbeiter_id` (20261027020800:74), `unterkunft_*.mitarbeiter_id` (20261027000200:93), `lohn_abrechnungsstand.mitarbeiter_id` (20261027011100) | l'en-tête d'E3 (20261105010100:9-14) constatait déjà « KEINE Zeile mit aktueller_mitarbeiter_id » alors que la parité était verte |
| A3-a3-sql-03 | `kvs_stammdaten_paritaet` 20261026231100_kvs_stammdaten.sql:148 (lignes 170-182) | les départs (`austritte`) ne sont jamais contrôlés, et `ohne_fiche_aktiv` exclut justement les personnes parties. Ni steuerklasse, ni vertrag, ni geburtstag ne sont comparés, alors que `sd_fiche_ablegen` les écrit et que `stammdatenTabellen.js:105-129` les lit (`read_from.verwaltung = tables` en prod) | un départ, ou une classe d'impôt 1→3, qui n'atteint pas la table : la parité affiche 0, et l'écran montre la personne active, ou l'ancienne classe |
| A3-a3-sql-04 | `kvs_verwaltung_dokumente_paritaet` 20261027030400:242 (ligne 271) | `deleted_at` n'est pas comparé. Une pièce active dans le KV mais à la corbeille dans `ma_dokumente` n'apparaît en écart nulle part, alors que ces pièces décident de `planbar`. La parité n'est appelée qu'imbriquée sous `kvs_verwaltung_paritaet` (20261111400100:366), et `kv_paritaet_lesen` ne la voit pas | lecture du code |
| A3-a3-sql-05 | `kvs_monatsabschluss_paritaet` 20261029190000:116 (lignes 136-143) | seuls status, erzwungen et geschlossen_am sont comparés. Une réouverture (motif, auteur, date) qui manque reste invisible. Elle sert de preuve avant/après en 20261103160400:51,61 | lecture du code |
| A3-a3-sql-06 | `kvs_chat` 20261027010100_kvs_chat.sql:81 (spec `messages` seule) | au-delà de 300 messages, le client range les plus anciens dans `archiv`, sous la même clé (`chat/repository.js:402-403`) : ils quittent `chat_kv_nachrichten`. `notify_ma_teilnehmer` (20261110110400:50) et l'edge `notify` reconnaissent l'interlocuteur dans cette table : celui qui n'a écrit que dans la partie archivée n'est plus reconnu, et l'avis d'un Mitarbeiter vers lui part en refus | PGlite (sous-tâche) : `{messages:[m2 de ma2], archiv:[m1 de ma1]}` donne 1 ligne (m2) |
| A3-a3-sql-07 | `kvs_rechnreg` 20261027011600_kvs_rechnung.sql:67 (`"id":"nr"`) | le client admet le même numéro de facture sur deux feuilles (`excel.js:449-451`, cas décrit en :361-368). L'id `nr` garde la 1re occurrence : la 2e facture manque dans `rechnung_kv_eintraege`, et la parité kv4, qui calcule avec la même spec, ne le voit pas | PGlite : RE-0001 en 2025 (100 €) et en 2026 (2 500 €) donnent 1 ligne, celle de 2025 |
| A3-a3-sql-08 | `kvs_koordination` 20261027011400:63 (`"id":"lfd"`) | un report retiré puis reposé a le même `lfd` (`koordination/repository.js:1836,1847`) : la table garde la 1re entrée (retirée), et le report actif manque | PGlite (sous-tâche) |
| A3-a3-sql-09 | specs kv4 incomplètes : `kvs_fuelreq` 20261027020600:70 (wochenBegruendungen, ausgabeKlassen, doppelVersuche, doppelFreigaben, wochenArchiv) ; `kvs_ln_postfach` 20261031095080:21 (ausnahmen, prioritaeten) ; `kvs_fuhrpark` 20261027020900:181 (fahrzeugeArchiv : les coûts d'un véhicule vendu pointent vers une fiche absente) ; `kvs_finanzen` 20261031094000:177 (margeZiel) | parties écrites par le client, absentes des tables. La lecture par la porte recompose la valeur, mais la table est incomplète, et la parité aveugle | sous-tâche W, PGlite pour fuelreq |
| A3-a3-sql-10 | `kvs_verwaltung_paritaet` 20261111400100:340 | pas de compteur `ueberzaehlig`, et le miroir ne supprime jamais : un compte de congés retiré du KV reste dans `urlaub_konto`, sans écart | lecture du code |
| A3-a3-sql-11 | `kvs_plan_paritaet` 20261026231300:31 (ligne 60) | elle compare au jeton `inhalt_hash` stocké à l'écriture (20261031540300:125 y pose même le hash du client), pas à un hash recalculé du contenu. `tk` ignore `plan_wochen.deleted_at` : une semaine archivée en table mais vivante au KV compte comme égale | lecture du code, certitude moyenne |
| A3-a3-sql-12 | `kvs_bestaetigungen_paritaet` 20261026230900:41 | aucun `abweichend` : statut, heure et quelle ne sont jamais comparés. `schicht_bestaetigungen` n'a qu'un total | lecture du code (en plus du point connu A2-08) |

### Reprises `uebernahme_` : fautes latentes (rien ne les rejoue, pas de dégât vivant mesuré)

Toutes sont exécutables par service_role seul. Gravité **mineure tant qu'on ne rejoue pas** ; à corriger avant tout nouvel appel, ou à retirer.

| id | fonction, ligne | constat | pourquoi latente |
|---|---|---|---|
| A3-a3-sql-13 | `uebernahme_notation` 20260912210000:1876 et 1896 | `quelle::bewertung_quelle` : les valeurs du client `ln_verspaetung`, `tankbeleg_fehlt`, `dokument_verspaetung` (`notation/logic.js:30`) ne sont pas dans l'enum (20260718400000:65). Une seule suffit à annuler toute la reprise (aucun bloc exception) | read_from.notation = kv ; aucun lecteur de la table |
| A3-a3-sql-14 | `uebernahme_personalakte` 20260912210000:1570-1571 | journal des accès médicaux : lit `am` et `wer`, alors que le client écrit `ts` et `akteur` (`verwaltung/repository.js:1764`). Chaque ligne est datée du jour de la reprise et n'a pas d'auteur. La table interdit UPDATE et DELETE | aucun lecteur (personal = kv) ; le KV garde la vérité |
| A3-a3-sql-15 | `uebernahme_personalakte` 20260912210000:1551 | `datei_id` jamais rempli (le seul lien vers le fichier d'une pièce sensible) | idem |
| A3-a3-sql-16 | `uebernahme_lnanfragen_kv` 20260912160000:1282 | `ma.source_key = 'ma:' \|\| id`, alors que `source_key` est l'id nu : `mitarbeiter_id` toujours NULL, et les policies « ma propre demande » ne la montrent plus au Sakra | ln = kv ; pas de lecteur src. Le même motif apparaît aux lignes 1414 et 1422 (hors des 20) |
| A3-a3-sql-17 | `uebernahme_chat_notif_dateien` 20261008100000:1117-1120 et 1144-1156 | `hoch` devient `info` (règle n°344 : hoch = wichtig). Un refus sans motif (`{b,a,g}` sans `ag`) devient un accusé | **prod Q4 : 0 ligne** issue de cette reprise (source_id sans quelle_id) |
| A3-a3-sql-18 | `uebernahme_notation` 20260912210000:1928, 1944, 1957, 1881, 1902 | dates lues sous un mauvais nom (`updatedAt` au lieu de `erledigtAm`, `am` au lieu de `entschiedenAm` / `beantwortetAm`) ; mois et jour pris en UTC au lieu de Berlin | notation = kv |
| A3-a3-sql-19 | `uebernahme_ln_kv` 20260912160000:1097 | `kv_datum(vonD)` alors que `vonD` est un index de jour (0-6) : von_datum et bis_datum toujours NULL | aucun lecteur des colonnes |
| A3-a3-sql-20 | `uebernahme_verf_wa_psaq_showroom` 20260912210000:1773 | `wert not in ('ja','nein')` : le client écrit `plus`, donc tous les « je veux travailler » sont jetés | **prod Q5 : kvs_verf_paritaet complète (47 = 47, 0 écart)** : réparé par le miroir vivant |
| A3-a3-sql-21 | `uebernahme_rechnreg_kv` 20260912160000:1484-1489 | `kv_datum(left(iso,10))` sur un `toISOString()` de minuit à Berlin (`excel.js:480-485`) : toutes les dates reculent d'un jour | table `rechnung_register_zeilen` déclarée copie morte (20261104060000) |
| A3-a3-sql-22 | `uebernahme_rueckmeldungen` 20260912140000:1386, 1391 | `zurueckgenommen` redevient `offen` en gardant son « entschieden » (état impossible) ; `telefon`, `manuell` et `tausch` deviennent `whatsapp` | seul écrivain de `whatsapp_rueckmeldungen` ; aucun lecteur src |
| A3-a3-sql-23 | `uebernahme_tankbelegzuordnung_kv` 20261027001200:49 | `modus` `automatisch`/`manuell` devient `zeitraum` avec une période vide | aucun lecteur src |
| A3-a3-sql-24 | `uebernahme_qualis` 20260912210000:1743-1749 | `fileId` ignoré : la pièce d'un Nachweis n'est plus liée | `ma_nachweise` sans lecteur |
| A3-a3-sql-25 | `uebernahme_sonstige_antraege` 20260912210000:1685, 1686, 1700 | Vorschuss : seule la dernière tranche `abzugBetrag` est gardée (`abzuege[]` est ignoré) ; `geloeschtAm` au lieu de `deletedAt` ; `zuweisungRef` lu comme un objet alors que c'est une chaîne, donc `zuweisung_id` est toujours NULL | antraege = kv |
| A3-a3-sql-26 | `uebernahme_sakrakanal_kv` 20260912160000:1390 | un message retiré (`zurueckgenommen`) reprend son texte et ses pièces | aucun lecteur src |
| A3-a3-sql-27 | `uebernahme_erinnerungen` 20260912140000:1334 et `kvs_erinner` 20261027011300:43 | `mitarbeiter_id` résolu par le nom avec `limit 1` : avec deux homonymes, on prend une fiche au hasard (`ma_von_name` rend NULL dans ce cas, n°159) | il faut des homonymes ; la lecture par `namens_schluessel` les montre déjà aux deux |

### Mineures (vivantes, sans enjeu fort)

| id | où | constat |
|---|---|---|
| A3-a3-sql-28 | `kvs_notifstatus_paritaet` 20261027010800:145 | le même couple (global, id) peut être compté deux fois dans kv (suite de F5 du 2e tour) |
| A3-a3-sql-29 | `kvs_plan_index_paritaet` 20261031510000:152 | `''` est compté en kv mais jamais miroité (faux fehlt) ; `value::jsonb` fait tomber toute la parité sur une valeur illisible |
| A3-a3-sql-30 | `kvs_sentinelle_paritaet` 20261026230700:69 ; `kvs_kaskaden_paritaet` 20261031020000:121 ; `kvs_monatsabschluss_paritaet` (cast `::boolean`) ; `kvs_verwaltung_paritaet` (`ohne_mitarbeiter` hors moniteur) | comparaisons incomplètes ou fragiles, sans donnée de paie |
| A3-a3-sql-31 | `kvs_fahrgemeinschaft_vorschlaege` 20261031092100:211 ; `kvs_datencenter` 20261031095030:21 ; `kvs_dokumentation_regeln` 20261031095050:21 ; `kvs_smart_bilanz` 20261031094000:258 ; `kvs_baustelle_delete_audit` 20261031540000:72 | parties oubliées, ou doublons d'id anciens, sans enjeu métier |
| A3-a3-sql-32 | `kvs_wa` 20261027010700:34 ; `kvs_psaq` 20261027010600 | `mitarbeiter_id` n'est jamais posé, alors que la policy « mes lignes » le lit : droit trop étroit pour le MA (sans effet aujourd'hui, l'écran passe par le KV) |

### Pistes hors périmètre (pour M1)
- `glocke_uebernehmen` (20261010120000:108-125, préfixe glocke_) : comme A3-17, un refus sans motif devient un accusé (`abgelehnt_am` n'est posé que si `ag` est présent). C'est la reprise de la table `notifications`, lue en prod (`read_from.notifications = tables`). Mesure proposée : compter les lignes `push_ergebnis = 'uebernommen'` avec `bestaetigt_am` non nul, `abgelehnt_am` nul, et un `a` dans state:notifstatus.
- Le motif `'ma:' || id` contre `mitarbeiter.source_key` aux lignes 1414 et 1422 de 20260912160000 (A3-16).

## 4. Vu, juste

- Les 12 kvs_ lues en partie au 2e tour, maintenant lues en entier : erinner (hors A3-27), wa et psaq (hors A3-32), dossiers, fuhrpark (hors A3-09), fuhrpark_fahrzeuge (hors A3-01 et A3-02), dokumentregister, dokumentregister_zeiger, verf_wert, sentinelle_voll, material_voll (interrupteur `material:miete_zeilen` : le retour AUS est documenté et voulu), notifstatus_lesbar : clés de conflit, suppressions (`daten is not null`, `kv_version <=`) et rattrapage `p_alt is null` justes.
- `wochenplan_versand` (kvs_wa) est lue par `schicht_woche_bestaetigen` (20261106150600:118) après le KV : le KV reste premier, rien de faux.
- Les 84 enveloppes kv4 : spec identique au registre client (`src/data/kvLeseQuellen.js`) ; ligne `kv_spiegel_quellen` juste (bonne fonction, bon domaine, aucun doublon de clé ni de préfixe) ; `quelle` = la clé KV, donc la RLS `app_state_lesbar(quelle)` juge clé par clé, même dans les tables partagées (lohn_kv_eintraege, planung_kv_eintraege) : **aucune fuite par les tables *_kv_***. Fautes : A3-06 à A3-09 et A3-31.
- Les 38 parités sur mesure : justes hors A3-02 à A3-05, A3-10 à A3-12 et A3-28 à A3-30 (akten, bareme, dispoprofile, dokumentationen, dokumente, dokumentregister(_zeiger), dossiers, fuelwk, geo*, route, lohnklaerung, lohnkonfig, lohnsaetze, material, praesenz, psaq, verf, wa, zeitbefunde).
- uebernahme_ justes : anzeige_standard, kontrolle, lnklaerung_kv, plan_index (hors A2-09 connu), planung_schichten, planungsfaelle, verwaltung_personal_notation ; et, hors des fautes listées, les autres parties de chat_notif_dateien, verf_wa_psaq_showroom (wa, psaq, showroom), tankbelegzuordnung_kv (une seule cible) et sakrakanal_kv.

## 5. Pas lu, ou pas vérifié, et pourquoi

- Les 87 parités génériques (`kv4_paritaet`) ne sont pas relues une à une : le relevé du 2e tour (spec identique au miroir) vaut. Leur aveuglement commun (même spec des deux côtés) est noté en A3-07 à A3-09.
- Les ids des enveloppes antraege, auditmappen, nachtraege, nichtkonformitaeten, planungsfaelle, projekte, statistik_befunde, statistik_entscheidungen et warueck ne sont vérifiés que par échantillon.
- Les fautes moyennes sont prouvées par lecture du code, ou par PGlite dans une sous-tâche (A3-06, -07, -08, -09 fuelreq). Elles n'ont pas de banc rouge versé : seul le MAJEUR en exige un.
- Prod : seules les lectures agrégées Q1 à Q6 (M1). Aucun accès à la base par moi.
