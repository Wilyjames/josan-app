# AUDIT 3 · Vitesse, erreurs, charge du jumeau numérique (16.12.2026)

**Base mesurée :** `reprise/planspiel-prod-1215` (prod + Planspiel de la nuit).
**Déjà traité ailleurs, donc pas repris ici :** la charge des signaux et des tâches planifiées des signaux (`waechter-uhr`, `netz-motor`, `netz-vorschlaege*`, Fuhrpark, `team-anforderung-auto-erinnern`) et les quatre minuteries de relecture du jumeau (`zwillingRegler/laden.js:71-75`, `zwillingZustand/laden.js:81`, `conceptReste/laden.js:65`, `Vorausblick.jsx:130`). Ces points sont dans la session SIGNALE : `docs/ablaeufe-1216/AUDIT.md` §7, branche `reprise/ablaeufe-audit-1216`.

## Comment les mesures ont été faites

| zone | outil | garde |
|---|---|---|
| serveur (prod) | `scripts/audit-1216/messung-vitesse.mjs --ref prod` | chaque requête passe par `nurLesend` : `begin transaction read only` et `read_only:true`. Seuls des **agrégats** sortent : le texte des requêtes est réduit à une étiquette, sans id ni nom. Tout ce qui contient « lohn » est filtré dans le SQL. |
| build | `vite build` en build de banc | `VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9` et une staging morte. Un 2e build avec `--sourcemap` (dans le scratchpad, non poussé) sert à la composition des morceaux. |
| téléphone, démarrage | `scripts/audit-1216/tel-erstanzeige.cjs` | `vite preview` du dist de banc, 390×844, CPU ×4, 4G (40 ms, 9 Mbit/s), service worker bloqué (cache froid), 3 passages |
| téléphone, écran jumeau | `scripts/audit-1216/tel-zwilling.mjs chefin` | serveur vite de banc (`bancOhneProd`), `?dev=dispo`, 390×844, CPU ×4 |
| rendu | lecture du code des modules `zwilling*` et `planspiel1215` | aucun fichier de paie ouvert |

Les statistiques `pg_stat_statements` couvrent **54 jours** (depuis le 22.10). Les compteurs de tables (`pg_stat_user_tables`) couvrent la même période.

Repères globaux en prod : la base fait **2,56 Go**, le cache est touché à 100 %, `work_mem` = 7 Mo, `statement_timeout` = 120 s. Aucune tâche planifiée n'a échoué en 7 jours.

---

## A. Serveur

### A1 · BLOQUANT · Boucle « lecture → écriture → signal → lecture » du jumeau
- **Ce que l'utilisateur ressent :**
  - Le téléphone chauffe et la batterie fond tant qu'un écran du jumeau est ouvert.
  - Le serveur ralentit pour tout le monde.
  - Le disque de la base se remplit d'environ 1 Go par jour.
- **Cause :**
  - `zwilling_fakten_lesen()` (migration `20261213121300_zwilling_nur_hauptprofil.sql`) appelle d'abord `zwilling_netz_spiegeln()` et `zwilling_ereignisse_spiegeln()`.
  - Ces deux fonctions font un `insert … on conflict do update … letzte_am = now()` **pour chaque fait ouvert**, puis un `update` de fermeture (`20261213050000_zwilling_ein_zustand.sql:300-337`). Une lecture **écrit donc toujours**, même si rien n'a changé.
  - Chaque instruction déclenche `trg_99_zwilling_echtzeit` (for each statement), qui envoie `realtime.send('zwilling', 'geaendert')` (`20261213730500_zwilling_echtzeit.sql:19,38`).
  - Chaque client abonné (`zwillingZustand/laden.js:84`, `zwillingRegler/laden.js:73`) relit 500 ms plus tard (`data/broadcast.js:14`), et la boucle repart.
  - Un seul onglet ouvert suffit à l'entretenir : il reçoit son propre signal.
- **Mesuré (prod) :**
  - `realtime.messages`, broadcasts privés : 4 le 13.12, **1 980 007** le 14.12, **3 751 713** le 15.12. Cela fait ≈ 43 messages par seconde, tous `broadcast / zwilling / geaendert` (130 603 sur les 6 dernières heures).
  - Les partitions temps réel pèsent **1,81 Go, soit 70 % de la base**. La partition du 15.12 fait 1,1 Go à elle seule, dont 333 Mo d'index jamais lus.
  - `zwilling_fakten` : 502 lignes mais **5 530 816 mises à jour**.
  - `zwilling_fakten_lesen` : 87 196 appels, 78 ms en moyenne, 6 827 s cumulées.
  - Les 3 jours de messages sont gardés (rotation de Supabase).
- **Correction :**
  - (1) Dans les deux `…_spiegeln`, n'écrire que si la ligne change : `on conflict … do update … where (z.titel, z.daten, z.schwere, z.offen) is distinct from (excluded.titel, excluded.daten, excluded.schwere, true)`. Ne plus toucher `letzte_am` à la lecture. L'`update` de fermeture ne touche déjà que `offen`.
  - (2) Déclencheur : `realtime.send` seulement si l'instruction a vraiment changé des lignes (déclencheur `for each statement` avec `referencing new table`, et test `exists`).
  - (3) Côté client, ne pas relire sur un signal reçu moins de 2 s après sa propre lecture.
- **Effort :** S pour (1) et (3), M pour (2) (une migration, avec un banc PGlite qui compte les `realtime.send`).

### A2 · GÊNANT · Le KV `app_state` reste la plus grosse dépense serveur visible par l'utilisateur
- **Ce que l'utilisateur ressent :** les ouvertures d'écrans qui lisent des listes (dispo, dokumente, LN) prennent 0,1 à 0,5 s côté serveur par appel. Certaines finissent en timeout client.
- **Cause :** les lectures KV et les fichiers stockés dans le KV.
  - `app_state` : 701 clés, **194 Mo de valeurs**, 175 Mo de TOAST, 187 691 mises à jour, 43 796 seq scans.
  - **258 fichiers `file:*` = 148 Mo** dans la même table, dont **20,4 Mo en double exact** (234 contenus distincts ; 5 clés portent le même fichier de 2,99 Mo).
  - `state:eventlog_archiv_tag_*` : 40 Mo sur 121 clés, la plus grosse à 5,5 Mo.
- **Mesuré :**

  | lecteur | appels | ms en moyenne | s cumulées |
  |---|---|---|---|
  | `kv_zeilen_lesen` | 126 587 | 99,9 | 12 646 |
  | `kv_tabellen_lesen` | 81 346 | 139,5 | 11 351 |
  | `kv_tabellen_lesen_versioniert` | 114 615 | 53,8 | 6 169 |
  | `app_state_eigen_lesen` | 46 949 | 126,8 | 5 955 |
  | `app_state_eigen_viele_lesen` | 38 582 | 153 | 5 902 |
  | SELECT directs sur `app_state` | 1 210 416 | 19,6 | 23 780 |

  - `app_state` déborde aussi sur disque : 13,8 Go de fichiers temporaires.
  - Côté client, sur 14 jours : 9 timeouts sur `kv_zeilen_lesen` et 5 sur `kv_tabellen_lesen_versioniert`.
- **Correction :**
  - Sortir les `file:*` vers le Storage. La tâche `dokumente-blob-nachzug` existe déjà : vérifier pourquoi 148 Mo restent dans le KV.
  - Dédoublonner par empreinte md5.
  - Archiver `eventlog_archiv_tag_*` vers `event_log` (déjà partitionné) puis purger.
  - Pour les lectures KV : ne lire que la version si rien n'a changé (`kv_tabellen_lesen_versioniert` le fait déjà, donc le généraliser).
- **Effort :** M (fichiers), M (archives), S (dédoublonnage).

### A3 · GÊNANT · Lecteurs lents des Dokumente
- **Ce que l'utilisateur ressent :** l'ouverture ou l'enregistrement d'un document prend 1 à 3,5 s, et jusqu'à 8 s au pire.
- **Cause et mesure :**

  | fonction | appels | ms en moyenne | ms au pire |
  |---|---|---|---|
  | `dokument_version_archivieren` | 377 | 3 524 | 7 994 |
  | `dokumente_ketten_der_ids` | 2 935 | 1 265 | 7 954 |
  | `dokument_lesen` | 21 | 1 010 | 1 651 |
  | `dokumente_zeilen_setzen` | 448 | 693 | 4 246 |
  | `dokument_setzen` | 1 195 | 613 | 7 141 |
  | `dokumente_ketten_lesen` | 715 | 617 | 4 554 |
  | `dokumente_ma_koepfe_lesen` | 2 971 | 500 | 5 873 |

  - Ces fonctions écrivent ensemble ≈ 25 Go de fichiers temporaires : tris et agrégats JSON au-delà de `work_mem` (7 Mo).
- **Correction :**
  - Lire le plan de `dokumente_ketten_der_ids` et `dokumente_ma_koepfe_lesen` (EXPLAIN sans ANALYZE, en staging).
  - Éviter le `jsonb_agg` de la chaîne entière : paginer ou ne renvoyer que les têtes.
  - Monter `work_mem` à 16 Mo pour ces fonctions seulement (`set work_mem` dans la définition).
- **Effort :** M.

### A4 · GÊNANT · Lecteurs du Regler et de l'autonomie qui tombent en timeout
- **Ce que l'utilisateur ressent :** l'écran Regler ou Autonomie du jumeau reste vide ou affiche une erreur.
- **Cause et mesure :**
  - `zwilling_regler_lesen` : 2,2 s en moyenne, 7 s au pire.
  - `zwilling_autonomie_lesen` : 2,3 s en moyenne, 7,6 s au pire.
  - Le client a reçu **13 fois `57014`** (annulation par timeout) en 14 jours sur `zwilling_regler_lesen` et `zwilling_autonomie_einheitlich`.
  - Le chiffre de 2,6 s par appel est déjà connu (§7 SIGNALE). Les **timeouts** sont nouveaux.
- **Correction :**
  - Calculer ces agrégats une fois par tic et les poser dans une table, en parallèle de la tâche `netz-motor`.
  - L'écran lit alors la ligne posée (< 20 ms).
- **Effort :** M.

### A5 · GÊNANT · `notifications` lue en entier 52 000 fois
- **Ce que l'utilisateur ressent :** la cloche et les compteurs sont un peu lents. Surtout, chaque tic serveur coûte plus cher qu'il ne devrait.
- **Cause et mesure :**
  - 18 558 lignes, mais **52 121 seq scans** et **527 652 866 lignes lues en scan**, soit ≈ 10 000 par scan (la table entière).
  - Les lectures du client passent par les index (`empfaenger_id, created_at`). Le scan vient donc des fonctions serveur qui filtrent sur `typ`, `quelle_id` ou `gelesen_am` sans `empfaenger_id`. Les candidats sont les tics de rappel, et en partie le périmètre SIGNALE.
  - L'index partiel `(empfaenger_id) where gelesen_am is null` n'a servi que **179 fois**.
  - La table grossit de 11 024 lignes par 30 jours, **sans purge** (0 ligne de plus de 180 jours, mais rien ne supprime).
- **Correction :**
  - Index `(typ, quelle_id) where zurueckgezogen_am is null` ou `(typ, created_at)` selon le plan des tics (à confirmer par EXPLAIN en staging).
  - Purge ou archivage des notifications lues de plus de 90 jours.
  - À coordonner avec SIGNALE, qui réduit déjà le volume.
- **Effort :** S (index), S (purge).

### A6 · GÊNANT · `app_state_datei_waisen_berechnen`, la tâche la plus lourde hors signaux
- **Ce que l'utilisateur ressent :** un ralentissement général à :23 chaque heure.
- **Cause et mesure :**
  - La tâche `waisen-berechnen-stuendlich` prend **4,8 s en moyenne et 7,3 s au pire**, 24 fois par jour, soit 116 s/jour.
  - Fonction : 755 appels, 3 694 s cumulées, 13,4 s au pire.
  - Elle relit les 148 Mo de fichiers du KV (voir A2).
- **Correction :** la passer en quotidien (la nuit) ou en incrémental (`updated_at > dernier passage`). Elle deviendra légère d'elle-même quand A2 sortira les fichiers.
- **Effort :** S.

### A7 · GÊNANT · Partitions `event_log` lues sans la clé de partition
- **Ce que l'utilisateur ressent :** le Verlauf et les fiches d'historique sont lents.
- **Cause et mesure :**
  - `event_log_2026_10` : 612 seq scans pour **62 203 142 lignes lues**.
  - `event_log_2026_12` : **549 241 seq scans** (petite partition, mais un scan par appel).
  - `verlauf_gezielt` : 862 ms en moyenne ; `verlauf_seite` : 127 ms × 17 204 appels.
  - Les requêtes ne filtrent pas sur `am`, donc toutes les partitions sont lues.
- **Correction :**
  - Toujours borner par `am >= …` dans `verlauf_seite` et `verlauf_gezielt`, pour que Postgres puisse sauter les partitions.
  - Index `(domaene, am desc)` par partition, si absent.
- **Effort :** S à M.

### A8 · COSMÉTIQUE · Postgres_changes (WAL) et rotation
- `tab:realtime` (`list_changes` de Supabase Realtime) : 6,9 millions d'appels, **66 311 s** cumulées. C'est la 1re dépense en temps cumulé (≈ 20 min par jour).
  - Seules 2 tables sont publiées. Le coût est le sondage du WAL : il gonfle avec chaque écriture, donc avec A1.
  - Correction : rien à faire après A1, à remesurer. Effort S.
- `eventlog_archiv_marken` : 5,3 millions d'insertions pour 5,26 millions de suppressions sur 60 000 lignes. Les marques sont réécrites en boucle, ce qui coûte en vacuum.
  - Correction : `on conflict do nothing` au lieu de « supprimer puis réinsérer ». Effort S.
- `sicherung_tabellen` : **162 Mo** de sauvegardes dans la même base (456 lignes). Une sauvegarde qui vit dans la base qu'elle protège gonfle la base et ne protège pas du pire.
  - Correction : rotation (garder 14 jours) ou export vers le Storage. Effort S.

---

## B. Erreurs (prod, `client_fehler_zaehler`, 14 jours, comptes seuls)

### B1 · GÊNANT · Appels refusés `42501` (droit manquant) sur les écrans du jumeau
- **Ce que l'utilisateur ressent :** des blocs vides ou « keine Berechtigung » sur certains profils. Le client essaie quand même, à chaque ouverture.
- **Mesuré :**

  | RPC | refus `42501` |
  |---|---|
  | `zwilling_messung_lesen` | 29 |
  | `tagesbericht_stamm_lesen` | 28 |
  | `bautagebuch_liste` | 26 |
  | `tagesbericht_mein_zwilling_lesen` | 25 |
  | `zwilling_autonomie_lesen` | 7 |
  | `zwilling_katalog_stand` | 7 |
  | `zwilling_meine_ablaeufe` | 7 |
  | `zwilling_regler_lesen` | 7 |
  | `zwilling_fakten_lesen` | 7 |
  | `app_state_eigen_schreiben` | 6 |
  | `glocke_senden` | 5 |

- **Cause :** l'écran monte le composant sans tester le droit (`rechte.js`) avant l'appel.
- **Correction :** garder l'appel derrière le même test de droit que la RPC, et afficher l'état « nicht freigegeben » sans appeler.
- **Effort :** S par écran.

### B2 · GÊNANT · Pics d'erreurs client
- **Mesuré, erreurs par jour :**

  | jour | erreurs |
  |---|---|
  | 06.12 | 95 |
  | 07.12 | 77 |
  | 13.12 | 70 |
  | **14.12** | **214** |
  | 15.12 | 67 |
  | autres jours | 5 à 18 |

  - Le pic du 14.12 coïncide avec le démarrage de la boucle A1 (1,98 million de signaux ce jour-là).
- **Erreurs répétées :**
  - `josan_gedaechtnis_lesen` / netz : 63 sur 8 jours.
  - `smart_konto_schreiben` / **PT409** (conflit d'écriture) : 54, plus 33 « netz ».
  - `plan_woche_lesen` / netz : 28 en un seul jour.
  - `zwilling_fakten_lesen` / netz : 23.
  - `zwilling_katalog_stand` / netz : 18.
- **Correction :**
  - A1 d'abord : la relecture en boucle multiplie les chances de coupure.
  - `smart_konto_schreiben` : relire la version puis réessayer une fois sur 409, au lieu de remonter l'erreur.
- **Effort :** S.

---

## C. Build et chargement

### C1 · GÊNANT · Au téléphone, 5,6 Mo compressés téléchargés pendant l'écran de connexion
- **Ce que l'utilisateur ressent :**
  - L'écran de connexion s'affiche vite : **≈ 0,9 s** au premier affichage, utilisable à **1,0–1,1 s**.
  - Mais le téléphone télécharge ensuite toute l'app pendant **≈ 7 s** en 4G (préchargement AuthGate). Si l'utilisateur se connecte avant, le menu attend.
- **Mesuré :** 3 passages, 390 px, CPU ×4, 4G, cache froid.
  - Jusqu'au repos : **5 609 Ko compressés** (14 949 Ko décompressés), 18 fichiers, 0,84–0,94 s de script, plus longue tâche de 383–464 ms.
  - En octobre, la même mesure donnait 4,0 Mo gz (`vite.config.js:73-84`), soit **+40 %** depuis.
- **Composition de la fermeture statique de `App`** (13,0 Mo bruts, ≈ 3,7 Mo gz) :

  | morceau | brut | gzip | contenu principal |
  |---|---|---|---|
  | `geteilt` | 6,6 Mo | 2,05 Mo | 1 353 sources ; en tête les `repository.js` de kraftstoff, verwaltung, material, unterkunft, plus `einsatzsteuerung/logic.js` et `lib/baustelleCascade.js` |
  | `stil` | 2,25 Mo | 348 Ko | dont `src/styles.js` 1,5 Mo de source, `styles/tagesbericht.js` 427 Ko |
  | `App` | 2,1 Mo | 638 Ko | dont `legacy/App.jsx` 1,8 Mo de source |
  | `vendor` | 978 Ko | 355 Ko | avec **xlsx** (984 Ko de source) et **pdf-lib** (758 Ko), qui ne servent qu'à l'export et au PDF |

- **Correction :**
  - (1) Sortir `xlsx` et `pdf-lib` du groupe `vendor` (`scripts/lib/chunk-plan.mjs`) : ils ne sont importés que dans `lib/excel.js`, `ln/registerV5.js` et `lib/dokument/original/*`, et ils ont déjà 20 `import()` dynamiques.
  - (2) Couper `geteilt` en deux (« boot » et « après menu »), comme `geteilt-spaet`.
  - (3) Ne lancer le préchargement d'AuthGate qu'une fois le formulaire rempli (champ mot de passe non vide), pas à l'affichage.
- **Effort :** S pour (1) et (3), M pour (2).

### C2 · GÊNANT · Deux bibliothèques Excel et des doublons
- **Ce que l'utilisateur ressent :** rien directement. C'est du poids et du temps de build.
- **Mesuré :**
  - `xlsx` (vendor, chargé au démarrage) **et** `exceljs` (930 Ko, à la demande) font le même métier.
  - Il y a deux copies de `pako` (jspdf et vendor) et de `tslib`.
  - 90 avertissements `INEFFECTIVE_DYNAMIC_IMPORT` : des `import()` qui ne servent à rien parce que le même module est importé statiquement ailleurs, par exemple `MeineAblaufSchritte.jsx` (TodoEcke contre MeinTagesbericht).
- **Correction :** garder une seule bibliothèque Excel (exceljs, déjà paresseuse) et traiter les 90 avertissements par lots (chaque `import()` inutile → statique, ou l'import statique → paresseux).
- **Effort :** M.

### C3 · GÊNANT · Le Planspiel coûte 617 Ko gz et 186 Mo de mémoire au téléphone
- **Ce que l'utilisateur ressent :** l'onglet Planspiel met **≈ 4,1 s** à s'ouvrir au téléphone. Un téléphone modeste peut recharger la page faute de mémoire.
- **Mesuré :**
  - `planspiel.gen.js` : 3,39 Mo bruts, 617 Ko gz, déjà paresseux (`PlanspielTor.jsx:17`).
  - Tas JS à 186 Mo une fois la ville prête (19 Mo avant).
- **Correction :** sortir les données de la ville du code (JSON lu en flux ou découpé par quartier) et réduire le niveau de détail au téléphone.
- **Effort :** L.

### C4 · COSMÉTIQUE · Données de diagnostic dans le dist
- `gate-sweep.json` (4,4 Mo bruts) et `seiten-abdeckung.json` (1,7 Mo) sont paresseux : seul `DiagnoseView` les charge. Ils ne coûtent rien à l'utilisateur, mais ils alourdissent le déploiement et le précache.
- **Correction :** les exclure du précache `sw.js`. **Effort :** S.

---

## D. Rendu des écrans du jumeau

### D1 · BLOQUANT · La ville 3D du Planspiel continue de tourner après qu'on l'a quittée
- **Ce que l'utilisateur ressent :** le téléphone chauffe et la batterie baisse, même sur un autre onglet. Toute l'app devient plus lente jusqu'au rechargement.
- **Cause :**
  - La boucle `requestAnimationFrame(loop)` de `planspiel1215/host/planspiel.gen.js:383-385` ne s'arrête jamais.
  - `setInterval(sync, 400)` (`planspiel.gen.js:5088`) n'est jamais arrêté.
  - La boucle 2D `takt` (l. 15788) se replanifie même cachée.
  - `PlanspielTor.jsx:61` ne retire que l'élément du DOM.
- **Mesuré (390, CPU ×4) :**
  - Onglet ouvert : **9,8 s de CPU sur 10 s**, le fil principal est saturé.
  - Après être revenu sur l'onglet Zwilling : encore **1,0 s de CPU par 10 s**, et `PL_LAEUFT` reste `true`.
- **Correction :** dans `loop`, `takt` et `sync`, sortir si `!host.isConnected || document.hidden`. Exposer `planspielPause()` et l'appeler dans le nettoyage de `PlanspielBuehne`.
- **Effort :** M.

### D2 · GÊNANT · Ouvrir « Mein digitaler Zwilling » coûte 1 à 1,8 s de script au téléphone
- **Ce que l'utilisateur ressent :** l'écran apparaît en **2,3 à 3,8 s** à la 1re ouverture (serveur de dev, modules froids, donc pessimiste) et en **2,5 s** à la 2e. La 2e ouverture ne profite presque pas du cache.
- **Mesuré :** 390, CPU ×4, profil chefin, 2 passages.

  | ouverture | script | layout et style | éléments DOM |
  |---|---|---|---|
  | 1re | 1 565–1 762 ms | 397–497 ms | ≈ 770 |
  | 2e | 1 037 ms | 779 ms | ≈ 770 |

- **Causes repérées dans le code :**
  - `leitstand/Leitstand.jsx:167` et `premium/LeitstandPremium.jsx:50` : `verlusteJeGlied(...)` parcourt tous les Einsätze à chaque rendu, sans `useMemo`, donc à chaque frappe dans le champ Soll.
  - `etape5/WasWaerePanel.jsx:170-171` : `simulieren()` sur une copie profonde (`JSON.parse(JSON.stringify(week))`, l. 27) dans le corps du composant, à chaque rendu.
  - `etape5/ZwillingModulBand.jsx:127-133`, monté sur **tous** les écrans (`App.jsx:5683`) : il republie `zwillingMelden` à chaque changement de `welt`, même si le résultat est identique, et réveille tous les abonnés.
  - `leitstand/laden.js:264,291-311` (`useLeitstandDaten`, 8 appelants) : ≈ 12 lectures en parallèle à **chaque** montage d'un onglet Regler. `geteilteLesung` ne fusionne que les lectures en cours ; il n'y a aucun cache dans le temps.
- **Correction :**
  - `useMemo` sur `verlusteJeGlied` et `simulieren` (S).
  - Ne republier dans la bande que si l'empreinte change (S).
  - Cache de 60 à 120 s par `heute|profil` dans `useLeitstandDaten`, vidé par `neu()` (M).

### D3 · GÊNANT, BLOQUANT SI LA CLÉ `impaktVorSpeichern` EST AN · Un calcul de semaine par case de la grille
- **Ce que l'utilisateur ressent :** le Wochenplan rame à chaque modification quand l'aperçu d'impact est allumé.
- **Cause :**
  - `legacy/App.jsx:10947-10948` monte `ImpaktVorschau` et `WirkungVorab` **dans chaque case** (Baustellen × 7, soit 100 à 200 cases).
  - `WirkungVorab.jsx:60-61,78` recalcule `stundenWirkung` et `abdeckungWirkung` sur toute la semaine, dans chaque case, et injecte un `<style>` par case.
  - `ImpaktVorschau.jsx:180-194` fait un `JSON.stringify` par case et par rendu, et refait `entscheidungenFuerOhneVeroeffentlichung` N fois.
- **Correction :** calculer une seule fois par semaine (ou pour la seule case focalisée) et sortir le CSS.
- **Effort :** M.

### D4 · COSMÉTIQUE · Petites fuites de rendu
- `conceptReste/RegelkreisFrische.jsx:42` : un minuteur de 60 s par carte. Réutiliser `hooks/MinutenTakt.js`.
- `conceptReste/BandReste.jsx:75` : un tic de 30 s quand « Warum? » est ouvert.
- `components/VerteilungRegler.jsx:244-249` : la recherche normalise ≈ 1 000 lignes à chaque frappe. Utiliser `useDeferredValue` et `memo(Zeile)`.
- `VerteilungRegler.jsx:174-181` et `etape7/ReglerSeite.jsx:151` : `schliessen` est passé inline, donc l'effet focus et clavier est rejoué à chaque rendu (vol de focus possible).
- `zwillingMa/ZwillingMaAnsicht.jsx:153-170` : la fonction `admin-accounts` est appelée par fiche, sans fusion des appels.
- `PlanspielTor.jsx:39-62` : si le parent passe des rappels inline, toutes les lectures de la ville sont relancées. Passer ces rappels par `useRef`.
- **Effort :** S chacun.

**Rien trouvé sur ces points :** pas de `setState` en boucle dans un `useEffect`, pas de contexte React recréé à chaque rendu, et les listes du Leitstand, de la Kette et du Premium sont tronquées (pas besoin de virtualisation).

---

## E. Tableau récapitulatif

| # | gravité | problème | chiffre clé | effort |
|---|---|---|---|---|
| A1 | **bloquant** | boucle lecture→écriture→signal du jumeau | 3,75 M signaux/jour, 1,8 Go = 70 % de la base | S + M |
| D1 | **bloquant** | ville 3D jamais arrêtée | 98 % CPU ouverte, 10 % après sortie | M |
| D3 | bloquant si AN | calcul par case du Wochenplan | 100–200 calculs de semaine par modification | M |
| A2 | gênant | KV : 148 Mo de fichiers, lectures à 100–150 ms | 20 Mo en double, ≈ 65 000 s cumulées | M |
| C1 | gênant | 5,6 Mo gz téléchargés à la connexion | +40 % depuis octobre, ≈ 7 s en 4G | S/M |
| A4 | gênant | Regler et Autonomie en timeout | 2,2 s en moyenne, 13 annulations | M |
| A3 | gênant | Dokumente lents | 0,6–3,5 s en moyenne, 25 Go temporaires | M |
| D2 | gênant | ouverture de l'écran jumeau | 1–1,8 s de script, 2,5 s au téléphone | S/M |
| A5 | gênant | `notifications` lue en entier | 528 M lignes scannées, pas de purge | S |
| B1 | gênant | appels refusés `42501` sur le jumeau | ≈ 160 refus en 14 jours | S |
| A6 | gênant | calcul horaire des orphelins | 4,8 s/heure | S |
| A7 | gênant | `event_log` sans élagage des partitions | 62 M lignes scannées | S/M |
| C2 | gênant | 2 libs Excel, 90 `import()` inutiles | xlsx au démarrage | M |
| C3 | gênant | poids du Planspiel | 617 Ko gz, 186 Mo de tas | L |
| B2 | gênant | 409 sur `smart_konto_schreiben` | 54 en 3 jours | S |
| A8, C4, D4 | cosmétique | WAL, marques, sauvegardes internes, diagnostic, petits rendus | voir plus haut | S |

---

## TOP 10 pour la Chefin

1. **Le jumeau se parle à lui-même sans arrêt.** Chaque fois qu'un écran du jumeau lit sa liste, le serveur la réécrit et prévient tout le monde, et tout le monde relit. Résultat : 3,75 millions de messages par jour, et 70 % du disque de la base rempli par ces messages. C'est la première chose à corriger, et c'est une petite correction.
2. **La ville 3D du Planspiel ne s'éteint jamais.** Une fois ouverte, elle continue de tourner même quand on change d'onglet. Le téléphone chauffe et l'app ralentit jusqu'au rechargement. Il faut la mettre en pause dès qu'on la quitte.
3. **L'app est devenue 40 % plus lourde depuis octobre.** Le téléphone télécharge 5,6 Mo pendant l'écran de connexion, environ 7 secondes en 4G. Deux outils d'export (Excel et PDF) sont chargés dès le départ alors qu'on ne s'en sert que rarement : les charger seulement au besoin est facile.
4. **Des fichiers sont rangés au mauvais endroit.** 148 Mo de fichiers dorment dans la table de réglages de l'app, dont 20 Mo en double. Cela rend plus lentes toutes les lectures de listes. Il faut les déplacer vers le stockage de fichiers.
5. **Les écrans Regler et Autonomie du jumeau mettent plus de 2 secondes** à se calculer, et ils ont déjà été coupés 13 fois pour cause de délai dépassé. Le serveur devrait préparer ces chiffres à l'avance, pas à chaque ouverture.
6. **Ouvrir un document prend parfois 1 à 3,5 secondes**, et jusqu'à 8 secondes. Les requêtes des Dokumente trient trop de données d'un coup.
7. **Ouvrir « Mein digitaler Zwilling » au téléphone prend environ 2,5 secondes.** Quelques calculs sont refaits à chaque frappe, et le Leitstand relit une douzaine de choses à chaque ouverture d'onglet. Ce sont des corrections simples (mémoriser les calculs, garder les lectures une minute).
8. **Quand l'aperçu d'impact est allumé dans le Wochenplan,** chaque case recalcule toute la semaine : 100 à 200 fois par modification. À calculer une seule fois.
9. **Certains écrans du jumeau demandent des données que le profil n'a pas le droit de voir.** Environ 160 refus en deux semaines, et des blocs vides. Il suffit de vérifier le droit avant de demander.
10. **Les notifications ne sont jamais purgées,** et le serveur les relit en entier des dizaines de milliers de fois. Il faut un index et un nettoyage des anciennes notifications lues.
