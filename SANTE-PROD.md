# SANTÉ DE LA PROD — serveur et données (A.sante)

- Mesure **T0** : 06.11.2026 à 21:46Z, prod Postgres 17.6, 586 migrations appliquées (dernière : 20261106150351). Code en prod : a1f95e4a4. Fichier : `sorties/T0.json` (commit 1658861c3), lancé par A via `outils/lancer-ro.mjs`.
- **T1** : après le déploiement du train 23, avec `SANTE-PROD.json` v2. Cette version ajoute C05, réécrit M01 en SQL pur, et corrige E*, F02, N03 et R02 (détail en §9).
- Le fichier de sortie ne contient que des comptes, des noms d'objets, des tailles et des dates. Aucune personne n'y figure.
- Références de code : `k3/deploy-t23` 598374f7a (train 23). Les fichiers cités sont identiques dans a1f95e4a4, sauf mention contraire.
- Décisions prises sans Wilfrid (PROTOCOLE §0). Chacune porte sa raison.

## T1 → T2 (ajout du 07.11, 20:45Z)

- Mesure **T2** : `sorties/T2.json` (commit bbb37f1b3), lue à **20:32Z le 07.11** avec le même paquet v2 (blob f67ec3ece), 42 requêtes sans erreur.
- Écart avec T1 : **22,2 h**, un vendredi soir et un samedi.
- Le même commit contient `sorties/hk-T1.json`, le contrôle hygiène d'A, lu à 19:57Z.
- Entre T1 et T2, la prod est passée de **586 à 657 migrations** (dernière : 20261108209950), avec les trains 25/26. Toute comparaison serveur traverse donc ces poses.

| Point | T1 (06.11 22:19Z) | T2 (07.11 20:32Z) | Δ / rythme | Verdict |
|---|---|---|---|---|
| **H02, `temp_bytes`** | 137,11 Go | 148,80 Go | **+11,7 Go en 22,2 h ≈ 0,53 Go/h** (avant : 0,9 à 1,0 Go/h). hk-T1 K3 : +12,0 Go sur les 24 h après la pose | **S4 amélioré d'environ 45 %**, sans être réglé. hk-T1 K4 (18,63 blocs par appel, contre 18,6 avant) n'est **pas concluant** : compteur cumulé depuis le 22.10 et pg_stat_statements purgé en partie (54 → 38 requêtes). Volume du samedi, à confirmer un jour de semaine |
| hk-T1 K1, déclencheurs sur `app_state` | 53 (46 avec WHEN) | **66 (63 avec WHEN)** | +13 | hors de mon lot (hygiène, A). Ils viennent des trains 25/26 et chacun coûte à chaque écriture du KV. A les vérifie déjà |
| **H02, rollbacks** | 321 462 | **337 796** | **+16 334 en 22,2 h ≈ 17 600 par jour, soit 6,6 % des transactions** (commits : ≈ 250 000 par jour) | **S9 corrigé, majeur, cause inconnue.** Au T1, j'avais conclu à un passif sur la foi de 33 min de nuit sans rollback. C'est faux : le rythme de jour est le même que la moyenne depuis le 22.10 (6,5 %). Ce sont environ 17 600 transactions refusées par jour. Les collisions journalisées (1 le 07.11) n'en expliquent qu'une infime part. → lecture des journaux Postgres par A (DEMANDE, voir plus bas) |
| H01, âge des xid | 176 541 276 | 176 563 992 | ≈ 24 500 par jour | S9 xid : reste clos |
| H01, connexions / verrous | 20 / 0 | 31 / 0 | — | sain |
| E02/E03, écritures en attente | passif 887 / 638 / 579 | passif inchangé **+ 1 abandon** (`state:dokumente`, `kollision`, 07.11 à 05:17:56Z, `offen` 0, 1 entrée retenue). Aucune fusion depuis | +1 | S8 : la 1re collision `state:dokumente` **tracée** côté client. Le même compte a écrit au même instant 146 lignes `kv_zeilen/dokumente` (dernière à 05:17:52Z) : la valeur est probablement passée par les lignes et le blob entier a collisionné. Mineur, à surveiller (méthode du volet 5 : sans fusion dans les 24 h, « inconnu ») |
| E06/E08, collisions serveur | 14 le 06.11 ; 14 refus du frein | 1 le 07.11 ; 1 refus | — | apaisé |
| C01/C02, cron | 0 échec | **0 échec** ; `push-abo-erinnerung` a tourné à 07:37Z (OK) ; nouveau `team-anforderung-auto-erinnern` (*/15) : 39 passages, 0 échec ; nouveau `bestaetigung-ep-erinnern` (06:41 UTC) pas encore passé (posé après 06:41) | — | sain ; `bestaetigung-ep-erinnern` à vérifier au T3 |
| C04/C05, veille | `aktiv = false`, `erinnerungen` vide | idem | — | S1 inchangé (le geste d'A attend le banc de B et la relecture de C) |
| **N04/N05, push** | 9 abonnements, 8 profils ; 89 actifs sans ; 60 destinataires sur 65 sans | **identique** ; 61 sur 67 | 0 abonnement nouveau | S3 : le premier rappel d'abonnement (07:37Z) n'a amené **aucun** abonnement en 13 h, un samedi. À relire après un jour ouvré. 07.11 : 45 cloches, dont 41 `ohne_abo` |
| N03 | 0 | 0 | — | sain |
| M01, parité (87 domaines kv4) | 1 337 = 1 337, 0 écart | **1 337 = 1 337, 0 écart** | 0 | sain |
| **M02, miroirs en retard** | 7 tables | **+4** : `bestaetigung_kv_eintraege` (1 clé, 1 version), `bestaetigung_kv_rueckmeldungen` (1 / 1), `durchfuehrung_kv_eintraege` (1 / 3), `ln_kv_nachweise` (1 / 1) | — | `ln` et `durchfuehrung` sont mesurés par M01 à **0 écart** : retard de version sans écart de contenu, conforme à la règle. **`bestaetigungen` est relu depuis les tables et non mesuré** (§4 bis). Les deux miroirs des confirmations de Schicht sont en retard : c'est le symptôme concret du défaut de parité invérifiable. → B (aggravé) |
| R02, comptes | Dispo/MA 1, comptes de test actifs 2, MA sans fiche 2 | **identique** | 0 | S5/S6 : **gestes d'A pas encore faits** |
| H05–H07, KV | 410 clés, 88 Mo | 412 clés, 88 Mo ; **`state:dokumente` 4,47 → 5,10 Mo** (v6648 → v6781) ; `state:kaskade_journal` réécrite (v2009) | +0,63 Mo par jour sur une clé réécrite entière | mineur : la plus grosse clé vivante grossit de 14 % par jour. À chaque écriture du blob, 5 Mo repartent (le « Nachzug » du blob dokumente tourne chaque minute, 0 échec) |

**Ce qui part après T2**
- **B**, DEMANDE (aggravé) : `bestaetigungen`, relu depuis les tables, a deux miroirs en retard de version et reste non mesurable. Priorité à `kv_paritaet_lesen()` (B.trig, RENDU 479dd14ee) et à sa pose.
- **A**, DEMANDE :
  - (1) lecture prod des journaux Postgres, des **comptes seulement** (sqlstate × gravité sur 24 h), pour attribuer les ≈ 17 600 rollbacks par jour ;
  - (2) rappel des gestes S5 et S6 (2 comptes de test actifs, 1 compte Dispo/MA), toujours en place au T2.

## T0 → T1 (ajout du 06.11, 22:30Z)

- Mesure **T1** : `sorties/T1.json` (commit 8798342aa), lue à **22:19:21Z** (H02 : 22:20:03Z) avec le paquet v2. Les 42 requêtes ont répondu, sans aucune erreur.
- Écart avec T0 : **33 min**. Pour les débits, je ramène à l'heure ou au jour. C'est une fenêtre courte et nocturne, à lire comme un ordre de grandeur.
- ⚠ **Heure du déploiement.** A annonce le train 23 « déployé à 22:24Z » (dcccbfb32), soit après la lecture T1 (22:19Z).
  - Si l'heure annoncée est juste, T1 mesure encore l'**avant-train**.
  - Le train 23 n'apporte aucune migration (`git diff 598374f7a dcccbfb32 -- supabase/migrations` est vide ; 586 migrations aux deux mesures). Seuls les chiffres côté client (E*, N*, F07) peuvent donc différer.
  - Décision §0 : je compare quand même. Les verdicts serveur valent dans les deux cas. Les verdicts côté client se confirment à la prochaine lecture, après une journée de trafic.

| Point | T0 (21:46Z) | T1 (22:19Z) | Δ / rythme | Verdict |
|---|---|---|---|---|
| **M01, parité KV ↔ tables** | erreur 400 | **87 domaines mesurés : 1 337 entrées KV = 1 337 lignes en table ; `fehlt` 0, `ueberzaehlig` 0, `abweichend` 0, `json_invalide` 0** | — | **sain** pour les 87 domaines mesurés |
| M01, domaines non mesurés | — | **34**, tous `parite_hors_kv4`, dont **28 relus depuis les tables** (`read_from = tables`) : `ist`, `zeitbefunde`, `lohnabschluss`, `lohnkonfig`, `lohnklaerung` (paie), `bestaetigungen`, `kaskaden`, `material`, `dossiers`, `dokumentregister`… | — | **NOUVEAU, majeur : parité invérifiable** depuis la voie read-only pour les tables que l'app LIT → B |
| F02, lectures divergentes | erreur 503 | 1 ligne : `lohnsaetze/spiegel`, 4 sur 30 jours, dernière le 30.10 ; 0 sur 7 jours | — | sain (le 503 était passager) |
| E02, écritures en attente | 887 / 638 / 579 | 887 / 638 / 579 ; `boucles_stoppees` 0, `traces_trop_grosses` 0 | 0 | **sain, passif figé** |
| E06–E08, collisions serveur | 14 le 06.11, 14 refus en 24 h | identique | 0 | S8 inchangé (13 sur `state:dokumente`, sans trace client) |
| C05, `erinnerungen` | — | **table vide** (0 ligne) | — | S1 revu : aucun arriéré, donc pas de vague de cloches à l'allumage ; mais aucun rappel serveur n'est jamais créé |
| C04, `waechter_uhr` | `aktiv = false` | `aktiv = false` | — | S1 inchangé (majeur, déjà chez B et A) |
| C01, cron 24 h | 0 échec | 0 échec | — | sain |
| N03, poussées après retrait | 59 (artefact) | **0** (mesure corrigée : `gesendet` seulement) | — | artefact confirmé, clos |
| N04/N05, push | 60 destinataires sur 65 sans abonnement, 89 profils | identique | 0 | S3 inchangé ; `push-abo-erinnerung` tourne pour la 1re fois le 07.11 à 07:37Z |
| H02, `temp_bytes` | 136,55 Go | 137,11 Go (+62 fichiers) | **+564 Mo en 33 min ≈ 1,0 Go/h** | S4 **non résolu** : le rythme est le même qu'avant la pose hygiène de 19:49Z (0,9 Go/h sur 09:10–21:47). Contrôle T1 de l'hygiène prévu par A le 07.11 vers 19:57Z |
| H02, commits / rollbacks | 4 933 190 / 321 462 | 4 938 609 / 321 462 | +5 419 commits (≈ 237 k/jour), **0 rollback** | ~~S9 : les 6,5 % de rollbacks sont un passif, pas un rythme actuel~~ **démenti par T2** (≈ 17 600 rollbacks par jour, 6,6 %) |
| H01, âge des xid | 176 540 749 | 176 541 276 | +527 (≈ 23 k/jour) | **S9 clos** : au rythme actuel, le seuil de gel (200 M) est à plus de 2 ans |
| H01, verrous / connexions | 0 / 17 | 0 / 20 | — | sain |
| R02 v2, comptes | (mesure fausse) | `dispo_avec_rolle_mitarbeiter` 1, `comptes_test_actifs` 2, `ma_sans_fiche` 2, tout le reste à 0 | — | S5/S6 confirmés (déjà chez A) ; 0 autre incohérence |
| M02 / H05–H07 | — | identique (59 clés KV écrites en 24 h, fenêtre glissante) | — | S7 : pour `ma_kv_qualis` (domaine `qualis`, mesuré par M01 : 0 écart), le retard d'une version n'est pas un écart de contenu. `lohnsatz_kv_eintraege` (`lohnsaetze`) fait partie des 34 non mesurés (§4 bis) |

**Ce qui part après T1**
- **B** : un nouveau défaut, la parité invérifiable de 34 domaines (détail en §4 bis). Plus une correction du banc S1 déjà demandé : C05 est vide.
- **A** : aucun nouveau geste en prod. Les gestes S1 (b), S5 et S6 sont déjà demandés (20261106T220132Z-A_sante-A-nh1z).

## Synthèse (T0, mise à jour par T1 dans le tableau ci-dessus)

| # | Constat | Gravité | Où va-t-il |
|---|---|---|---|
| S1 | **L'horloge des veilles (`waechter_uhr`) est éteinte depuis sa pose du 31.10.** Le cron `waechter-uhr` tourne 288 fois par jour sans rien faire. `erinnerungen_verarbeiten()` (escalade Tankbeleg / Bestätigung / LN, étapes 1→2→3) ne tourne jamais côté serveur, et aucun écran ne l'appelle. La décision de l'inhaber (Q-143 « a) Oui, tâche serveur ») n'est donc pas en vigueur. | **majeur** | B (banc), A en copie (interrupteur) |
| S2 | **Les erreurs CLIENT ne remontent jamais.** `errorLog.js` les garde dans le localStorage de l'appareil (`diag:errors`, 50 au plus). L'écran System-Health de l'administrateur ne voit que celles de SON appareil. La prod est aveugle aux plantages des 89 autres comptes. | **majeur** | B |
| S3 | **Push : 60 des 65 destinataires des 7 derniers jours n'ont aucun abonnement actif.** 1 464 notifications sur 1 534 ne sont jamais parties sur un téléphone (`ohne_abo`). Seuls 8 profils sont abonnés, 89 profils actifs n'ont rien. | **majeur** | déjà traité : lot rappels-push de A (posé le 06.11 à 15:03Z) ; contrôle au T1 |
| S4 | Fichiers temporaires : **127 Go** depuis le 22.10, dont +11 Go entre 09:10Z et 21:47Z (≈ 0,9 Go/h). | majeur (déjà suivi) | hygiène (pose de 19:49Z) ; contrôle T1 déjà programmé par A |
| S5 | 2 **comptes de test actifs** en prod (drôles master, chefin et tous les autres). | majeur (déjà connu, volet 8 §4b) | A (geste en prod, par l'app) |
| S6 | 1 compte actif « disposition » dont le `rolle` serveur vaut `mitarbeiter` : un écran Dispo avec les droits serveur d'un MA. | mineur | A (correction par l'app, écran Konten) |
| S7 | 7 clés de `kv_lese_form` en retard sur le KV (jusqu'à 41 versions), 1 de `kv_lese_wert` ; 1 version de retard sur `lohnsatz_kv_eintraege` et `ma_kv_qualis`. Lignes miroir sans clé KV : `akten` 9, `lohn_konfig` 4, `geo_cache` 1. | mineur, à confirmer par M01 au T1 | — |
| S8 | `state:dokumente` collisionne toujours au serveur : 13 collisions le 06.11, 14 refus du frein en 24 h. Le journal n'en garde **aucune trace client** (0 événement `ausstand_*` depuis le 04.11). | mineur, à confirmer au T1 (filtre E* élargi) | — |
| S9 | Âge des xid : 176,5 M (le gel automatique se déclenche à 200 M). Rollbacks : 6,5 % des transactions (321 462 sur 4,93 M). 2 deadlocks depuis le 22.10. | mineur, à suivre (T1 donne le rythme) | — |
| S10 | Le KV garde 20 clés de plus de 1 Mo, dont 7 tranches `state:eventlog_archiv_tag_*` mortes depuis le passage du journal en tables (≈ 27 Mo), et 5 `file:*` identiques de 2,9 Mo (31.10). | mineur (déjà connu) | — |

**Ce qui est sain**
- Écritures en attente : la fuite est **arrêtée**.
- Cron : 0 échec en 24 h.
- Miroirs : 0 échec, 0 divergence ouverte.
- Verrous : aucun en attente.
- Journal : partitions prêtes jusqu'en 06.2027, 0 ligne dans la partition par défaut.
- pg_net : 29 appels sur 29 en 200.
- Le va-et-vient sur `eventlog_archiv_marken` (5,3 M insertions / suppressions) est **figé** depuis la correction du 03.11 : mêmes compteurs qu'au constat du 03.11.

---

## 1. Écritures en attente et champs écrasés (E01–E10)

| | au 06.11 matin (volet 5) | T0 (06.11 21:46Z) |
|---|---|---|
| abandons de renvoi (`ausstand_nachsenden_abgebrochen`) | 887 | **887** |
| somme des `offen` (« 638 en attente ») | 638 | **638** |
| fusions automatiques | 7 733 | **7 733** |
| fusions avec écrasement | 183 | **183** |
| champs écrasés | 579 | **579** |
| entrées réellement écrasées (compte × clé × ts) | 22 | 24 (mon unité est un peu plus fine : `akteur` ou nom haché, sans rapprochement entre les deux) |
| mises de côté / restaurations | 10 / 1 | 10 / 1 |
| dernier événement `ausstand_*` | — | **04.11 16:26Z** |

- **Aucune** nouvelle écriture en attente ni aucun nouvel écrasement depuis la référence (E02 : 0 ligne dans les périodes « après 06.11 06h » et « 24 dernières heures »).
- Sur 7 jours : 1 abandon (`state:material`, 03.11, `offen = 0`), 4 fusions sans écrasement, aucune boucle de refusion (E05 : record 1).
- Les 638 et 579 sont donc **un passif figé**. Leur sort est établi par le volet 5 (E3–E5). Restent ouverts : 2 fiches `state:dokumente` et 1 audit Baustelle, qui relèvent du volet 5 et non de la santé.
- **Collisions serveur** (E06/E07) :
  - 422 le 30.10, dont 387 sur une seule clé (la boucle `kaskade_journal` connue du volet 5) ;
  - depuis : 1 le 03.11, 4 le 05.11, **14 le 06.11** (13 sur `state:dokumente`, 1 sur `state:conf9`) ;
  - frein (E08) : 14 refus en 24 h, jamais plus de 1 par minute ;
  - **S8** : aucune de ces collisions n'a laissé de trace `ausstand_*` côté client.
    - Hypothèse 1 : elles se règlent par le renvoi simple, qui n'écrit rien (angle mort E6 du volet 5, `storage.js:1525`).
    - Hypothèse 2 : elles viennent d'une voie qui n'est pas la file, comme le cron `dokumente-blob-nachzug` qui tourne chaque minute.
    - T0 ne permet pas de trancher. La v2 compte toutes les actions `ausstand_*`, y compris `ausstand_schleife_gestoppt` (`storage.js:3197`) et `ausstand_spur_zu_gross` (`storage.js:3246`) que T0 ignorait.
- **Corbeille serveur** (E09) : rien d'anormal.
  - 06.11 : 65 entrées `plan_schreiben` et 96 entrées `dokumente/schreiben`.
  - C'est le filet de `20261030340000_ext21_papierkorb_plan.sql:345-388` (blocs, jours et lignes retirés d'une semaine), 0 restauration.
  - Le 31.10, 869 entrées `dokumente/dienst` : la mise à la corbeille de service liée à la migration du blob.

## 2. Erreurs serveur et client (F01–F07)

- Échecs des miroirs (F01) : **0**. Restaurations interrompues (F04) : 0. pg_net (F05) : 29/29 en `http_200` sur 24 h.
- Journal (F03, 7 jours) :
  - 4 `zugriff_verweigert` (3 `system`, 1 `plan` ; dernier le 05.11) ;
  - 1 `ausgangsdokument_version_archiv_fehler` (04.11) ;
  - 5 `schicht_abgelehnt` : c'est un geste métier, pas une erreur.
- Volume (F07) : 6 180 événements le 06.11, dont 356 sans `akteur`. C'est probablement le travail serveur (crons de délais), mais T0 ne ventile pas : à vérifier au T1 si ce nombre monte. Le pic de 32 817 le 30.10 est la reprise du KV.
- F02 (lectures divergentes) : **erreur 503 au T0**. La requête ne lit qu'une table indexée (`kv_lese_abweichungen_am_idx`) et passe au banc. C'est vraisemblablement un 503 passager de la voie read-only. La v2 la borne à 30 jours.

### S2 — Les erreurs client n'arrivent jamais au serveur (majeur)
- **Constat.** La seule source d'erreurs client est `src/modules/diagnose/errorLog.js` :
  - `installFehlerCapture` (`:120-147`) branche `window.onerror` et `unhandledrejection` ;
  - `pushFehler` (`:66`) range l'erreur dans un tampon mémoire ;
  - le tampon est recopié en `localStorage["diag:errors"]` (`:38`), 50 entrées au plus (`DIAG_MAX`, `:15`).
- Aucun appel réseau. L'écran System-Health / Diagnose (« nur Administrator ») ne montre que l'appareil de l'administrateur. Pour les 89 comptes actifs et leurs téléphones, un plantage d'écran ne laisse **aucune trace** en prod.
- **Correctif proposé.** Dans `pushFehler`, envoyer en plus une ligne au journal par la voie existante : `logEreignis({ domaene: "system", aktion: "client_fehler", details: { kategorie, quelle, message } })`. Garde-fous :
  - message tronqué à 300 caractères et nettoyé (uuid → `{uuid}`, e-mail → `{email}`, nombres longs → `9`) ;
  - **pas** de stack (peut contenir des valeurs) ;
  - plafond de 10 par session et de 1 par message identique (empreinte) toutes les 10 min ;
  - rien en DEMO.
  - F03 les compte alors sans rien changer.
- **Décision** (§0, par analogie avec Q-143 « tâche serveur » et la règle « aucune donnée personnelle ») : remonter les erreurs, nettoyées et plafonnées. Les garder seulement sur l'appareil revient à ne pas les surveiller.

## 3. Cron (C01–C05)

- C01 : 9 jobs ont tourné en 24 h, **0 échec**. Les plus longs : `dokumente-blob-nachzug` (1 440 fois, max 4,4 s, moyenne 0,07 s) et `g6-event-log-pflege` (2 s).
- C03, jobs sans exécution dans l'historique (gardé 3 jours par `push-uhr-kehraus`) :
  - `aufbewahrung-inventar` (le 3 du mois) et `s2-aufbewahrung` (le 2) : normal, leur passage est déjà purgé ;
  - `push-abo-erinnerung` (chaque jour à 07:37 UTC) : posé le 06.11 à 15:03Z (`20261106150350_rappels_push_abdeckung.sql`), premier passage le **07.11 à 07:37Z**. À vérifier au T1.
- C04 :
  - `push_uhr` en bonne santé (tick il y a 29 s, dernier passage OK, motif `probe`) ;
  - **`waechter_uhr` : `aktif = false`**, aucun passage depuis sa pose.

### S1 — La veille serveur n'a jamais tourné (majeur)
- **Constat.** `20261031122000_w1k2_waechter_uhr.sql:23` pose l'interrupteur à `false` (« standardmäßig false »). Le cron `waechter-uhr` (`*/5`) tourne et rend `aus` : 288 passages en 24 h, `letzter_lauf` nul.
- Les trois tâches que porte le tick (`docs/W1K2-WAECHTER-UHR.md:47-53`) :
  1. `dokumente_ablauf_pruefen()` : en partie couverte depuis le 05.11 par `ma-fristen-glocken` (`20261105040300_audit_e6_ma_fristen_takt.sql`, côté MA seulement) ;
  2. `erinnerungen_verarbeiten()` : l'escalade (étapes 1→2→3) des rappels Tankbeleg, Dokument-Ablauf, Bestätigung et LN. **Rien d'autre ne l'appelle** (grep `src/` : aucun appel ; dans les migrations, seulement la définition et le tick) ;
  3. `event_log_partitionen_vorbereiten(3)` : sans risque aujourd'hui (F06 : partitions jusqu'en 06.2027).
- **Écart avec le Wortlaut.** L'inhaber a tranché Q-143 (W1K.2) : « Cloches automatiques sans navigateur ouvert → a) Oui, tâche serveur ». La tâche existe depuis le 31.10, mais elle est éteinte.
- **Cause.** La doc (`docs/W1K2-WAECHTER-UHR.md`, section « Wer den Schalter umlegt ») confie l'allumage à la session de déploiement, à une condition : les cloches doivent vivre dans la TABLE (`v2:read_from = tables` pour `notifications`). Personne ne l'a fait.
  - T0 montre que la table vit : 2 723 insertions, 679 cloches créées le 06.11.
  - La condition semble donc remplie, mais T0 ne lit pas la valeur exacte de l'interrupteur (S01 ne compte que les valeurs).
- **Correctif.**
  - (a) **B** : un banc PGlite sur le schéma t23. Avec `aktiv = true` et `uebernommen = '{}'`, `waechter_uhr_ticken()` :
    - n'écrit aucune cloche des quatre familles du navigateur (`ks-beleg-mahnung`, `uk-*`) ;
    - escalade une `erinnerungen` échue d'exactement une étape ;
    - ne crée pas de doublon avec `ma-fristen-glocken` sur `dok-ablauf:*` ;
    - n'arrête pas les autres tâches si l'une jette une erreur.
  - (b) **A**, une fois le banc vert : `update public.waechter_uhr set aktiv = true …` en staging, `waechter_uhr_stand()` lu, puis en prod. Retour : `aktiv = false` (doc, même section).
  - (c) T1 / C05 : nombre de `erinnerungen` actives et échues, pour mesurer l'arriéré **avant** l'allumage. Une vague de cloches en retard partirait d'un coup.

## 4. Parité des miroirs KV ↔ tables (M01–M03)

- Les 122 miroirs sont **allumés** (`kv_spiegel` : `an` ×122). `read_from` vaut `tables` pour 53 entrées, `dual` pour 3, `kv` pour 14 (S01).
- **M01 en erreur 400 au T0** : l'EXECUTE des `kvs_*_paritaet` est retiré au rôle de lecture.
  - **Décision** (§0, pas de droit nouveau pour une lecture) : M01 est réécrite en **SQL pur**. Elle reprend la logique de `kv4_paritaet` / `kv4_teile` / `kv4_id`, avec la table et la spécification lues dans `pg_proc.prosrc`.
  - Banc : sur les **87 domaines** mesurables, mêmes chiffres que la vraie fonction (`kv`, `tabelle`, `fehlt`, `ueberzaehlig`, `abweichend`), vert sur a1f95e4a4 et t23.
  - **34 domaines restent non mesurés** : parités hors kv4 et formes `objekt2` / `objektliste`. Pour fuhrpark et personalakte, seule la part kv4 est mesurée (`partiel`).
- M02 (versions) : en retard, `kv_lese_form` (7 clés, jusqu'à 41 versions), `kv_lese_wert` (1 clé, 8 versions), `lohnsatz_kv_eintraege` et `ma_kv_qualis` (1 version chacun).
  - Un miroir ne réécrit que les lignes qui changent. Un `max(kv_version)` en retard d'une version n'est donc **pas** une preuve d'écart.
  - `kv_lese_*` sont des caches de lecture, pas des miroirs.
  - Lignes miroir dont la clé KV n'existe plus : `akten` 9, `lohn_konfig` 4, `geo_cache` 1.
  - **Verdict : mineur, à confirmer par M01 au T1.** Un `fehlt`, `ueberzaehlig` ou `abweichend` non nul sur un domaine en `read_from = tables` devient majeur. Il partira à B au T1, avec le domaine et le banc.
### 4 bis. T1 : 34 domaines dont la parité ne se mesure pas (NOUVEAU, majeur)
- **Constat.** M01 v2 mesure 87 domaines, tous à parité. Les 34 autres ont une fonction de parité qui ne passe pas par `kv4_paritaet` : parités écrites à la main, plusieurs sources, formes propres.
  - La voie read-only ne peut ni les appeler (T0 : 400, EXECUTE retiré à public, par exemple `20261027020700_kvs_antraege.sql`, `revoke all … from public, anon, authenticated`) ni les réécrire en SQL générique : il n'y a pas de spécification commune.
  - **28 de ces 34 domaines sont relus depuis les tables** (`read_from = tables`). Parmi eux, la paie : `ist`, `zeitbefunde`, `lohnabschluss`, `lohnkonfig`, `lohnklaerung` ; et aussi `bestaetigungen`, `kaskaden`, `material`, `dossiers`, `dokumentregister`, `stammdaten`, `verwaltung`…
  - Une divergence entre le KV et la table de ces domaines serait **invisible** à toute lecture de santé, alors que l'app affiche la table.
  - (`reconciliation-prod.json` de coord/audit-remontee couvre à la main `ist`, `lohnkosten`, `antraege` et `fuelreq`, mais pas les autres.)
- **Correctif proposé** (B, migration ; pose par A) : une fonction unique `public.kv_paritaet_lesen()`.
  - `stable`, `security definer`, `set search_path = public, pg_temp`.
  - Elle rend `jsonb` : `{ domaene → { kv, tabelle, fehlt, ueberzaehlig, abweichend } }`, des **entiers seulement**, en appelant chaque `kvs_*_paritaet` du registre.
  - `grant execute` au seul rôle de la voie read-only (à vérifier par B : `supabase_read_only_user` ou celui que montre `current_user` dans une lecture de A), et à personne d'autre.
  - **Décision** (§0, par analogie avec la règle « lecture prod = comptages ») : on n'ouvre pas les 121 fonctions une par une. Une seule porte, qui ne rend que des comptes.
- **Banc rouge** : en PGlite, sous un rôle sans droit, `select public.kv_paritaet_lesen()`.
  - Aujourd'hui : la fonction n'existe pas.
  - Attendu : 121 domaines, chacun égal à sa fonction ; un écart injecté dans `ist_zeiten` se voit dans `ist.abweichend` ; la sortie ne contient que des nombres.

- M03 : `kv_zeilen` vit (dokumente : 260 lignes écrites en 24 h, anwesen 171, bestaetigungen 123, ist 119).

## 5. Notifications et push (N01–N05)

- **S3, majeur, déjà traité.** Sur 7 jours :
  - 65 destinataires, dont **60 sans abonnement actif** ;
  - 1 464 notifications vers eux (N05) ;
  - issues (N02) : `ohne_abo` 1 464 (dont **30 `kritisch`** et 433 `wichtig`), `gesendet` 36, `zurueckgezogen` 3.
  - 9 abonnements pour 8 profils ; **89 profils actifs sans abonnement** (N04).
  - C'est l'objet du lot rappels-push (`20261106150350_rappels_push_abdeckung.sql`, `…150351_rappels_push_aktivitaet.sql`, posés le 06.11). **Pas de nouvelle DEMANDE.** Au T1 : `push-abo-erinnerung` a-t-il tourné le 07.11 à 07:37Z, et N04 / N05 bougent-ils ?
- 0 notification coincée, 0 relance en retard, 0 réservation échue, 0 destinataire sans profil (N03).
  - L'indicateur T0 « 59 poussées après retrait » est un **artefact** : `push_uhr_ticken` marque aussi les cloches retirées (`20261022221000_sim5_push_uhr_ticken_ohne_stau.sql:126-131`, `push_ergebnis = 'zurueckgezogen'` ou `ohne_abo`) sans rien envoyer. La v2 ne compte que `push_ergebnis = 'gesendet'`.
- 679 cloches créées le 06.11, contre 77 à 250 les autres jours : la cause n'est pas mesurée. Le candidat est le premier passage des crons de délais posés le 05.11 (`ma-fristen-glocken`, `unterkunft-fristen-glocken`), mais c'est une hypothèse. À relire au T1 : si le rythme reste à ce niveau sans abonnés, l'effet se lit dans S3.

## 6. Verrous, fichiers temporaires, croissance (H01–H07)

- H01 : 0 verrou en attente, 0 transaction ouverte au repos, 17 connexions sur 120.
- **S4.** H02 : `temp_bytes` = 127 Go depuis le 22.10 (stats jamais remises à zéro), `work_mem` = 7 Mo. Le volet 8 mesurait 116 Go à 09:10Z, d'où **+11 Go en 12,6 h**. La pose hygiène de 19:49Z vise exactement ce point. Son contrôle T1 (07.11 vers 19:57Z) est déjà programmé par A. Rien à ajouter.
- **S9.** Âge xid 176,5 M ; rollbacks 6,5 % ; 2 deadlocks. Sans danger aujourd'hui (le bouclage est à 2 milliards ; à 200 M, Postgres lance seul un vacuum de gel). Mais ce rythme de xid se mesure entre T0 et T1. S'il dépasse 3 M par jour, il faudra chercher les blocs à exception qui écrivent (sous-transactions).
- Plus grosses tables (H03) : `event_log_2026_10` 188 Mo, `app_state` 59 Mo (86 991 réécritures), `eventlog_archiv_marken` 33 Mo (compteurs inchangés depuis le correctif du 03.11), `papierkorb` 14 Mo. Aucune table à plus de 1 000 lignes mortes (H04).
- KV (H05–H07) : 410 clés, 88 Mo, 61 écrites en 24 h. Les plus réécrites en 24 h : `state:eventlog` (v73 175) et `state:eventlog_stand` (v62 144).
  - Ces deux clés sont encore écrites alors que le journal est passé en tables.
  - C'est connu et suivi : contrôle K2 de l'hygiène sur `coord/hygiene-controle`. Je ne double pas l'alerte.

## 7. Comptes et rôles (R01–R03)

- La lecture des T0 R02 « rôle inconnu 29 / sans permission 87 / droles hors enum 17 » est **fausse**. Ce n'est pas un défaut de la prod :
  - `profiles.role` vaut `mitarbeiter` ou `disposition` (une classe d'app) ;
  - les drôles ont leur propre vocabulaire (`src/lib/roles.js:7,13,42` : master, chefin, lnb, material, qm…) ;
  - `role_permissions` n'a aucune ligne pour `mitarbeiter`, et c'est voulu (15 rôles Dispo portent de 58 à 318 permissions).
  - La v2 mesure les vraies incohérences : classe hors `mitarbeiter`/`disposition`, Dispo avec `rolle = mitarbeiter`, MA avec rôle Dispo ou avec drôles, drôle hors vocabulaire.
- Réel au T0 :
  - 0 profil sans rôle, sans compte auth, ou avec une fiche introuvable ou partagée ;
  - **S6** : 1 compte actif `disposition` avec `rolle = mitarbeiter` (R01) ;
  - 2 MA sans fiche (`ma_sans_fiche`) ;
  - **S5** : 2 comptes de test actifs (geschaeftsfuehrung, administrator), qui portent à eux deux tout le jeu de drôles, master compris (R03 : `dont_test` = 2 sur chaque drôle).
  - S5 et S6 se corrigent **par l'app** (écran des comptes) : c'est un geste en prod, donc A.

## 8. Ce qui part, et à qui

- **B**, en un message (DEMANDE, PROTOCOLE §3 ter « regrouper ») :
  - S2 (erreurs client) avec sa recette de banc ;
  - S1 (a) (banc de l'horloge des veilles).
- **A**, en copie, seulement pour les gestes en prod :
  - S1 (b) (allumer `waechter_uhr`, staging puis prod, après le banc de B) ;
  - S5 et S6 (comptes, par l'app).
- **Au T1** : S3 (push-abo-erinnerung), S4 (hygiène), S7 / M01 (parité réelle), S8 (collisions sans trace), S9 (rythme des xid), C05 (arriéré des `erinnerungen`).

## 9. SANTE-PROD.json v2 (pour le T1)

| id | changement | pourquoi |
|---|---|---|
| M01 | SQL pur (logique kv4 lue dans `pg_proc.prosrc`), plus aucun appel de fonction de l'app | T0 : 400, EXECUTE retiré au rôle de lecture |
| F02 | bornée à 30 jours (`total` → `sur_30j`) | T0 : 503, vraisemblablement passager ; requête allégée |
| E01–E05 | `aktion like 'ausstand\_%'` ; E02 compte `boucles_stoppees` et `traces_trop_grosses` | `ausstand_schleife_gestoppt` et `ausstand_spur_zu_gross` existent (`storage.js:3197`, `:3246`) |
| N03 | « poussées après retrait » limité à `push_ergebnis = 'gesendet'` | artefact du marquage `push_uhr_ticken:126-131` |
| R02 | vraies incohérences (classe, Dispo/MA croisés, drôles hors vocabulaire de `roles.js`) | la mesure T0 comparait deux vocabulaires différents |
| C05 | nouvelle : `erinnerungen` actives, échues, échues depuis plus de 3 jours, par type et étape | S1 : arriéré avant l'allumage |

Banc v2 : 42 requêtes, 0 échec, sur a1f95e4a4 et t23 598374f7a. M01 comparée à la vraie fonction sur 87 domaines.
