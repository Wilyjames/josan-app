# AUDIT 1113 — lot SQL : le MÉTIER des fonctions de 17 préfixes (M2.a2-sql, 13.11.2026)

Audit seul : rien n'est corrigé dans src/, aucune migration. Code audité : a/train36-1112 @ee18deeb2c. Branche : m2/a2-sql-1113. Données inventées seulement. Aucune lecture de staging ni de prod (pas nécessaire).

## 1. Ce qui a été lu, et comment

La « dernière définition » de chaque fonction est prise dans la base, pas dans les fichiers : toutes les migrations du dépôt rejouées dans l'ordre officiel en PGlite (décor des bancs droits-fuites `_basis.js` : seed, droits de prod), puis `pg_get_functiondef` pour chaque fonction de `public` des 17 préfixes, avec SECURITY DEFINER, EXECUTE anon / authenticated, et les déclencheurs qui l'appellent.

**407 fonctions vivantes sur 408 noms créés dans les migrations. Une seule retirée : `profil_rolle_v2_sync`.** Aucune n'est exécutable par anon. Celles qu'un client (authenticated) peut appeler : arbzg_ 3, fuhrpark_ 1, smart_ 14, sd_ 6, josan_ 4, buero_ 1 — **aucune** pour kvs_, uebernahme_, rechnung_, vorschuss_, zuweisung_, kvl_, uk_, notification_, reprise_, todo_, profil_ (déclencheurs, miroirs, reprises, ou fermées au client).

| préfixe | vivantes | client | lecture | par qui |
|---|---:|---:|---|---|
| rechnung_ | 7 | 0 | toutes en entier | moi |
| vorschuss_ | 5 | 0 | toutes en entier, comparées au client | moi |
| arbzg_ | 7 | 3 | toutes en entier, comparées au client | moi |
| uebernahme_ | 30 | 0 | en entier : plan_woche, bestaetigungen, bestaetigungen_aenderungen (début), stammdaten, verwaltung, antraege, rechnungzuordnung_kv, ln_und_rechnungen, zuruecknehmen, ln_und_rechnungen_zuruecknehmen ; **les 20 autres survolées** (relevé des écritures : toutes en `on conflict … do nothing/update`, aucune suppression hors les deux « zuruecknehmen ») | moi |
| zuweisung_ | 6 | 0 | toutes en entier | moi |
| fuhrpark_ | 4 | 1 | toutes en entier, comparées au client | moi |
| smart_, kvl_, uk_, sd_, notification_, josan_, reprise_, buero_, todo_, profil_ | 84 | 26 | toutes en entier | lecture parallèle (sous-agent) ; chaque MAJEUR revérifié par moi dans le code et par un banc |
| kvs_ | 264 | 0 | **échantillon raisonné** : 43 en entier (paie, heures, congés, clôture de mois, droits, logique de suppression ou de dédoublonnage), 12 en partie, 209 survolées (84 enveloppes kv4 et 125 fonctions de parité contrôlées par relevé automatique : aucune parité n'écrit ; domaine, table et spec identiques sur les 87 couples) | lecture parallèle (sous-agent) |

Constat de structure utile pour la suite : **les 264 kvs_ sont des miroirs app_state → tables, appelés par déclencheur après l'écriture KV**, qui porte elle-même le contrôle des droits. Le seul point d'entrée client qui appelle une kvs_ (`dokumente_fiches_folgen`) est gardé. La plupart des tables miroirs ne sont lues par aucun écran (`src/data/quellenRegister.js:370` : « la source reste le KV »).

## 2. FAUTES

Bancs : `src/__tests__/a2-sql-1113/*.rouge.test.js`, lancés sous le piège (lanceur officiel m2/piege-proxys-1112 @fe84f2af50, `scripts/profils-1111/lanceur-sur.sh`), `env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY`, `node node_modules/vitest/vitest.mjs run`. Chaque fichier a un témoin vert. « tentatives sortantes : 0 » à chaque course.

| id | gravité | où (dernière définition) | ce que fait le code | ce qu'il devrait faire, et d'où vient l'exigence | banc | rouge sur ee18deeb2c | rouge aussi sur a5949920d9 (prod) ? |
|---|---|---|---|---|---|---|---|
| **FAUTE-A2-sql-01** | **MAJEUR** (porte `planung:arbzg_streng` AUS par défaut : bloque sa bascule) | `arbzg_tag_befund`, 20261112402110_t37_arbzg_streng.sql:57 (`sum(ende - beginn) > 600`) | compte la durée BRUTE, pause comprise : 06:00-16:30 (630 brut) → refus `tag_plafond` | compter le NET, comme le client (`src/lib/arbzg.js` : `jeTag` = somme de `net`, net = brut − pause du plan) et comme le serveur lui-même (`netto_minuten` = 570 pour 06:00-16:30) ; §3 ArbZG compte le temps de travail sans les pauses | arbzg-brutto-abgelehnt.rouge.test.js | OUI | OUI |
| **FAUTE-A2-sql-02** | **MAJEUR** (même porte) | `arbzg_tag_befund`, même fichier:57 (jointure zuweisungen sans filtre de statut) | une Zuweisung `abgelehnt` pèse encore : MA refusé sur 06:00-12:00, posé sur 13:00-19:00 le même jour → refus `tag_plafond, ruhe` | ne compter que les Zuweisungen vivantes (offen, bestaetigt, pendeln), comme le plan KV du client où la personne remplacée quitte la case. Remarque liée : `arbzg_zuweisung_tor` (l.103 ; déclencheur posé en 20261112402180) ne se déclenche pas sur `update of status` : une Zuweisung remise de abgelehnt à offen n'est pas jugée | même fichier | OUI | OUI |
| **FAUTE-A2-sql-03** | **MAJEUR** | `buero_monat_offen` (trg_10 de buero_zeiten), 20260912170000_lohn_buero_prozesstabellen.sql:779 | ne juge que NEW.datum : un profil lohn.write sort par UPDATE une ligne d'un mois Büro CLOS vers un mois ouvert | juger aussi OLD.datum, comme le client (`src/modules/lohn/buero.js:412-414`, `wennOffen` sur les deux mois) et le commentaire de la migration (l.772-777 : « un mois clos refuse ») | buero-alter-monat.rouge.test.js | OUI | OUI |
| **FAUTE-A2-sql-04** | **MAJEUR** | `buero_freigabe_frei` (trg_11), même fichier:806 | ne juge que (NEW.datum, NEW.mitarbeiter_ref) : une ligne d'un salaire LIBÉRÉ change de mois ou de salarié | juger aussi (OLD.datum, OLD.mitarbeiter_ref), comme le client (`buero.js:415-420`, « MÊME VERROU, LES DEUX MOIS (S24/S40) ») | même fichier | OUI | OUI |
| **FAUTE-A2-sql-05** | **MAJEUR** (interrupteur `smart.staffelstab_lage`, AUS par défaut) | `smart_relais_mein_profil`, 20261112420300_smart_relais.sql:77 (utilisée par smart_relais_beantworten / _lage / _stellen) | profil de l'appelant = `drole` seul ; un compte qui tient le profil destinataire dans `droles` reçoit la cloche mais sa réponse est refusée (42501), erreur avalée par le client (`src/modules/smart/relaisRepository.js:50`) : la question reste « wartet » | accepter drole + droles, comme la cloche (`glocke_adressen`, 20261029180800 l.17-20 et l.54-56 : « les droles sont des droits déjà donnés ») | smart-relais-zweitprofil.rouge.test.js | OUI | OUI |

Aucun BLOQUANT.

### Mineurs (sans banc, raisonnés sur le code)

| id | où | constat | remarque |
|---|---|---|---|
| FAUTE-A2-sql-06 | `rechnung_zeitraum_zuordnen` 20260717360000_ln_rechnung_zeitraum.sql:416 ; `rechnung_zuordnen` 20260717300001_p4_ln_re_rpcs.sql:402 ; `rechnung_nr_zuordnen` 20260717360000:342 ; déclencheur `rechnung_zuordnung_erloes` 20261111400100_a_q_waechter_berliner_tag.sql:418 | le doublement du chiffre d'affaires (betrag_anteil vide → montant entier sur CHAQUE Baustelle) est **CONNU** (20261030050000_ext05 : RPC fermées au client, tables non lues). En plus, non écrit là-bas : `rechnung_zeitraum_zuordnen` rattache **toutes** les Baustellen ayant une Schicht dans la période, quel que soit le client ; `rechnung_zuordnen` sans dédoublonnage (deux appels sans request_id = deux lignes) | code mort aujourd'hui (service_role seul, aucun appelant) ; à corriger AVANT tout branchement d'écran sur rechnung_zuordnungen / agg_kosten_baustelle |
| FAUTE-A2-sql-07 | `uebernahme_zuruecknehmen` 20260912200000_chat_notif_dateien_je_zeile.sql:1279 ; `uebernahme_ln_und_rechnungen_zuruecknehmen` 20260912160000_ln_und_rechnungen_prozesstabellen.sql:1635 | retours arrière de reprise encore exécutables par service_role : `delete from notification_quittungen` et `delete from baustellen_fotos` SANS filtre (les quittungen du miroir vivant `kvs_notifstatus` partiraient aussi) ; `delete from leistungsnachweise where source_key like 'kv:%'` plus large que le préfixe de la reprise | contraire à « jamais de DELETE en prod, on archive » ; proposer : retirer EXECUTE à service_role ou supprimer les deux fonctions |
| FAUTE-A2-sql-08 | `uebernahme_bestaetigungen` 20261031099520:26 et `_aenderungen` 20261103176500:366 (appelées par le miroir `kvs_bestaetigungen`) | « Bestätigung zurücknehmen » efface l'entrée du KV (`src/modules/bestaetigung/repository.js:445`) ; le miroir ne fait que des upserts : la table garde la confirmation | table lue par aucun écran ; `kvs_bestaetigungen_paritaet` le montre en `ueberzaehlig`. Deviendrait MAJEUR si une lecture (porte de paie) se branche sur wochen_/schicht_bestaetigungen |
| FAUTE-A2-sql-09 | `uebernahme_plan_woche` 20261011140000_w532_k14_plan_montag_in_berlin.sql:401 | upsert par POSITION (`plan:<tag>:b<i>:t<d>:p<j>`), jamais de suppression : un Kasten retiré ou un ordre changé laisse des Schichten / lignes en trop | reprise ponctuelle (service_role), plus appelée par le miroir vivant ; même famille que S077-1 côté client |
| FAUTE-A2-sql-10 | `uebernahme_verwaltung` 20261111400100:503 ; `uebernahme_antraege` 20260912210000:1580 | compteurs rendus faux : `n_ub` écrasé à chaque salarié ; `found` après `on conflict do nothing` compte un rejeu comme « ohne erkannten Mann » | cosmétique, données justes |
| FAUTE-A2-sql-11 … -22 | buero, smart, josan, notification, uk, reprise | 12 mineurs de la lecture parallèle : buero_tag_nicht_doppelt ignore le statut storniert de la Schicht (faux refus d'un jour d'absence) ; smart_relais_lage doublons « wartet » ; smart_dauerauftraege_vorbereiten échéance d'avant la reprise ; smart_dauerauftrag_setzen plafond 20 sans verrou ; josan_lernen_garde refuse les profils secondaires ; notification_upsert course sans quelle_id et abgelehnt_am non remis à zéro ; uk_fristen_glocken retire une cloche écrite par un MA ; reprise_lohn_buero_aus_kv (virgule décimale ; mois clos sans photo perdu) ; reprise_durchfuehrung_aus_kv (jointure par nom) ; reprise_material_aus_kv (mouvement d'article inconnu perdu en silence) | détail fichier:ligne et scénarios : annexe B (ids B3, S2, S3, S4, J1, N1, N2, U1, R1-R4) |
| FAUTE-A2-sql-23 … -28 | kvs_ist, kvs_lohnsaetze, kvs_verwaltung_dokumente, kvs_verwaltung, kvs_kaskaden, kvs_dokumente, kvs_notifstatus_eintraege | 6 mineurs (dont 1 cosmétique) de l'échantillon kvs_ | annexe A (ids F1-F6) |

## 3. Vu, juste (une ligne chacun)

- rechnung_import_vorschlag, rechnung_vorschlag_generieren (auto_vorschlag non confirmé : rien n'est compté), rechnung_zuordnung_bestaetigen (idempotent) : vu, juste — hors la faute connue du montant (06).
- vorschuss_abzug_summen : vu, juste — même lecture que le client (`src/modules/antraege/repository.js:101`, `src/modules/lohn/logic.js:828` : liste `abzuege`, sinon une coupe `abzugBetrag ?? betrag` si `abgezogen`).
- vorschuss_abzug_monat_pruefen (toute somme changée d'un mois clos refuse, suppression comprise), vorschuss_ist_eigen, vorschuss_selbst_ids, vorschuss_nicht_selbst_an : vu, juste.
- arbzg_ausnahme_setzen (droit sonder.arbzg_ausnahme, motif et base légale exigés, 55000 si AUS), arbzg_streng_an, arbzg_tor_faellig (exemptions serveur), arbzg_tag_pruefen, arbzg_schicht_tor : vu, juste. Service de nuit imputé au jour de début : même tranche que le client (Q3 du 16.10).
- fuhrpark_protokoll_zeit_fehler, fuhrpark_protokoll_wann, fuhrpark_protokoll_datum(_an) : vu, juste — miroir exact de `src/modules/fuhrpark/protokollZeit.js:96-108`.
- zuweisung_verbuchung (heures nettes via netto_minuten, retrait au changement de MA / Schicht / version), zuweisung_basis, zuweisung_deadline_reset, zuweisung_benachrichtigen, zuweisung_ln_anfordern, zuweisung_antwort_anwenden (non appelable par le client, appelée par des RPC gardées) : vu, juste.
- uebernahme_stammdaten, uebernahme_rechnungzuordnung_kv (sans baustelle_id : aucun chiffre compté), uebernahme_ln_und_rechnungen : vu, juste.
- kvl_ (19), uk_ (hors U1), sd_ (10), todo_ (3), profil_ (2), smart_/josan_/notification_ hors fiches : vu, juste — liste nominative en annexe B.
- kvs_ : 43 lues en entier, liste nominative et « vu, juste » en annexe A.

## 4. Pas lu, ou pas vérifié, et pourquoi

- uebernahme_ : 20 fonctions survolées seulement (relevé des écritures, pas de lecture ligne à ligne) : ce sont des reprises ponctuelles de septembre-octobre, service_role seul, sans appelant vivant. Liste : antraege lue, mais pas anzeige_standard, chat_notif_dateien (357 lignes), erinnerungen, kontrolle, ln_kv, lnanfragen_kv, lnklaerung_kv, notation, personalakte, plan_index, planung_schichten, planungsfaelle, qualis, rechnreg_kv, rueckmeldungen, sakrakanal_kv, sonstige_antraege, tankbelegzuordnung_kv, verf_wa_psaq_showroom, verwaltung_personal_notation.
- kvs_ : 209 survolées (voir §1). Échantillon choisi : paie, heures, congés, clôture de mois, droits, suppression / dédoublonnage.
- L'état réel des interrupteurs (arbzg_streng, staffelstab_lage, miroirs kv_spiegel) en staging et en prod : non lu (pas indispensable ; règle : pas de prod sans nécessité). La gravité des fautes 01, 02, 05 suppose la bascule à venir.
- Les mineurs 06 à 28 n'ont pas de banc (raisonnés sur le code). Les mineurs 11-28 viennent de la lecture parallèle et n'ont pas été rejoués un par un.

## 5. Piste reçue de M2.a2-plan (hors des 17 préfixes, demandée par M2) : plan_woche_schreiben et les semaines archivées (T21)

- `plan_woche_schreiben` (dernière définition : garde « 20261112431170 T21 : une semaine archivée ne s'écrit plus ») refuse l'écriture (`ok:false, code:'woche_archiviert'`) quand `read_from["planung:woche_archivieren"] = "an"`, que la semaine n'a qu'une ligne archivée et que l'appelant a plan.write ; `plan_woche_schreiben_zeile` passe par elle (refus → aucune copie KV). `plan_woche_archivieren` refuse lui-même quand l'interrupteur n'est pas « an ». **Vu, juste** pour le cas de la piste (onglet resté ouvert après archivage, interrupteur AN).
- FAUTE-A2-sql-29 (mineur) : si des semaines ont été archivées puis l'interrupteur remis AUS (retour arrière documenté de T21), la garde tombe et l'écriture repart dans la semaine archivée (`perform … for update` et `v_monday` lisent la ligne « archivée comprise »), alors que `plan_woche_lesen` (`deleted_at is null`) ne la montre plus : écriture invisible. Proposer : garde indépendante de l'interrupteur pour les lignes déjà archivées, ou désarchiver au retour AUS. Non prouvé par banc (lecture).

---

## Annexe A — échantillon kvs_ (lecture parallèle, texte d'origine)

### Relecture métier SQL — fonctions public.kvs_* (échantillon raisonné)

Lecture seule. Aucun test lancé, aucune modification du dépôt, aucun réseau.
Source lue : `fn/kvs.sql` (264 fonctions, dernière définition après rejeu en PGlite), avec les commentaires des migrations et le code client.

## 0. Ce qu'il faut savoir avant tout (ça change les priorités)

- **Aucune des 264 fonctions kvs_* n'est exécutable par `anon` ni par `authenticated`** (toutes les lignes d'en-tête disent `anon=false auth=false`, et chaque migration fait `revoke all … from public, anon, authenticated`).
  **La priorité 1 (« DEFINER + auth=true qui écrit ») est donc VIDE.** Aucun client ne peut appeler une kvs_* directement.
- Ce sont des **miroirs** : clé `app_state` (KV) → table relationnelle. Qui les appelle :
  - le déclencheur `kv_spiegel_trg()` (AFTER INSERT/UPDATE/DELETE sur `app_state`, 20261026230000_kv_spiegel_grundlage.sql:197). Il tourne **dans la transaction de l'écriture KV**, après les contrôles de droits de cette écriture (RLS / portes d'écriture). La ligne `app_state` est verrouillée, donc deux écritures de la même clé passent l'une après l'autre. Le miroir est éteint tant que `app_config.kv_spiegel.<domaine>` ≠ `an`. Une erreur va dans `kv_spiegel_fehler` et ne fait jamais échouer l'écriture KV ;
  - `kv_spiegel_angleichen`, les `*_form_fuellen` et les `*_spiegel_angleichen` : tous révoqués, appelés seulement par le SQL de déploiement ;
  - `kv_paritaet_lesen` (rôle read-only seulement) : appelle les `*_paritaet`, ne rend que des nombres ;
  - **une seule porte client** : `dokumente_fiches_folgen` (SECURITY DEFINER, `grant execute to authenticated`, 20261103171100_lotb_dokumente_blob_nachzug.sql:332). Elle appelle `kvs_dokumente`. Je l'ai lue : elle refuse tout appel hors de la « porte » (`dokumente_direkt_aktiv` compare un réglage local de la transaction à `txid|clé|version`, et un client PostgREST ne peut pas poser ce réglage), puis elle revérifie la version de la ligne `app_state`. **Vu, juste.**
- Question (c) : pour les kvs_*, le contrôle de l'appelant se fait **en amont** (sur l'écriture KV), pas dans la fonction. C'est cohérent avec les droits constatés. Je n'ai trouvé aucune kvs_* SECURITY DEFINER appelable sans contrôle.
- 126 fonctions `*_paritaet` : toutes STABLE, sans insert/update/delete (contrôlé par grep sur leurs corps). Elles ne font que compter.
- 93 fonctions sont de simples enveloppes `kv4_spiegeln(domaine, table, spec, …)`. Leur logique commune est dans `kv4_spiegeln` (dernière définition : 20261103176500_lot_g2_spiegel_inkrementell.sql), que j'ai lue. Clé `(quelle = clé KV, teil, eintrag_id)`, upsert gardé par `kv_version`, suppression limitée à la clé (`quelle = p_key`). **Vu, juste.**
  Contrôle automatique : pour les 87 couples enveloppe/parité, le domaine, la table et la spec sont identiques (0 écart). Les 6 `*_voll` sont bien ceux inscrits au registre (`update kv_spiegel_quellen set funktion = …_voll`). Le registre n'a aucune clé en double, et aucun préfixe n'en masque un autre.
  Contrôle automatique : toutes les comparaisons `left(source_key, N) = '…|'` ont un N égal à la longueur du texte (0 écart).

## 1. Fonctions lues en entier (43) et critère de choix

Critère P2 (argent, paie, heures, droits, clôture de mois) :
kvs_lohn, kvs_lohnsaetze, kvs_lohnsaetze_voll, kvs_lohnsaetze_form_fuellen, kvs_lohnklaerung, kvs_lohnabschluss, kvs_lohnkonfig, kvs_monatsabschluss, kvs_monatsabschluss_voll, kvs_monatsabschluss_form_fuellen, kvs_ist, kvs_ist_person, kvs_zeitbefunde, kvs_verwaltung (comptes de congés), kvs_verwaltung_dokumente (pièces qui conditionnent `planbar`), kvs_fuelwk (€ carburant), kvs_bareme, kvs_verf (disponibilités), kvs_elkontrolle, kvs_bestaetigungen, kvs_bestaetigungen_voll, kvs_bestaetigungen_paritaet, kvs_stammdaten, kvs_sd_ablegen (fiches personnel), kvs_personalakte, kvs_personalakte_zugriffe (journal des accès médicaux), kvs_dispoprofile (`drole`), kvs_uk_liste, kvs_unterkunft_entscheidungen.

Critère « logique propre, non triviale » (tout ce qui n'est pas une enveloppe kv4, et touche à la suppression ou au dédoublonnage) :
kvs_dokumente, kvs_dokumente_aenderungen, kvs_kaskaden, kvs_kaskaden_voll, kvs_praesenz (domaine à préfixe), kvs_geo_cache (3 domaines à préfixe), kvs_notifstatus, kvs_notifstatus_eintraege, kvs_sentinelle, kvs_dokumentationen, kvs_dokumentationen_stand, kvs_akten, kvs_material, kvs_plan_index.

Lues en partie (12 : clés d'insertion, de conflit et de suppression, gardes et retours ; corps des colonnes survolé) :
kvs_erinner, kvs_wa, kvs_psaq, kvs_dossiers, kvs_fuhrpark, kvs_fuhrpark_fahrzeuge, kvs_dokumentregister, kvs_dokumentregister_zeiger, kvs_verf_wert, kvs_sentinelle_voll, kvs_material_voll, kvs_notifstatus_lesbar.

Hors kvs_*, lues pour comprendre l'appel : kv_spiegel_trg, kv_spiegel_angleichen, kv4_spiegeln, kv_paritaet_lesen, dokumente_fiches_folgen, dokumente_direkt_aktiv, ext28_dokument_cas_basis, kv_ts, kv_datum.

## 2. Fonctions seulement survolées (209)

84 enveloppes kv4_spiegeln (nom, en-tête, appel unique ; spec comparée à la parité) :
kvs_abschluss kvs_admin_reset_audit kvs_anschlaege kvs_anschlag_lesungen kvs_antraege kvs_anwesen kvs_app_ui kvs_auditmappen kvs_aufgabenerinnerung kvs_aufgabenerinnerung_zurueck kvs_azkkorrektur kvs_baustelle_delete_audit kvs_baustellenfotos kvs_baustellenfotos_papierkorb kvs_brett kvs_brettack kvs_buero kvs_bueroabschluss kvs_buerokonfig kvs_chat kvs_chatindex kvs_dateien_archiv kvs_dateien_status kvs_datencenter kvs_dispomsgs kvs_distanzmatrix kvs_dokumentation_regeln kvs_dokumentkatalog kvs_durchfuehrung kvs_erloeszuordnung kvs_fahrgemeinschaft kvs_fahrgemeinschaft_papierkorb kvs_fahrgemeinschaft_probleme kvs_fahrgemeinschaft_regeln kvs_fahrgemeinschaft_vorschlaege kvs_fahrgemeinschaften kvs_fileindex kvs_finanzen kvs_fuelreq kvs_hinweise kvs_ketten kvs_koordination kvs_kundenkataloge kvs_lehren kvs_ln kvs_ln_postfach kvs_lnanfragen kvs_lnklaerung kvs_lohnexporte kvs_lohnfreigabe kvs_lohnkonditionen kvs_lohnkosten kvs_lohnsonderfall kvs_msgs kvs_nachfassen kvs_nachtraege kvs_nachweis kvs_nichtkonformitaeten kvs_notation kvs_planungsfaelle kvs_projekte kvs_qm_freigaben kvs_qualis kvs_rechnreg kvs_rechnungzuordnung kvs_sakrakanal kvs_showroom kvs_smart_bilanz kvs_sonstige_antraege kvs_statistik kvs_statistik_befunde kvs_statistik_entscheidungen kvs_statistik_wirtschaftregeln kvs_steuerfaelle kvs_tankbelegzuordnung kvs_unterkunft kvs_unterkunft_elmarke kvs_unterkunft_entscheidung_regeln kvs_unterkunft_regeln kvs_unterkunft_vertraege kvs_unterkunft_zahlungen kvs_unterkunft_zuordnungen kvs_warueck kvs_woerterbuch 

125 fonctions de parité (lecture seule ; contrôlées par grep : STABLE, aucune écriture ; corps non lus un par un) :
kvs_abschluss_paritaet kvs_admin_reset_audit_paritaet kvs_akten_paritaet kvs_anschlaege_paritaet kvs_anschlag_lesungen_paritaet kvs_antraege_paritaet kvs_anwesen_paritaet kvs_app_ui_paritaet kvs_auditmappen_paritaet kvs_aufgabenerinnerung_paritaet kvs_aufgabenerinnerung_zurueck_paritaet kvs_azkkorrektur_paritaet kvs_bareme_paritaet kvs_baustelle_delete_audit_paritaet kvs_baustellenfotos_papierkorb_paritaet kvs_baustellenfotos_paritaet kvs_brett_paritaet kvs_brettack_paritaet kvs_buero_paritaet kvs_bueroabschluss_paritaet kvs_buerokonfig_paritaet kvs_chat_paritaet kvs_chatindex_paritaet kvs_dateien_archiv_paritaet kvs_dateien_status_paritaet kvs_datencenter_paritaet kvs_dispomsgs_paritaet kvs_dispoprofile_paritaet kvs_distanzmatrix_paritaet kvs_dokumentation_regeln_paritaet kvs_dokumentationen_paritaet kvs_dokumente_paritaet kvs_dokumentkatalog_paritaet kvs_dokumentregister_paritaet kvs_dokumentregister_zeiger_paritaet kvs_dossiers_paritaet kvs_durchfuehrung_paritaet kvs_elkontrolle_paritaet kvs_erinner_paritaet kvs_erloeszuordnung_paritaet kvs_fahrgemeinschaft_papierkorb_paritaet kvs_fahrgemeinschaft_paritaet kvs_fahrgemeinschaft_probleme_paritaet kvs_fahrgemeinschaft_regeln_paritaet kvs_fahrgemeinschaft_vorschlaege_paritaet kvs_fahrgemeinschaften_paritaet kvs_fileindex_paritaet kvs_finanzen_paritaet kvs_fuelreq_paritaet kvs_fuelwk_paritaet kvs_fuhrpark_fahrzeuge_paritaet kvs_fuhrpark_paritaet kvs_geo_cache_paritaet kvs_geo_paritaet kvs_geoadr_paritaet kvs_hinweise_paritaet kvs_ist_paritaet kvs_kaskaden_paritaet kvs_ketten_paritaet kvs_koordination_paritaet kvs_kundenkataloge_paritaet kvs_lehren_paritaet kvs_ln_paritaet kvs_ln_postfach_paritaet kvs_lnanfragen_paritaet kvs_lnklaerung_paritaet kvs_lohn_paritaet kvs_lohnabschluss_paritaet kvs_lohnexporte_paritaet kvs_lohnfreigabe_paritaet kvs_lohnklaerung_paritaet kvs_lohnkonditionen_paritaet kvs_lohnkonfig_paritaet kvs_lohnkosten_paritaet kvs_lohnsaetze_paritaet kvs_lohnsonderfall_paritaet kvs_material_paritaet kvs_monatsabschluss_paritaet kvs_msgs_paritaet kvs_nachfassen_paritaet kvs_nachtraege_paritaet kvs_nachweis_paritaet kvs_nichtkonformitaeten_paritaet kvs_notation_paritaet kvs_notifstatus_paritaet kvs_personalakte_paritaet kvs_personalakte_zugriffe_paritaet kvs_plan_index_paritaet kvs_plan_paritaet kvs_planungsfaelle_paritaet kvs_praesenz_paritaet kvs_projekte_paritaet kvs_psaq_paritaet kvs_qm_freigaben_paritaet kvs_qualis_paritaet kvs_rechnreg_paritaet kvs_rechnungzuordnung_paritaet kvs_route_paritaet kvs_sakrakanal_paritaet kvs_sentinelle_paritaet kvs_showroom_paritaet kvs_smart_bilanz_paritaet kvs_sonstige_antraege_paritaet kvs_stammdaten_paritaet kvs_statistik_befunde_paritaet kvs_statistik_entscheidungen_paritaet kvs_statistik_paritaet kvs_statistik_wirtschaftregeln_paritaet kvs_steuerfaelle_paritaet kvs_tankbelegzuordnung_paritaet kvs_unterkunft_elmarke_paritaet kvs_unterkunft_entscheidung_regeln_paritaet kvs_unterkunft_entscheidungen_paritaet kvs_unterkunft_paritaet kvs_unterkunft_regeln_paritaet kvs_unterkunft_vertraege_paritaet kvs_unterkunft_zahlungen_paritaet kvs_unterkunft_zuordnungen_paritaet kvs_verf_paritaet kvs_verwaltung_dokumente_paritaet kvs_verwaltung_paritaet kvs_wa_paritaet kvs_warueck_paritaet kvs_woerterbuch_paritaet kvs_zeitbefunde_paritaet 

## 3. Fautes suspectées

Aucune faute BLOQUANT. Aucune faute MAJEUR au sens strict. Cinq points mineurs, dont un cosmétique.

### F1 — kvs_ist : après une renumérotation des rangées, le lien vers la personne peut rester faux si l'entrée déplacée est identique à l'ancienne
- **Où** : 20261112418590_itfails_c2_kvs_ist_occupant.sql:29 (comparaison ligne 48, upsert lignes 76-80).
- **Ce que fait le code** : la clé de `ist_zeiten` est la **position** (`woche_tag, block_idx, tag_idx, pos_idx`). Le miroir ne réécrit une rangée que si son JSON change (`a.daten is distinct from n.daten`). La personne (`mitarbeiter_id`, `ma_name`) n'est recalculée (via `kvs_ist_person`, qui lit `plan:week`) **que lors d'une réécriture**.
- **Ce qu'il devrait faire** : l'en-tête de la migration (constat r1) exige qu'après « Zeile löschen » la rangée ne garde plus « le nom ni l'id de l'ancien occupant ». Le correctif ne joue que si l'entrée change.
- **Scénario inventé** : semaine 2026-W47, bloc 0, jour 2. Rangée 0 = ouvrier A, rangée 1 = ouvrier B. Les deux entrées sont identiques et sans maId ni name : `{von:"07:00", bis:"16:00", st:"ok", plan:540, ts:"2026-11-18T17:00:00Z"}` (validation groupée). A est retiré, l'app réécrit `state:ist` renuméroté, et l'entrée de B passe en rangée 0. Pour la rangée 0, ancien = nouveau : rien n'est écrit, donc `ist_zeiten` dit toujours **A** pour la rangée 0. La rangée 1 est supprimée. Le miroir attribue les heures de B à A.
- **Gravité proposée** : mineur. La migration affirme « aucun calcul ne lit ist_zeiten (la paie lit le KV) ». Cela deviendrait MAJEUR le jour où une lecture (heures, ArbZG, paie) se branche sur la table.
- **Certitude** : haute sur le mécanisme. Moyenne sur la fréquence (il faut deux entrées identiques sans maId).

### F2 — kvs_lohnsaetze et kvs_verwaltung_dokumente : quand la garde « > 20 retraits » se déclenche, les retraits sautés ne sont jamais rejoués
- **Où** : kvs_lohnsaetze, 20261031560100_r3637_u3l_kvs_lohnsaetze_geaendert_von.sql:23 (garde ligne 93) ; kvs_verwaltung_dokumente, 20261027030500_planbar_folgt_sperrregel.sql:205 (garde ligne 332).
- **Ce que fait le code** : si une écriture retire plus de 20 taux (ou pièces), rien n'est retiré et un `PKV02` est noté. Le nouveau KV devient pourtant l'« ancien » de l'écriture suivante, donc ces retraits ne sont plus jamais proposés. Le taux reste actif dans `lohn_stundensaetze` (ligne `gueltig_ab = 1970-01-01`).
- **Exigence** : l'en-tête de 20261026231200_kvs_lohnsaetze.sql dit « la parité les montre en `ueberzaehlig`, un humain décide ». La conception est donc voulue. Mais rien ne rattrape automatiquement l'écart, et `read_from.lohn = tables` est mesuré en prod (même en-tête).
- **Scénario inventé** : un écran supprime d'un coup les taux spéciaux de 25 intérimaires (fin de chantier). La garde se déclenche, et les 25 taux restent dans la table. Un intérimaire réembauché un mois plus tard serait payé à l'ancien taux spécial si un lecteur fait confiance à la table. Le rapprochement client `lohnAbgleichen` (« le KV gagne, un taux absent du KV est retiré ») compense **seulement s'il tourne encore**.
- **Gravité proposée** : mineur (choix documenté, visible par la parité). À surveiller : `kv_spiegel_fehler` où `sqlstate = 'PKV02'`.
- **Certitude** : haute sur le mécanisme. Faible sur l'impact réel (je n'ai pas vérifié que `lohnAbgleichen` est toujours actif).

### F3 — kvs_verwaltung et kvs_kaskaden : si une clé est supprimée puis recréée, le miroir se fige sans le dire
- **Où** : kvs_verwaltung, 20261111400100_a_q_waechter_berliner_tag.sql:272 (`p_neu is null → return` ligne 289, garde ligne 320) ; kvs_kaskaden, 20261031020000_fix_kvs_kaskaden_alle_eintraege.sql:45 (ligne 61, garde ligne 107).
- **Ce que fait le code** : à la suppression de la clé, rien n'est retiré, donc les lignes gardent leur `kv_version` (par exemple 1 055). La version `app_state` est propre à chaque clé et repart de 0 ou 1 si la clé est recréée. Toute écriture suivante échoue alors sur `kv_version <= excluded.kv_version`, **sans erreur notée**, jusqu'à ce que la nouvelle version dépasse l'ancienne.
- **Exigence** : `kv4_spiegeln` et les autres miroirs vident les lignes de la clé à sa disparition (« la clé a disparu du KV : ses lignes partent »). Ces deux miroirs-là ne le font pas.
- **Scénario inventé** : `state:verwaltung` en v1 055 est supprimée par une restauration manuelle, puis réécrite (v1). Le compte de congés d'un ouvrier passe de 24 à 26 jours au KV, mais `urlaub_konto` reste à 24 pendant plus de 1 000 écritures.
- **Gravité proposée** : mineur. Je n'ai trouvé **aucun chemin** qui supprime ces clés dans `src` (la remise à zéro d'usine passe par `sSet`, donc la version continue).
- **Certitude** : haute sur le mécanisme, faible sur la probabilité.

### F4 — kvs_dokumente : la suppression ne se limite pas aux lignes du miroir, alors que la table accepte aussi des écritures directes
- **Où** : 20261103120900_perf_dokumente_schreiben.sql:156 (suppressions lignes 189 et 233-234).
- **Ce que fait le code** : à l'alignement complet (`p_alt` NULL), toute ligne de `ausgangsdokumente` absente du KV est effacée, **sans** le filtre `daten is not null` que tous les autres miroirs appliquent (« seules les lignes posées par le miroir partent »). Or la policy `ausgangsdokumente_schreiben` (20260929010000:94, `for all … authorize('dateien.write')`) permet à un client autorisé d'écrire directement dans la table. Je n'ai pas trouvé de `revoke` explicite (les droits par défaut de Supabase s'appliqueraient). Par ailleurs, `ext28_dokument_cas_basis` fait confiance à `ausgangsdokumente.kv_version` pour son CAS par fiche.
- **Scénario inventé** : un utilisateur qui a `dateien.write` insère une ligne par l'API REST. Au prochain alignement, elle disparaît sans trace. Autre cas : il abaisse `kv_version` sur une fiche, et le CAS « fiche » laisse passer une écriture qui aurait dû finir en « kollision ».
- **Gravité proposée** : mineur. Il faut un utilisateur déjà autorisé à écrire les documents, et aucun code client n'écrit cette table.
- **Certitude** : faible à moyenne (droits effectifs de la table non vérifiés). Remède simple : policy en lecture seule, comme `dispo_profile` ou `rest_kv_eintraege`.

### F5 — kvs_notifstatus_eintraege : un même couple (lecteur, notification) peut sortir deux fois
- **Où** : 20261027010800_kvs_notifstatus.sql:40 (`union all` lignes 61-62).
- **Ce que fait le code** : un objet sous la clé `global` **et** une clé plate de l'ancien format avec le même id produisent tous deux `('global', id)`. L'ordre d'un `union all` n'est pas garanti, donc la ligne gagnante peut changer d'une écriture à l'autre.
- **Gravité** : mineur. **Certitude** : faible, car le format « global » imbriqué n'est pas documenté comme utilisé (en-tête : `ma:` et `dispo:` seulement).

### F6 — kvs_kaskaden : compteur « geschlossen » faux (cosmétique)
- 20261031020000_fix_kvs_kaskaden_alle_eintraege.sql:88 : `get diagnostics v_zu = row_count` remplace le compteur à chaque tour de boucle au lieu de l'additionner. Seule la valeur de retour est fausse, les données sont justes. Mineur, certitude haute.

## 4. « Vu, juste » (lues sans faute retenue)

- kvs_lohn — vu, juste (enveloppe kv4, liste).
- kvs_lohnsaetze — vu, juste hors F2 (même règle « 1970 = depuis toujours » que lohnsatz_schreiben ; arrondi à 4 décimales ; pas de garde de version, mais les écritures sont sérialisées par la ligne KV).
- kvs_lohnsaetze_voll, kvs_lohnsaetze_form_fuellen — vu, juste.
- kvs_lohnklaerung — vu, juste (clé source_key, longueur du préfixe 19 correcte, verworfen_grund rempli si verworfen).
- kvs_lohnabschluss — vu, juste (la reprise passe par `null`, pas par une suppression, côté client legacy/App.jsx:16488, donc `zurueckgenommen_am` est bien posé).
- kvs_lohnkonfig — vu, juste.
- kvs_monatsabschluss, _voll, _form_fuellen — vu, juste (états limités à geschlossen/offen comme modules/abschluss/repository.js ; filtre AAAA-MM).
- kvs_ist_person — vu, juste (« le doute ne fabrique pas de lien »).
- kvs_ist — juste hors F1.
- kvs_zeitbefunde — vu, juste.
- kvs_verwaltung — vu, juste hors F3 (une ligne par (personne, année), `jahr` présent côté client).
- kvs_verwaltung_dokumente — vu, juste hors F2 (types éteints, jamais effacés ; pièces à la corbeille).
- kvs_fuelwk — vu, juste (€ arrondi à 2 décimales).
- kvs_bareme — vu, juste (abIso est une date AAAA-MM-JJ côté client, donc pas de décalage de fuseau).
- kvs_verf, kvs_verf_wert — vu, juste (tables NOT NULL : une entrée sans personne part en erreur notée, pas en doublon).
- kvs_elkontrolle — vu, juste (même remarque NOT NULL).
- kvs_bestaetigungen, _voll, _paritaet — vu, juste (conf et conf2 ont des `quelle` distinctes dans la table kv4).
- kvs_stammdaten, kvs_sd_ablegen — vu, juste (l'astuce PKV01 annule les effets d'une réécriture identique).
- kvs_personalakte, kvs_personalakte_zugriffe — vu, juste.
- kvs_dispoprofile — vu, juste (table sans policy d'écriture ; `drole` n'est lu par aucune fonction de droits).
- kvs_uk_liste, kvs_unterkunft_entscheidungen — vu, juste (liste de tables blanche ; nom de table cité par %I).
- kvs_dokumente_aenderungen — vu, juste.
- kvs_dokumente — juste hors F4 (raccourci « teil » protégé par empreinte).
- kvs_kaskaden_voll — vu, juste ; kvs_kaskaden — juste hors F3/F6.
- kvs_praesenz — vu, juste (domaine à préfixe, lignes limitées à `tag` de la clé).
- kvs_geo_cache — vu, juste (une ligne par clé, 3 préfixes).
- kvs_notifstatus — vu, juste hors F5.
- kvs_sentinelle — vu, juste (insertion seule, `on conflict do nothing`).
- kvs_dokumentationen, kvs_dokumentationen_stand, kvs_akten — vu, juste.
- kvs_material — vu, juste.
- kvs_plan_index — vu, juste.
- Lues en partie (erinner, wa, psaq, dossiers, fuhrpark, fuhrpark_fahrzeuge, dokumentregister, dokumentregister_zeiger, sentinelle_voll, material_voll, notifstatus_lesbar) : clés de conflit et de suppression cohérentes, rien de suspect sur ce que j'ai lu.

## 5. Ce que je n'ai PAS fait ou vérifié

- Je n'ai pas lu un par un les 84 corps d'enveloppes ni les 125 corps de parité (contrôles automatiques seulement, voir §0).
- Je n'ai pas vérifié l'état réel des interrupteurs `app_config.kv_spiegel.*` ni `read_from` en prod. Plusieurs fautes ne comptent que si le miroir est allumé ou si une lecture se branche sur la table.
- Je n'ai pas vérifié les droits effectifs (GRANT par défaut) de `ausgangsdokumente` (F4).
- Je n'ai pas relu `uebernahme_bestaetigungen*`, `lohnsaetze_aus_bloc`, `sd_fiche_ablegen`, `kv4_teile` ni `kv_mitarbeiter_id` (appelées, hors périmètre kvs_*).
- Je n'ai lancé aucun test (le banc existant `w4-lese-quellen.test.js` compare déjà les specs serveur et client).

---

## Annexe B — smart_, kvl_, uk_, sd_, notification_, josan_, reprise_, buero_, todo_, profil_ (lecture parallèle, texte d'origine ; B1, B2, S1 = fautes 03, 04, 05 ci-dessus)

### Audit métier SQL — préfixes divers (relecture, lecture seule)

Matière : `scratchpad/fn/{smart,kvl,uk,sd,notification,josan,reprise,buero,todo,profil}.sql`
(84 fonctions), `fn/TRIGGERS.tsv`, migrations sources, code client `src/`.
Les numéros « migration:ligne » renvoient au `create or replace function` de la
DERNIÈRE migration (par ordre de nom) qui définit la fonction.
Aucune commande n'a modifié le dépôt, aucun test lancé, aucun réseau.

Gravité : BLOQUANT / MAJEUR / mineur. Certitude : haute / moyenne / basse.

---

## Synthèse des fautes suspectées

| # | Fonction | Gravité | Certitude |
|---|----------|---------|-----------|
| B1 | buero_monat_offen | MAJEUR | haute |
| B2 | buero_freigabe_frei | MAJEUR | haute |
| B3 | buero_tag_nicht_doppelt | mineur→MAJEUR | moyenne |
| S1 | smart_relais_mein_profil (+ lage / beantworten / stellen) | MAJEUR (derrière un interrupteur AUS) | moyenne-haute |
| S2 | smart_relais_lage (doublons « wartet ») | mineur | haute |
| S3 | smart_dauerauftraege_vorbereiten (échéance d'avant la reprise / le changement) | mineur | haute |
| S4 | smart_dauerauftrag_setzen (plafond 20 sans verrou) | mineur | haute |
| J1 | josan_lernen_garde (profils secondaires refusés) | mineur | moyenne |
| N1 | notification_upsert (branche sans quelle_id : course) | mineur | haute |
| N2 | notification_upsert (abgelehnt_am non remis à zéro) | mineur | haute |
| U1 | uk_fristen_glocken (retrait d'une cloche MA « fremd ») | mineur | moyenne |
| R1 | reprise_lohn_buero_aus_kv (virgule décimale → plantage) | mineur | haute |
| R2 | reprise_lohn_buero_aus_kv (mois clos sans photo : ni ouvert, ni verlauf) | mineur | haute |
| R3 | reprise_durchfuehrung_aus_kv (jointure par nom → erreur ON CONFLICT) | mineur | moyenne |
| R4 | reprise_material_aus_kv (mouvements d'un article inconnu perdus en silence ; types inconnus → « ausgabe ») | mineur | moyenne |

Aucun BLOQUANT trouvé.

---

## buero (4 fonctions)

### B1 — buero_monat_offen — MAJEUR, certitude haute
- Où : `supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:779` (déclencheur `trg_10_monat_offen`, BEFORE INSERT OR UPDATE sur `buero_zeiten`, l.796).
- Ce que fait le code : ne regarde que `new.datum`. Un UPDATE qui SORT une ligne d'un mois clos (ancienne date dans le mois clos, nouvelle date dans un mois ouvert) passe.
- Ce qu'il devrait faire : sur UPDATE, refuser aussi si `old.datum` est dans un mois clos (et si `old` ≠ `new` sur un mois clos).
- Exigence : commentaire de la migration l.772-777 (« Une écriture directe (import, reprise manuelle, RPC futur) passait par-dessus. Ici, un mois clos refuse ») ; le client vérifie LES DEUX mois : `src/modules/lohn/buero.js:412-414` (`wennOffen(e.datum)` puis `wennOffen(neuDatum)`). L'écran et le serveur ne disent donc pas la même règle.
- Scénario : octobre 2026 clos (`buero_monatsabschluss.status='geschlossen'`). Un compte `lohn.write` fait `update buero_zeiten set datum='2026-11-03' where id=<ligne du 2026-10-14, 8 h>`. Le déclencheur lit « 2026-11 » → ouvert → accepté. Les 8 h quittent octobre après clôture : la photo d'octobre ne correspond plus aux lignes.
- Note : pas de DELETE possible (aucune policy delete), donc seul l'UPDATE est en cause.

### B2 — buero_freigabe_frei — MAJEUR, certitude haute
- Où : `20260912170000_lohn_buero_prozesstabellen.sql:806` (déclencheur `trg_11_freigabe_frei`, l.826).
- Ce que fait le code : ne teste que `(to_char(new.datum,'YYYY-MM'), new.mitarbeiter_ref)`.
- Ce qu'il devrait faire : sur UPDATE, tester aussi `(old.datum, old.mitarbeiter_ref)`.
- Exigence : client `src/modules/lohn/buero.js:415-420` (« MÊME VERROU, LES DEUX MOIS (S24/S40) : corriger une heure déjà libérée … le chiffre annoncé au salarié cesserait d'être vrai »), boucle sur l'ancien ET le nouveau mois.
- Scénarios : (1) salarié fictif « MA-07 », lohn d'octobre `freigegeben`. Update d'une ligne d'octobre vers novembre → accepté, le chiffre libéré d'octobre change. (2) même ligne, `mitarbeiter_ref` changé de MA-07 (libéré) vers MA-08 (non libéré) → accepté, MA-07 perd des heures déjà annoncées.

### B3 — buero_tag_nicht_doppelt — mineur à MAJEUR, certitude moyenne
- Où : `20260912170000_lohn_buero_prozesstabellen.sql:844` (condition `z.status <> 'abgelehnt'` l.860).
- Ce que fait le code : refuse un jour d'absence bureau (urlaub, krank…) dès qu'une Zuweisung non refusée existe ce jour-là, sans regarder le statut de la Schicht (`schichten.status` : `storniert`, `ausfall_bezahlt`, `ausfall_unbezahlt`).
- Ce qu'il devrait faire : ignorer les Schichten stornées (au moins `storniert`), comme d'autres contrôles le font (« les Schichten storniert/Ausfall sont ignorés », `20260717100001_p2_bestaetigung_rpcs.sql:266`).
- Scénario : MA-07 planifié le 14.10 sur BS-014, Schicht passée `storniert`, Zuweisung restée `bestaetigt`. Le Lohnbüro saisit « Urlaub 14.10 » → refus 23514 « bereits auf einer Baustelle geführt ». Faux refus (pas de perte de donnée, mais blocage de saisie). Pour `ausfall_bezahlt`, le doublon payé est peut-être voulu : à trancher.
- Autre remarque : ce déclencheur n'a pas l'échappatoire `josan.intern` des deux autres ; si le miroir KV écrit ces lignes, il peut lever. Non vérifié.

### buero_kv_monat_geschlossen — vu, juste
Lecture seule, regex mois stricte, `status` ≠ 'offen'. Pas d'écriture.

---

## smart (21 fonctions)

### S1 — smart_relais_mein_profil (et donc smart_relais_lage / _beantworten / _stellen) — MAJEUR (interrupteur `smart.staffelstab_lage` AUS par défaut), certitude moyenne-haute
- Où : `supabase/migrations/20261112420300_smart_relais.sql:77` ; utilisée l.131 (beantworten), l.163 (lage), stellen.
- Ce que fait le code : le « profil » de l'appelant = `drole` seul (ou 'mitarbeiter'). `profiles.droles` (profils secondaires) est ignoré.
- Ce qu'il devrait faire : accepter tout profil que le compte détient (`drole` + `droles`), comme la cloche le fait : `glocke_adressen`/`glocke_empfaenger` (`20261029180800_r35_ma_konto_ohne_dispo_marke.sql:55-56`) livrent « dispo:X » aussi aux comptes qui ont X dans `droles` (« les droles sont des droits déjà donnés », même fichier l.17-20).
- Scénario : compte fictif drole='lohn', droles={'verwaltung'}. Une question est relayée à « dispo:verwaltung ». La cloche sonne chez lui ; il répond depuis la cloche → `relaisBeantworten` (`src/modules/smart/relaisRepository.js:50`) → serveur : pr='lohn' ≠ an_profil='verwaltung' → 42501, avalé par le `catch { return null }` du client. La question reste « wartet auf dich » chez la Verwaltung et le demandeur ne voit jamais la réponse dans sa Lage. Symétriquement, `smart_relais_lage.wartet` ne lui montre pas les questions « verwaltung ».
- Côté demandeur : `von_profil` est posé à `drole` alors que l'id client est calculé avec le profil ACTIF (`staffelstab.js:157 relaisId(profil, …)`) — l'id et `von_profil` peuvent diverger.

### S2 — smart_relais_lage — mineur, certitude haute
- Où : `20261112420300_smart_relais.sql:163` (bloc `wartet`, l.178).
- Ce que fait le code : liste une ligne par (id, von_konto). Deux comptes du même profil qui posent la même question (même id voulu, commentaire l.24-28) donnent DEUX entrées « wartet » au même id.
- Ce qu'il devrait faire : regrouper par id (`distinct on (r.id)`), puisque le commentaire dit « ne font donc qu'UNE question dans la cloche ».
- Scénario : deux Teamleiter fictifs demandent « Darf ich Überstunden freigeben? » à la Verwaltung → la Lage Verwaltung montre deux cartes identiques ; une réponse ferme les deux (voulu).

### S3 — smart_dauerauftraege_vorbereiten — mineur, certitude haute
- Où : `20261112420400_smart_dauerauftrag_server.sql:235`, test l.258.
- Ce que fait le code : ne compare l'échéance qu'à `erstellt_am` et `letzte_vorbereitung`. Un ordre `pausiert` puis remis `aktiv`, ou dont le rythme est changé, reçoit tout de suite la dernière échéance passée, même si elle tombe pendant la pause ou avant le changement.
- Ce qu'il devrait faire : borner aussi par `geaendert_am` (le commentaire l.131 de la fonction : « Une échéance d'AVANT la pose de l'ordre ne compte pas »).
- Scénario : ordre « vendredi 15:00 » pausé le jeudi, repris le lundi 09:00 → au passage de 09:15 une préparation « vendredi 15:00 » apparaît (« wartet_auf_ja »). Pas de perte, pas de doublon (clé primaire), mais une préparation périmée.
- Calcul de l'heure : Berlin, lundi = 0 comme le client (`src/lib/assistent/dauerauftraege.js:84-85`) ; heure d'été/hiver : une heure locale inexistante/ambiguë est résolue par PostgreSQL, sans doublon grâce à `letzte_vorbereitung`. Juste.

### S4 — smart_dauerauftrag_setzen — mineur, certitude haute
- Où : `20261112420400_smart_dauerauftrag_server.sql:201`.
- Ce que fait le code : compte les ordres en cours puis insère, sans verrou : deux appels simultanés à 19 ordres donnent 21.
- Ce qu'il devrait faire : `pg_advisory_xact_lock` par compte, ou verrouiller les lignes du compte avant le compte. Effet faible (plafond de confort).

### vu, juste (smart)
- smart_auftragsbuch_server_an, smart_bilanz_lesen_recht_an, smart_dauerauftrag_server_an, smart_radar_lage_an, smart_staffelstab_lage_an : lisent un interrupteur, rien d'autre.
- smart_dauer_garde : auth.uid() + profil actif, interrupteur. Juste.
- smart_dauer_rhythmus_ok : jamais NULL, formats conformes au client. Juste.
- smart_dauer_letzter_termin : voir S3, calcul juste.
- smart_dauerauftraege_lesen : filtre `profil = ich`. Juste.
- smart_konto_garde / smart_konto_lesen / smart_konto_schreiben : garde compte actif, liste fermée ; écriture avec verrou optimiste (`for update` + `stand`, 40001), client relit et fusionne (`src/modules/smart/auftragRepository.js:127-130`). Juste.
- smart_radar_garde : `hat_recht('sonder.smart_radar')` + compte actif. Juste.
- smart_relais_stellen : validations OK, idempotent (`on conflict do nothing`) ; voir S1.
- smart_relais_beantworten : une seule réponse (`beantwortet_am is null`), fermeture de toutes les lignes du même id VOULUE (commentaire l.23-28) ; voir S1.
- smart_vorbereitung_antworten : filtre compte + état 'wartet_auf_ja', 0 ligne → P0002. Juste.
- smart_vorbereitungen_lesen : filtre compte, limite 30. Juste.

---

## josan (5 fonctions)

### J1 — josan_lernen_garde — mineur, certitude moyenne
- Où : `supabase/migrations/20261112420500_josan_rueckmeldung.sql:81`.
- Ce que fait le code : exige `p_profil = drole` (ou 'mitarbeiter'). Un compte qui travaille dans un profil secondaire (`droles`) reçoit 42501.
- Ce qu'il devrait faire : accepter `drole` ∪ `droles` (même règle que la cloche, voir S1), si l'avis doit vivre « par profil ».
- Scénario : compte drole='lohn', droles={'verwaltung'}, actif en Verwaltung : le pouce « hilfreich » est refusé et le client le perd.

### vu, juste (josan)
- josan_lernen_an : interrupteur.
- josan_rueckmeldung_setzen : garde, upsert sur (konto, profil, schluessel). Juste.
- josan_rueckmeldung_lesen : filtre konto + profil, remise à zéro par famille (`r.zeit > z.am`). Juste.
- josan_rueckmeldung_zuruecksetzen : upsert. Juste.

---

## notification (6 fonctions)

### N1 — notification_upsert (branche sans quelle_id) — mineur, certitude haute
- Où : `supabase/migrations/20261023000000_sim5_ein_gleicher_hinweis_schreibt_sich_einmal.sql:70` (select l.~115-125 puis insert).
- Ce que fait le code : cherche un avis identique non lu, sinon insère — sans verrou ni index unique. Deux appels simultanés (deux navigateurs qui appellent la fonction edge `notify` en même temps) insèrent tous les deux.
- Ce qu'il devrait faire : `pg_advisory_xact_lock(hashtext(empfaenger||typ||titel||…))` avant le select. Le commentaire même cite le cas « deux navigateurs ouverts, deux lignes ».
- Scénario : rappel « TÜV Fahrzeug XY-123 am 20.11. » émis par deux onglets à 50 ms d'écart → deux cloches.

### N2 — notification_upsert (branche avec quelle_id) — mineur, certitude haute
- Où : même fichier, bloc `do update set` (l.~140-158, `zurueckgezogen_am = null` l.152).
- Ce que fait le code : à un changement de contenu, remet `gelesen_am`, `bestaetigt_am`, `zurueckgezogen_am` à null mais PAS `abgelehnt_am` ni `ablehnung_grund`.
- Ce qu'il devrait faire : les remettre aussi, comme `glocke_senden` (`20261107170000_glocke_droits_ma_an_kollegen_sachverhalt.sql:484`), `uk_fristen_glocken` et `uk_bedarf_fuehren`.
- Scénario : un avis « Dokument läuft ab » refusé (abgelehnt) puis réémis par `notify` avec une nouvelle date : il revient non lu mais toujours marqué « abgelehnt ». Les deux portes serveur n'ont pas la même règle.

### vu, juste (notification)
- notification_fremder_absender_fest : déclencheur BEFORE UPDATE borné par WHEN (changement d'expéditeur, nouveau = MA) ; comportement conforme à la migration `20261111111800` (interrupteur `glocke_fremde_fest`).
- notification_gelesen_nachfuehren / notification_lesestand_folgt : garde de réentrance `josan.lesestand`, sémantique « lu dans au moins un profil » conforme à `20261029130200_r33_lesestand_je_profil.sql:21-31`. Juste.
- notification_update_schutz : `deadline`, `abgelehnt_am`, `ablehnung_grund` laissés libres au destinataire VOLONTAIREMENT (`20261111423110_s_komm_glocke_mitteilung_schutz.sql:13-14`) ; `zurueckgezogen_am`/`sichtbar_ab`/`source_id` protégés seulement si l'interrupteur `glocke:empfaenger_schutz` est AN. Pas une faute du code, mais tant que l'interrupteur est AUS un destinataire peut annuler un retrait (documenté dans la migration).
- notification_upsert_geplant : réarme seulement si `sichtbar_ab` change. Juste.

---

## uk (10 fonctions)

### U1 — uk_fristen_glocken — mineur, certitude moyenne
- Où : `supabase/migrations/20261105010200_audit_e3_unterkunft_fristen_glocken.sql:290`.
- Ce que fait le code : à l'émission, une cloche dont l'expéditeur actuel est un MA est laissée telle quelle (« E1 ② : bleibt stehen ») ; mais le nettoyage final retire par `quelle_id`, sans regarder l'expéditeur.
- Ce qu'il devrait faire : décider si la cloche d'un MA doit aussi échapper au retrait (cohérence avec « bleibt stehen »).
- Scénario : une cloche `uk-zahlung:verwaltung:Z-17` réécrite par un MA ; le loyer est payé le lendemain → la cloche du MA est retirée. Effet limité.
- Remarque : la cloche d'un destinataire qui a perdu le profil n'est pas retirée tant que la quelle_id reste due (le retrait ne regarde que quelle_id). Mineur.

### vu, juste (uk)
- uk_fristen_soll : règles Bezahlt / Teilbezahlt / Überfällig / Fällig identiques à `src/modules/unterkunft/logic.js:1752-1762` ; date limite de résiliation = `kuendigungsDeadline` (`logic.js:1798-1805`, `setDate(getDate()-frist)` ↔ `make_date(y,m,1)+(trunc(j-f)-1)`) ; fenêtre `vertragWarnTage` 60 par défaut ; arrondi `floor(x*100+0.5)/100`. Juste.
- uk_bedarf_fuehren : appelée seulement par `waechter_uhr_ticken` (service), sorties anticipées sans retrait si une source est illisible, upsert + retrait par paire (destinataire, quelle_id). Juste. (`josan.intern` reste 'on' jusqu'à la fin de la transaction du tic : sans effet constaté.)
- uk_datum_de, uk_euro (séparateur de milliers, centimes, signe), uk_js_berlin_datum, uk_js_tag (jour 31 en février glisse au mois suivant comme `new Date` de V8), uk_js_text, uk_js_wahr, uk_js_zahl : fidèles à la sémantique JS visée. Juste.

---

## sd (10 fonctions)

### vu, juste (sd)
- sd_fiche_ablegen : upsert sur `source_key` ; champs illisibles conservés dans `weitere` (aucun champ perdu) ; colonnes NOT NULL à défaut prises seulement si la fiche les porte. Juste.
- sd_austritt_ablegen : upsert, `aktiv=false`, `migration_status` sans doublon de mention. Juste (remarque : `weitere` est remplacé en entier par celui de l'entrée austritt, voulu pour une ligne dédiée à la sortie).
- sd_fiche_nur_einsatzbereich : sonde sous savepoint (exception R5501), aucune écriture ne reste. Juste.
- sd_bool, sd_datum, sd_id, sd_liste, sd_objekt, sd_text, sd_zahl : lecteurs typés, sans effet. (auth=true sur plusieurs : pures, sans risque.)

---

## kvl (19 fonctions)

Aucune n'est appelable par un client (auth=false partout) ; elles servent les RPC de lecture KV.

### vu, juste (kvl)
- kvl_domaene (préfixe le plus long), kvl_entitaeten, kvl_form, kvl_ordnung, kvl_teil, kvl_zusammensetzen, kvl_wert_sql : les deux chemins (jsonb et texte) rendent le même ordre (listes : ordre `o` puis id en collation C ; objets : longueur puis octets, comme jsonb). Juste.
- kvl_zeilen : décalages `substr` des préfixes recomptés un à un (bareme 14, elkontrolle 19, verf 12, ist 11, erinner 15, lohnkonfig 18, lohnabschluss 21, lohnklaerung 20, personalakte 20) : justes.
- kvl_quelle_sql, kvl_stand_sql, kvl_tabellen_text : cache par clé, invalidé par count+md5(tableoid:ctid:xmin) de la source + version + md5(spec) ; un seul écrivain (verrou consultatif non bloquant), rien en lecture seule. Juste.
- kvl_eigen_teil, kvl_teil_eingang, kvl_rechte_stand, kvl_teil_rein, kvl_teil_projektoren : cache par (clé, compte), « stand » qui couvre ligne app_state, fiche MA, rôles et droits (`20261030130400_ext13_ma_teil_merken.sql:13-21`). Juste d'après la lecture ; dépendance au fait que toute écriture de `state:material` touche la ligne app_state non vérifiée en profondeur (le banc ext13-ma-teil la couvre selon la migration).
- kvl_gemerkt_domaenen, kvl_max_bytes : constantes.

---

## todo (3 fonctions)

### vu, juste (todo)
- todo_rolle_aus_kv : BEFORE INSERT/UPDATE OF besitzer_kv, ne remplit que si vide. Juste.
- todo_rueckmeldung : AFTER UPDATE, notifie sur transition seulement. Juste (une bascule erledigt→offen→erledigt renotifie : acceptable).
- todo_zuweisung_melden : AFTER INSERT seulement. Juste.

## profil (2 fonctions vivantes)

### vu, juste (profil)
- profil_mitarbeiter_link_trg : BEFORE INSERT/UPDATE OF mitarbeiter_id ; garde un lien posé explicitement. Juste.
- profil_mitarbeiter_ziel : refuse un MA déjà lié à un autre profil. Juste. (Qui peut écrire `profiles.mitarbeiter_id` relève des policies de `profiles`, hors périmètre.)

---

## reprise (4 fonctions) — reprises ponctuelles (12.09.2026, reposées le 08.10), service seul

Dernière définition de toutes : `supabase/migrations/20261008100000_w477_fuenf_reprisen_folgen_dem_depot.sql`
(material l.36, durchfuehrung l.278, lohn_buero l.479). Leur effet est historique : une faute ne touche que
les données déjà reprises ou un rejeu futur.

### R1 — reprise_lohn_buero_aus_kv — mineur, certitude haute
- Où : l.549 (`'^-?[0-9]+([.,][0-9]+)?$'` pour `std`).
- Ce que fait le code : accepte « 12,50 » au filtre puis fait `::numeric` → erreur, TOUTE la reprise s'annule. Les autres taux (funktionssatz, zusatz) n'acceptent que le point.
- Ce qu'il devrait faire : remplacer la virgule (`replace(…, ',', '.')`) ou n'accepter que le point.
- Scénario : `loehne["MA-07"].std = "12,50"` → « invalid input syntax for type numeric », rien n'est repris.

### R2 — reprise_lohn_buero_aus_kv — mineur, certitude haute
- Où : l.763.
- Ce que fait le code : un mois « geschlossen » sans `schnappschuss` est EXCLU (aucune ligne), donc son `verlauf` aussi (filtre `exists` du bloc suivant).
- Ce qu'il devrait faire : selon le commentaire juste au-dessus, « Il entre OUVERT, et la ligne de reprise le dit ». Le code ne l'insère pas du tout et l'historique de clôture est perdu.

### R3 — reprise_durchfuehrung_aus_kv — mineur, certitude moyenne
- Où : l.451 (jointure `mitarbeiter` par nom en minuscules pour les auto-déclarations).
- Ce que fait le code : deux fiches MA vivantes au même nom → deux lignes proposées pour la même clé → « ON CONFLICT DO UPDATE command cannot affect row a second time » → toute la reprise échoue. Par ailleurs les `do update` ne remettent pas `mitarbeiter_id`, `schicht_id`, `kv_rest` (rejeu partiel).

### R4 — reprise_material_aus_kv — mineur, certitude moyenne
- Où : l.176 (`join material_katalog k on k.source_key = bw->>'artikelId'`).
- Ce que fait le code : un mouvement dont l'article n'est pas au catalogue est perdu sans compte (le commentaire promet de ne pas perdre un mouvement à chantier introuvable, mais rien pour l'article) ; un `typ` inconnu devient 'ausgabe'.

### vu, juste
- reprise_lohn_buero_pruefen : compte, lecture seule.

---

## Ce que je n'ai pas pu lire ou vérifier
- Les fonctions appelées mais hors périmètre (`_uk_bedarf_soll`, `_uk_js_berlin_tag`, `glocke_empfaenger` en entier, `app_state_eigen_lesen`, `kv4_teile_lesen`, `kv4_id`, `lohn_ma_uuid`, `benachrichtige_profil`, `rolle_aus_drole`, `ma_von_source`) : lues seulement là où il fallait trancher.
- Le miroir KV → `buero_zeiten` (pose-t-il `josan.intern` avant `buero_tag_nicht_doppelt` ?) : non suivi.
- Les policies de `profiles` (qui peut écrire `mitarbeiter_id`) : hors périmètre.
- L'état réel des interrupteurs en staging/prod (`smart.*`, `glocke_fremde_fest`, `glocke:empfaenger_schutz`) : interdit de les interroger ; les gravités S1/N* supposent qu'ils seront basculés.
- Aucun test n'a été lancé (consigne) : les scénarios sont raisonnés sur le code, pas mesurés.
