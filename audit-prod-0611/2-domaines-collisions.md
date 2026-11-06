# Volet 2 — Migration « ligne par ligne, domaine par domaine » et collisions de données (PRODUCTION)

- Version contrôlée : commit `cfb9bb5b4` (worktree `scratchpad/prod`). Relevé de la prod : 06.11.2026, **lecture seule**.
- Méthode : compte de test `p-rolle-master` (comparaison de visibilité faite avec `p-rolle-einsatzleiter`), REST `GET` sur `app_config`, `app_state`, les tables ; une seule RPC, `plan_woche_lesen` (stable). Aucune écriture, aucun SQL, aucune API de gestion.
- Scripts (tous en lecture) : `scratchpad/audit/d2/*.mjs`. Résultats bruts : `scratchpad/audit/d2/out/`. Ces fichiers contiennent des valeurs de prod et restent dans le scratchpad. Ce rapport ne contient **aucune donnée personnelle** : seulement des clés, des familles, des comptes et des dates.
- **Ce que le compte de test ne voit pas** (refus 42501, donc non mesuré) : `kv_kollision_zaehler` (compteur de la Kollisions-Spur), `kv_zeilen`, `kv_zeilen_domaenen`, `kv_lese_abweichungen`, `event_idempotenz`, `ausgangsdokumente`, `akten`, `dokumentregister*`, `geo_cache`, ainsi que les clés `backup:*` (permission `config.write`, migration `20261027040010`). Les deux comptes de test voient **0 clé `backup:*`**, donc ni leur nombre ni leurs dates n'ont pu être relevés.

## Synthèse

| # | Constat | Gravité |
|---|---|---|
| C1 | La journée du 30.10 (et celle du 26.10) : une tempête de collisions. **7 733 fusions automatiques** de la file d'attente pour motif « kollision », dont **183 ont écrasé 579 champs** d'un côté ; **851 renvois abandonnés pour collision**, dont 523 laissaient **638 écritures en file**. | **majeur** (données écrasées, historique) |
| C2 | 12 notifications `unterkunft_freigegeben` du 02.11 16:39 n'existent **que** dans `state:notifv2`, que plus personne ne lit (la cloche lit la table). Elles sont perdues pour leurs destinataires. | **majeur** |
| C3 | `verwaltung` : `read_from = tables`, mais l'écran lit le **blob** `app:stammdaten`, qui gagne. **7 fiches** diffèrent de `mitarbeiter` (3 actives au blob mais inactives en ligne, 3 sans fonctions au blob, 2 sans nom au blob). | **majeur** |
| C4 | Semaine `05.10-11.10.26` **vide dans les deux sources** (0 Kasten), alors que le journal y montre 54 `kasten_angelegt` et 176 `schicht_zugewiesen`. KV v1034. | **majeur** (à confirmer, dossier `okt/` probablement déjà dessus) |
| C5 | `state:dokumente` (3,1 Mo, v6 164) : environ **18,5 Go réécrits** au total. C'est la clé la plus réécrite en volume, et la 2e source de collisions (542 fusions, 354 renvois abandonnés). Depuis le 03.11, son texte n'est plus qu'un « Nachzug » (texte de rattrapage). | **majeur** (lenteur ; risque de texte périmé) |
| C6 | Le journal au KV : 147 clés, **41,5 Mo**, devenues redondantes (0 entrée KV absente de `event_log`) mais encore lues (« ancien format, lu encore »). Une tranche horaire a été réécrite **2 975 fois en 3,5 h (4,1 Mo)** le 30.10. | **majeur** (perf.), mineur (données) |
| C7 | Planung : **0 écart** sur les 11 semaines indexées (pack identique KV = `plan_woche_lesen`). 8 semaines orphelines au KV hors index ; 1 tag aberrant en 2056. | mineur |
| C8 | Lohn : **0 écart** sur 397 taux (`state:lohnsaetze` = `lohn_stundensaetze`). | conforme |
| C9 | Registre en retard sur la prod : `verlauf` noté `kv` mais en prod à `tables` ; miroir `verwaltung_dokumente` allumé hors registre ; `verlauf:kv = aus` sans effet en mode `tables`. | mineur |
| C10 | Anciennes branches `tables` de `chat` / `kraftstoff` / `ln` : `registerPruefen` signale `tabellen_ohne_schreiber` (lire ces tables donnerait des écrans vides). Elles sont neutralisées par `TABLES_WEICHE_VERALTET`. | mineur (piège latent) |
| C11 | Miroirs serveur : 61 couples clé→table comparés. Écarts réels limités à `kaskaden` (2 lignes sans entrée au blob) ; 7 tables ont une `kv_version` max inférieure à la version de la clé (signal faible). 0 marque de divergence ouverte (17/17 levées). | mineur |
| C12 | Effet de la porte des lignes : **depuis le 31.10, 4 fusions seulement (0 avec écrasement) et 1 renvoi abandonné**. La porte a cassé la tempête. | positif |

---

## Q1 — Le drapeau `read_from` par domaine en prod

Preuve : `GET /rest/v1/app_config?select=*` donne 19 lignes. `read_from` fait 8 897 caractères, `kv_spiegel` 2 469 ; `kollision_spur = "an"`. La carte vivante a été passée à `registerPruefen` (`scripts d2/reg.mjs`).

| Domaine (READ_FROM_DOMAENEN) | prod | relevé du registre (26.10) | câblé (`VERDRAHTETE_DOMAENEN`) |
|---|---|---|---|
| planung, lohn, verwaltung, notifications | **tables** | tables | lohn, verwaltung, notifications |
| verlauf | **tables** | **kv** (en retard) | — (`modusFuer`) |
| anschlaege, antraege, buero, chat, fahrgemeinschaft, finanzen, kaskade, kraftstoff, ln, material, notation, personal, sicherung, unterkunft | kv | kv | chat, kraftstoff, ln |

Autres interrupteurs de la même ligne `read_from` :
- `kvs:<d>` (lecture par la porte `kv_tabellen_lesen`) : **48 domaines à `tables`**, tous présents dans `KV_LESE_QUELLEN`, aucun avec `sperre`. 73 domaines du registre ne sont pas basculés, dont `dokumente`, `stammdaten` et `verwaltung`, qui ont une `sperre`.
- `schreib_zeile.<d> = ein` : **120 domaines**.
- `lies_zeile.<d> = ein` : 7 domaines (ln, chat, fuelwk, fuelreq, dokumente, bestaetigungen, tankbelegzuordnung).
- `kv_spiegel` : 122 miroirs à `an`, c'est-à-dire tout `KV_SPIEGEL` (121 entrées) plus `verwaltung_dokumente`, qui n'est pas au registre.
- Divers : `notifications:kv = aus`, `verlauf:kv = aus`, `dateien / dateien_file / dateien_foto = dual`, `dokumente:cas = fiche`, `dokumente:blob = nachzug`, `chat:bilanz = server`.

**Cohérence avec `quellenRegister.js`.** `registerPruefen` contre la carte vivante ne donne **0 incohérence de branche**. Il reste 2 `tabellen_ohne_schreiber` (C10) et 2 `kv_gewinnt_beim_lesen`. `abgleichBeimLesen()` vaut `false` pour les 19 domaines.

**Où le KV gagne encore à la lecture :**
1. **Les 14 domaines à `kv`** : source unique au KV, `nurKv` (`src/data/quellenRegister.js:329-339`).
2. **verwaltung.stammdatenLesen** : l'écran lit le bloc `app:stammdaten`. Les lignes ne servent qu'au rapprochement, coupé (`quellenRegister.js:154-159`, `src/lib/lohnsaetze.js:237`). Voir C3.
3. **lohn.lohnsaetzeLesen** : même schéma (`quellenRegister.js:193-196`, `lohnsaetze.js:244`). Sans conséquence aujourd'hui (0 écart, C8).
4. **lohn.lohnKonfig** : `lohnBackend()` rend toujours `kv` (`src/modules/lohn/repository.js:72`).
5. **verwaltung.dokumente** (`state:verwaltung`) et **kraftstoff.vorgaenge** (`state:fuelreq`) : KV quelle que soit la valeur du drapeau (`src/modules/verwaltung/repository.js:3496`, `src/modules/kraftstoff/repository.js:2677`).
6. **planung** : les tables gagnent quand `plan_woche_lesen` rend une semaine (`src/data/repositories/planung.js:899-901, 589`). Sinon, ou sur la copie appareil, c'est **le KV** (`planung.js:900-901`). Cela concerne aujourd'hui 8 semaines hors index (C7).
7. **Porte `kvs:`** : en cas d'`abweichung`, la règle est « es gilt das KV » (`src/data/kvTabellenLesen.js:189-194`). Le serveur retombe sur le KV quand le miroir ne suit pas (en-tête, l. 15-18).
8. **verlauf** en `tables` lit `verlauf_seite` **∪ KV** (ancien format) (`quellenRegister.js:357`, `src/lib/verlaufTabelle.js:178`).

---

## Q2 — Le KV et les tables disent-ils la même chose ?

### planung — 0 écart (C7, mineur)
Preuves : `scripts d2/plan.mjs`. `plan:index` v32 (22.10 14:09) contient 11 tags. Il y a 19 clés `plan:week:*`. `plan_wochen` a 11 lignes actives, `plan_kv_index` 11 lignes (`kv_version` 32, donc égal à l'index).
- Pour **les 11 semaines de l'index**, `packWeek(KV) === packWeek(plan_woche_lesen)`. Il n'y a aucune Schicht présente d'un seul côté. Exemples : 02.11 → 15K/44S/96P des deux côtés ; 26.10 → 22K/69S/147P ; 19.10 → 19K/58S/140P ; 12.10 → 19K/47S/160P.
- **8 clés `plan:week:*` hors index et hors `plan_wochen`** (14.09, 21.09, 23.11, 30.11, 07.12, 14.12, 21.12, 28.12). Toutes sont vides et ont été écrites pour la dernière fois le 02.10. Ouvertes à l'écran, c'est le KV qui les rend (`planung.js:901`). Sans perte, puisqu'elles sont vides.
- Le tag `28.08-03.09.56` (année 2056) figure à la fois dans `plan:index` et dans `plan_wochen`.

### C4 — Semaine 05.10-11.10.26 vide des deux côtés (majeur, à confirmer)
- KV v**1 034** (la plus haute des semaines), écrite pour la dernière fois le 22.10 à 14:10. La table indique v3, même minute. Les deux sources donnent **0 Kasten**.
- Journal (`event_log`, `domaene=plan`, `ref_text=05.10-11.10.26`) : 1 324 événements, dont 54 `kasten_angelegt`, 176 `schicht_zugewiesen`, 10 `schicht_entfernt`, 2 `schicht_geloescht`, 39 `tag_deaktiviert`. Aucun geste de masse (vider, remplacer, import) n'est journalisé.
- La minute 14:08-14:12 du 22.10 réécrit aussi 4 autres semaines vides et `plan:index` (v32), et contient un `plan_tabellen_nachgezogen`. C'est l'ancien rapprochement où le KV gagnait, coupé le 27.10 (`quellenRegister.js:126-134`).
- Lecture : perte probable d'une semaine passée. La cause n'est pas prouvée par ce volet. Le dossier `scratchpad/okt/` (`liste-05.10-11.10.26.txt`) laisse penser que le sujet est déjà connu.

### C3 — verwaltung : `app:stammdaten` contre `mitarbeiter` (majeur)
Preuves : `scripts d2/sdlohn.mjs`, `sd2.mjs`, `sd3.mjs`. Seules les colonnes autorisées de `mitarbeiter` ont été lues ; la RPC `stammdaten_fichen_lesen`, interdite ici, n'a pas été appelée.
- `app:stammdaten` v3 183 (05.11 11:59) contient **92 fiches** ; `mitarbeiter` a 140 lignes, dont 139 non supprimées. Toutes les fiches ont leur ligne.
- **47 lignes vivantes sans fiche** : toutes `aktiv=false` (départs, doublons, fusions). C'est attendu, rien n'est perdu.
- **7 fiches réellement divergentes** sur les champs lisibles : 3 où la ligne dit `aktiv=false` alors que le blob ne porte pas d'`aktiv` (donc active) ; 3 où le blob n'a pas de `funktionen` alors que la ligne en a 3 à 6 ; 2 où le **nom est vide dans le blob** (dont une avec l'e-mail vide côté ligne). 5 autres écarts « liste vide contre null » ne sont pas comptés.
- Effet : l'écran lit le blob (gagnant), alors que tout ce qui lit `mitarbeiter` (RLS, serveur, vues) voit d'autres valeurs. `fichenAbgleichen` saute les fiches sans nom (`src/lib/lohnsaetze.js:386`) : ces 2 fiches ne se rapprocheront jamais. Le relevé du registre (« 1 Fiche mit abweichendem Feld », `quellenRegister.js:182`) n'est plus à jour.

### C8 — lohn : 0 écart (conforme)
`state:lohnsaetze` v3 928 contient 397 taux et 0 Funktionszusatz. `lohn_stundensaetze` a 397 lignes, toutes « depuis toujours », et `lohn_funktionszusaetze` 0. Bilan : **0 différent, 0 seulement au blob, 0 seulement en table** (règle `lohnAenderungen`, arrondi à 4 décimales).

### C2 — notifications : `state:notifv2` contre la table `notifications` (majeur)
Preuves : `scripts d2/notif.mjs`, `notif2.mjs`.
- `notifications:kv = aus` : la copie KV n'est plus tenue et la cloche lit la table (`quellenRegister.js:243-256`, `backendFlag.js:156-158`).
- `state:notifv2` v**5 818**, réécrite pour la dernière fois le **03.11 à 09:27:26**, contient 14 entrées, toutes datées du 02.11 16:39:51. **12 de ces 14 n'existent pas en table**, aucune n'ayant un équivalent même `typ` + `ref`. Les 12 sont de type `unterkunft_freigegeben`.
- La table compte 273 lignes (22.10 → 05.11), dont 59 postérieures à la dernière écriture KV. Côté table, le 02.11 à 16h ne contient qu'une seule notification (d'un autre type).
- Lecture : ces 12 notifications sont parties au KV seul (fenêtre « carte read_from pas encore lue », décrite dans `backendFlag.js:347-353`, corrigée par `konfigWarten`, importé dans `src/modules/notifications/repository.js:24`). Depuis le 03.11 09:27, plus aucune écriture n'a lieu au KV, ce qui va dans le sens de la correction. **Les 12 notifications ne sont pas rattrapées.**

### C6 — verlauf : le KV contre `event_log` (aucune perte ; perf. majeure)
Preuves : `scripts d2/verl.mjs`.
- 147 clés `state:eventlog*` (41,5 Mo) contiennent 82 971 entrées, dont **16 439 doublons** d'une clé d'archive à l'autre. **0 entrée KV absente** de `event_log` (67 853 lignes `quelle_key=verlauf`, du 02.10 au 06.11).
- Dernières écritures KV : `state:eventlog` v**73 167** et `state:eventlog_stand` v62 136 le 03.11 09:27, et des tranches les 01.11 et 02.11. C'est la double écriture décrite dans `backendFlag.js:362-374`. Plus rien depuis.
- `verlauf:kv = aus` n'agit qu'en mode `dual` (`backendFlag.js:293-295`). En `tables`, il est sans effet (C9).

### C11 — Miroirs serveur (`kv_spiegel = an`) : version et nombre d'entrées
Preuves : `scripts d2/sp.mjs`, `sp2.mjs`. 126 couples miroir→table : 118 lisibles, 8 refusés. Sur les 61 groupes clé→table qui ont une `kv_version`, les écarts de comptage apparents viennent de domaines répartis sur deux tables (fuhrpark 48 + 53, unterkunft 19 + 113) et se compensent. Il reste :
- `kaskaden` : 29 lignes pour 20 entrées dans `state:kaskade_journal` ; **2 lignes n'ont pas d'entrée au blob** (cascades Baustelle du 27.10, dont une ni `offen` ni `beendet`).
- `kv_version` max inférieure à la version de la clé pour 7 tables (urlaub_konto 1055/1059, unterkunft_kandidaten 324/337, material_inventar 413/440, ln_kv_nachweise 103/104, ma_kv_qualis 63/64, notification_quittungen 56/57, fahrzeuge 551/553). C'est un **signal faible** : un miroir incrémental ne réécrit pas les lignes inchangées. Le contenu n'a pas été comparé.
- 28 tables kv4 rendent 0 ligne (statistik, qm, anschlag, fahrgemeinschaft…) : RLS ou vraiment vides, **non tranché** avec ce compte.

---

## Q3 — Traces de collisions et de conflits de version

### Dans le journal (`event_log`, table, puisque verlauf est à `tables`)
Comptes exacts (`Prefer: count=exact`, filtre `ilike` colonne par colonne ; la requête `or=(…)` globale tombe en timeout 57014). « kollision », « collision », « divergenz », « konflikt » sont absents de `aktion` et de `typ`. Le motif apparaît dans `grund = 'kollision'`, sur **8 585 lignes** :

| aktion (domaene `system`) | n | période | par jour |
|---|---|---|---|
| `ausstand_automatisch_zusammengefuehrt` | **7 733** | 24.10 14:17 → 04.11 16:26 | 24.10 : 82 · 25.10 : 132 · **26.10 : 3 999** · 27.10 : 100 · 28.10 : 5 · 29.10 : 1 · **30.10 : 3 410** · 02.11 : 1 · 03.11 : 1 · 04.11 : 2 |
| `ausstand_nachsenden_abgebrochen` (`grund=kollision` ; 887 au total : 851 kollision, 29 verweigert, 4 netz, 3 sitzung_tot) | **851** | 05.10 → 03.11 | pics 23.10 : 253, 26.10 : 169, 24.10 : 135, 27.10 : 86 ; 03.11 : 1 |
| `ausstand_automatisch_beiseitegelegt` | 1 | 03.11 21:55 | `state:material` |

Ventilation par clé (familles) des 7 733 fusions : `state:eventlog*` 6 532, `state:dokumente` 542, `state:dossiers` 231, `state:lohnsaetze` 178, `state:kaskade_journal` 90, `plan:praesenz:*` 62, `state:notifv2` 42, `state:ist` 19, puis moins de 10 chacune. 4 267 de ces lignes portent `uebernommen_aus` : elles ont été reprises du journal KV lors de la bascule.

**Fusions qui ont écrasé un côté (`details.konflikte > 0`)** : **183 événements, 579 champs** (`src/lib/storage.js:2378`) :
- `state:kaskade_journal` : 90 (30.10 09:13 → 12:29)
- `state:eventlog*` : 60 (26.10 12:05 → 13:09)
- `state:dossiers` : 14 (26.10 12:04 → 14:57)
- `state:notifv2` : 10 événements mais **402 champs** (27.10 09:10 → 28.10 10:35)
- `plan:praesenz:*` : 5 (24.10 → 30.10)
- `state:dokumente` : 3 (30.10 08:53)
- `state:baustelle_delete_audit` : 1 (27.10)

7 234 fusions sur 7 733 ont eu lieu **sans état de départ** (`mitAusgangsstand=false`). Sur un champ changé des deux côtés, c'est alors l'heure qui tranche.

**Renvois abandonnés pour collision** (`src/lib/storage.js:1440`) : 523 événements laissaient des écritures en file, **638 au total** : `state:eventlog*` 228, `state:dokumente` 225, `plan:praesenz:*` 53, `state:notifv2` 49, `state:lohnsaetze` 14, `state:kaskade_journal` 10, `state:dossiers` 5, `state:conf2` 4, `plan:week:*` 3, `state:dispoprofiles` 3, `state:unterkunft_entscheidungen` 3, `app:stammdaten` 1, `state:sentinelle` 1, `state:wa` 1. Leur sort (renvoyées plus tard ou perdues) n'est pas lisible avec ce compte.

Autres traces de rapprochement : `plan_tabellen_nachgezogen` 150 (13.10 → 27.10), `stammdaten_tabellen_nachgezogen` 86 (10.10 → 26.10), `lohn_tabellen_nachgezogen` 5 (14 → 16.10), `dokumenttypen_sigle_nachgezogen` 2. **Aucune trace après le 27.10**, ce qui correspond à la coupure du rapprochement à la lecture.

### Le journal KV (`state:eventlog`, EVENTLOG_KEY, `src/lib/verlauf.js:32`)
Il ne contient plus que 2 entrées (02.11). Les archives contiennent 82 971 entrées, toutes reprises en table : les comptes ci-dessus les incluent déjà.

### Marques de divergence (`divergenz_marken`, sans `kv_stand`/`tabellen_stand`)
17 marques, **0 ouverte**. 1 `manuell` (12.09, levée le 24.09) et 16 `kaskade` (14.10 → 22.10), toutes levées le **25.10 à 08:36**.

### `backup:*`
**Non mesurable** : 0 clé visible pour master comme pour einsatzleiter (lecture réservée à `config.write`, migration `20261027040010`).

### Versions anormalement hautes
`app_state` : 389 clés visibles, `select=key,version,updated_at`.

| clé | version | taille | dernière écriture |
|---|---|---|---|
| `state:eventlog` | **73 167** | 1,5 Ko | 03.11 09:27 |
| `state:eventlog_stand` | 62 136 | 0,1 Ko | 03.11 09:27 |
| `state:eventlog_archiv_stand` | 10 116 | — | 02.11 17:53 |
| `state:dispoprofiles` | 7 213 | 5,5 Ko | 04.11 11:44 |
| `state:eventlog_archiv` | 6 391 | 1,6 Mo | 13.10 18:21 |
| `state:dokumente` | 6 164 | **3,1 Mo** | 05.11 21:55 |
| `state:notifv2` | 5 818 | 4,8 Ko | 03.11 09:27 |
| `state:lohnsaetze` | 3 928 | 23 Ko | 03.11 19:20 |
| `state:dossiers` | 3 785 | 14 Ko | 28.10 10:42 |
| `app:stammdaten` | 3 183 | 34 Ko | 05.11 11:59 |
| `plan:praesenz:*` (11 clés) | jusqu'à 3 102 par jour ; 11 616 au total | < 0,1 Ko | 06.11 00:06 |
| `state:eventlog_archiv_tag_2026-10-30__09` | 2 975 | 4,1 Mo | 30.10 12:28 |
| `state:kaskade_journal` | 2 001 | 18 Ko | 02.11 23:10 |

Rafales mesurables sur les clés datées : `eventlog_archiv_tag_2026-10-30__09` a été réécrite **environ 850 fois par heure** (2 975 versions en 3,5 h, 4,1 Mo l'une, soit environ 12 Go). `…_30__10` : 1 829 versions en 9 h. `…_26__12` : 127 versions de 5,4 Mo en 1,1 h. Ces fenêtres coïncident avec les tempêtes de fusions du 26.10 et du 30.10.

---

## Q4 — Les clés les plus grosses (taille du JSON)

Total visible : **88,3 Mo** sur 389 clés.

| famille | clés | taille | plus grosse | version max | lecture |
|---|---|---|---|---|---|
| `state:eventlog*` | 147 | **41,5 Mo** | 5,4 Mo | 73 167 | **majeur** : redondant avec `event_log`, mais encore lu (union) et réécrit jusqu'au 03.11 |
| `file:*` | 54 | 39,6 Mo | 2,9 Mo | 0 | jamais réécrites (v0), copie Storage en `dual` : poids mort, pas de collision |
| `state:dokumente` | 1 | **3,1 Mo** | — | 6 164 | **majeur** : version × taille ≈ **18,5 Go réécrits** ; 542 fusions et 354 renvois abandonnés |
| `state:msgs` | 1 | 390 Ko | — | 129 | mineur |
| `foto:*` | 12 | 283 Ko | 43 Ko | 5 | — |
| `plan:week:*` | 19 | 257 Ko | 79 Ko | 1 034 | réécriture serveur par `plan_woche_schreiben_zeile` |
| `state:verwaltung` | 1 | 205 Ko | — | 1 059 | KV seul (`verwaltung.dokumente`) |
| `state:conf2` | 1 | 161 Ko | — | 502 | |
| `state:zeitbefunde` | 1 | 90 Ko | — | 500 | |
| `state:unterkunft_entscheidungen` | 1 | 73 Ko | — | 337 | |

Volume cumulé réécrit (version × taille actuelle) : environ **49,7 Go** au total. Les plus gros contributeurs sont `state:dokumente` (18,5 Go), `eventlog_archiv_tag_2026-10-30__09` (11,8 Go), `state:eventlog_archiv` (9,7 Go) et `…_30__10` (2,7 Go).

**C5 — `state:dokumente`.** Depuis le 03.11, `dokumente:blob = nachzug` (`supabase/migrations/20261103171100_lotb_dokumente_blob_nachzug.sql`) : une fiche écrite ne réécrit plus les 2,8 Mo de texte, seulement la version. Le texte de la clé peut donc être **en retard sur les lignes** (`dokumente_blob_stand.veraltet`). Tout lecteur du texte brut (client ancien, sauvegarde, démo, ou la porte au-delà de 1 Mo, cf. `src/data/kvLeseQuellen.js`, `sperre` de `dokumente`) lit alors une version périmée. Ce point n'a pas pu être mesuré : `ausgangsdokumente` et `kv_zeilen` sont refusées au compte de test.

---

## La porte des lignes (`u3ZeilenAnmelden` / `zeilenDomaeneAnmelden`) — C12
- Code : `src/lib/umzugU3Zeilen.js:70-96` (U3 : lohnsaetze, kaskade_journal, praesenz — `fluechtig` —, notifv2), `src/lib/schreibZeile.js:66-127` (CAS par ligne ; `grund = aus` donne le blob, l. 123 ; collision levée sans rien écraser, l. 124-126). Inscriptions : `src/modules/notifications/repository.js:2391-2392`, `src/data/repositories/planung.js:1672-1673`, `src/lib/kaskade-journal.js:477-478`, `src/lib/lohnsaetze.js:1159-1162`, ainsi que les modules `src/lib/umzug/*.js`.
- En prod, 120 `schreib_zeile.<d> = ein`, dont les 4 domaines U3 et `plan_week`, `stammdaten`, `dokumente`.
- Mesure de l'effet : du 24.10 au 30.10, **7 728 fusions, dont 183 avec écrasement** ; depuis le 31.10, **4 fusions, aucune avec écrasement**, et 1 renvoi abandonné (03.11). La porte a fait ce qu'elle promettait sur les clés qui collisionnaient.
- Limite : la concordance « interrupteur `ein` ↔ domaine inscrit côté client » n'a pas pu être établie statiquement, parce que les inscriptions sont générées par des tables dans `src/lib/umzug/*.js`. La table serveur `kv_zeilen_domaenen` est refusée au compte de test. **À vérifier par banc.**

## Recommandations (pour la coordination ; rien n'a été modifié)
1. **C2** : réémettre ou rattraper les 12 `unterkunft_freigegeben` du 02.11 depuis `state:notifv2`, puis vider ou geler la clé, maintenant inutile sous `kvAus`.
2. **C3** : tant que `verwaltung` lit le blob, corriger les 7 fiches. Les 2 fiches sans nom au blob sont à traiter à part, car le rapprochement les ignore (`lohnsaetze.js:386`). Ensuite, basculer la lecture des fiches sur les lignes.
3. **C1** : rapprocher les 523 renvois abandonnés avec écritures en file (638) de leur sort réel, via le service_role ou la Diagnose ; en priorité `state:dokumente` (225) et `plan:praesenz` / `notifv2`.
4. **C4** : confirmer avec le dossier `okt/` la reconstruction de la semaine 05.10-11.10.26.
5. **C6** : arrêter la lecture « ∪ KV » de `verlauf` puisque 100 % du KV est en table, puis archiver les 41,5 Mo de `state:eventlog*`.
6. **C9** : mettre à jour `READ_FROM_PRODUKTION_2026_10_26` / `gemessen` dans `quellenRegister.js` et y déclarer `verwaltung_dokumente`.
