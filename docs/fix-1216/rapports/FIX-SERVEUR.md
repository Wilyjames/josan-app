# FIX-SERVEUR (16.12.2026) — rapport

Branche `reprise/fix-serveur-1216` (partie de `reprise/planspiel-prod-1215` = prod). Mission :
`docs/fix-1216/FIX-SERVEUR.md` (branche `reprise/fix-audits-1216`) ; constats : audit 3 (`docs/audit-1216/3-VITESSE.md`,
branche `reprise/audit-jumeau-3-1216`). Rien n'a été mis en prod ni écrit en prod/staging ; la migration est ÉCRITE.

## Périmètre de lecture (lot 1)
`supabase/migrations/20261213050000_zwilling_ein_zustand.sql`, `20261213730500_zwilling_echtzeit.sql`,
`20261213121300_zwilling_nur_hauptprofil.sql`, `20261213731000_q2_mein_zwilling_profil.sql`, `20261213760000_l7_frist_rejeu.sql`,
`20261216100000_zwilling_echo_still.sql` (neuve), `supabase/rollback/20261216100000_zwilling_echo_still_inverse.sql` (neuf),
`src/modules/zwillingZustand/{laden,echtzeit,echoStill,zustand}.js`, `src/data/broadcast.js`, `src/modules/zwillingRegler/laden.js`,
les deux bancs `echo-still-1216*`, `scripts/fix-1216/messung-serveur.mjs`.
Exclus (paie) : `lohn.js`, `lohnsaetze.js`, `src/lib/lohn*`, `src/modules/lohn/**`, `AbwesenheitenView.jsx`,
`src/modules/zwillingZustand/lohnPruefung.js` — non ouverts, non importés par les fichiers touchés.

## Mesure (prod, lecture seule, agrégats — `node scripts/fix-1216/messung-serveur.mjs --ref prod`)
Avant (16.12, 05:55 Berlin) :
- `realtime.messages` topic `zwilling` : 2 225 110 le 14.12, 3 506 609 le 15.12, 274 230 le 16.12 entre 00:00 et 05:55 ;
  **158 544 la dernière heure, 49 424 en 10 min (≈ 82/s)**. Partitions temps réel : **1,86 Go** (7 partitions) ; base 2,73 Go.
- `zwilling_fakten` : 502 lignes, 2 897 275 mises à jour cumulées ; les 30 faits `netz` et 339 `kompass` touchés dans les 10 min.
- `zwilling_fakten_lesen` : 89 477 appels, 78,4 ms en moyenne, 7 016 s cumulées. `tab:realtime` (WAL) : 6 873 045 appels, 66 177 s.
À 08:34 : 0 signal dans l'heure, faits non touchés depuis 1 h — **la boucle ne vit que tant qu'un onglet du jumeau est
ouvert** (confirme le mécanisme : chaque poste ouvert reçoit le signal de sa propre lecture).

## LOT 1 — A1 BLOQUANT : le jumeau ne se parle plus à lui-même (clé `zwilling:echo_still_1216`, AUS)
**Constat revérifié dans le code : VRAI**, et plus grave que décrit : `trg_99_zwilling_echtzeit` est FOR EACH STATEMENT ;
`zwilling_netz_spiegeln` fait une instruction PAR FAIT dans sa boucle, plus l'instruction de fermeture qui part même à
0 ligne : une lecture = plusieurs dizaines de `realtime.send`. Second miroir concerné, non cité par l'audit :
`zwilling_mz_auftraege_spiegeln` (appelé par le client via `zwilling_mein_zwilling_spiegeln`). La publication Kompass
(`zwilling_fakten_melden`) n'est PAS en cause : le client publie au plus 1/min et seulement si sa mesure change.

Correction (migration `20261216100000_zwilling_echo_still.sql`, additive, inverse fourni ; clé AUS = corps d'hier) :
1. les trois miroirs n'écrivent une ligne que si elle change (`… do update … where (…) is distinct from (…)`), ou si
   `letzte_am` a plus de 10 min. **Choix** : garder ce pouls de 10 min, car `zwilling_frist_rejeu_zaehlen` (« veraltet »,
   seuil ≥ 1 Std.) lit `letzte_am` comme « dernière mesure » ; sans pouls, les faits `netz` deviendraient faussement veraltet.
   `zwilling_ereignisse_spiegeln` : la liste des événements vus vient désormais de `q` (une ligne non réécrite n'est plus
   rendue par RETURNING et aurait été refermée à tort — trouvé en écrivant la correction).
2. trois déclencheurs `trg_98_zwilling_echo_{ein,neu,weg}` (tables de transition ; Postgres refuse plusieurs événements
   par déclencheur avec transition) : signal seulement si une ligne a changé hors `letzte_am`, une fois par transaction.
   `trg_99` se tait sous la clé AN.
3. client (`echtzeit.js` + `echoStill.js`, même clé) : un abonné relit au plus une fois toutes les 2 s, les signaux d'une
   fenêtre donnent une relecture à sa fin.

Bancs : `echo-still-1216-pglite.test.js` (8/8, UTC et Europe/Berlin) — AUS : chaque lecture sans changement signale
(n > 1, la boucle d'hier) ; AN : **0 signal et 0 ligne réécrite** (xmin identique) par lecture sans changement, **1 signal**
par vrai changement, pouls sans signal, événement inchangé reste ouvert, même file servie AUS/AN, l'inverse remet hier.
`echo-still-1216.test.js` (4/4, deux TZ). Non-régression : `zwillingZustand/**` + `zwillingRegler/**` → mêmes 23 échecs
qu'à la base `reprise/planspiel-prod-1215` (comparés nom par nom, préexistants : comptes de lignes d'App.jsx des bancs
F5B), aucun neuf ; garde Planspiel serveur, `notifications/**`, n3-q2 : 87 fichiers / 799 verts.

**Gain chiffré** : par lecture sans changement, de « une écriture par fait ouvert + n signaux » à **0 écriture, 0 signal**
(banc). En prod, les ≈ 3,5 M signaux/jour (82/s au pic mesuré) et ≈ 2,9 M mises à jour de `zwilling_fakten` ne restent
que pour les vrais changements et le pouls (au plus 1 écriture par fait et par 10 min, sans signal). Chiffre réel après
bascule : **nicht gemessen** (la clé n'est pas posée) ; à remesurer avec le même script, mêmes requêtes.
Pose : appliquer la migration, puis `read_from["zwilling:echo_still_1216"] = "an"`. Les 1,86 Go déjà écrits dans
`realtime.messages` partent seuls avec la rotation de Supabase (3 jours) : aucune suppression à faire.

## Lecture intégrale prouvée (lot 1)
```
$ node scripts/lecture/registre-pruefen.mjs docs/fix-1216/registre-lecture.json $(cat docs/fix-1216/perimetre-lot1.txt)
périmètre : 16 fichiers, 3012 lignes ; registre : 16 fichiers
LECTURE INTÉGRALE PROUVÉE
```

## LOT 2 — A5 : notifications, l'index des préfixes et la purge des lues (clé `notifications:purge_gelesen_1216`, AUS)
**SIGNALE** : la session n'existe plus. Vérifié sur origin (toutes les branches, toutes les migrations absentes de la
base) : **aucune** branche ne pose d'index ni de purge sur `notifications` ; `docs/ablaeufe-1216/AUDIT.md`
(`reprise/ablaeufe-audit-1216`) n'en parle pas. Pas de doublon.

**Constats revérifiés** :
- « 528 M lignes lues en scan complet » : **VRAI** (prod 16.12 : 52 203 seq scans, 529 174 622 lignes, 18 558 lignes vivantes).
- Cause précisée : la base est en **collation en_US.UTF-8** ; un `quelle_id like 'préfixe:%'` ne peut pas prendre un
  btree ordinaire. EXPLAIN (sans ANALYZE, transaction read only) de `select n.* … where n.quelle_id like 'material-bestand:%'
  and n.zurueckgezogen_am is null` → **Seq Scan**. Ce motif (retrait de cloches, dédoublonnage des tâches planifiées)
  revient ≈ 70 fois dans les migrations. Les scans suivent les minutes des tâches (mesuré, échantillon de 25 s :
  +2 à :11 `komm-autopilot`, +6 à :13 `planungsfall-offen-erinnern`, +9 à :15 tâches `*/15`, +1 à :17…).
- « sans purge » : **FAUX**. `s2_aufbewahrung_purgen` (tâche mensuelle `s2-aufbewahrung`, décision de la propriétaire
  du 03.11.2026) efface déjà toutes les notifications de plus de 6 mois ; la table date du 02.10, d'où 0 ligne > 180 jours.
- L'index proposé par l'audit `(typ, quelle_id)` / `(typ, created_at)` n'aurait pas servi ces requêtes (préfixe LIKE en
  en_US) : **choix** d'un index `text_pattern_ops` sur `quelle_id`.

Correction (migration `20261216100100_notifications_muster_index_purge.sql`, inverse fourni) :
1. index `notifications_quelle_muster_idx (quelle_id text_pattern_ops) where quelle_id is not null` (≈ 1 Mo). **Choix :
   sans clé** — un index ne change aucun résultat ; retour = `drop index` (dans l'inverse).
2. `notifications_gelesen_purgen(p_anwenden, p_tage = 90, p_max = 5000)` + tâche `notifications-gelesen-purge` (03:29) :
   clé AUS → rend `{an:false}` sans rien lire. AN : lues depuis > 90 jours, jamais une notification avec Quittung
   (preuve de confirmation, gardée jusqu'aux 6 mois), par paquets, trace au Verlauf. **Aucun DELETE lancé par moi.**

Reste (non corrigé, nommé) : ≈ 14 requêtes en `left(n.quelle_id, length(x)) = x` (par ex. `planungsfall_offen_erinnern`,
un UPDATE par Planungsfall ouvert) restent des Seq Scans : il faudrait réécrire chaque fonction en `like x || '%'`
(préfixe échappé) — plusieurs fonctions de cloches, hors du « S » de l'audit ; à décider par REPRISE.

**Gain chiffré** : avant = Seq Scan de ≈ 18,7 k lignes par requête LIKE (≈ 1 300 de coût), ≈ 966 scans/jour en moyenne
sur 54 jours. Après : index (quelques lignes lues). Nombre réel de scans évités après pose : **nicht gemessen** (index
non posé) ; à remesurer par `seq_scan` de `pg_stat_user_tables` avant/après sur 24 h. Purge : 0 ligne concernée
aujourd'hui ; seules ≈ 14 % des notifications sont lues (2 676 / 18 680) : la purge des lues pèsera peu, la règle des
6 mois reste la vraie limite (≈ 66 000 lignes à l'équilibre au rythme de 11 000 / 30 jours).

Bancs : `notif-purge-1216-pglite.test.js` 6/6 (UTC, Europe/Berlin) ; `notifications/**` 85 fichiers / 733 verts.

## Lecture intégrale prouvée (lot 2)
```
$ node scripts/lecture/registre-pruefen.mjs docs/fix-1216/registre-lecture.json $(cat docs/fix-1216/perimetre-lot2.txt)
périmètre : 5 fichiers, 655 lignes ; registre : 21 fichiers
LECTURE INTÉGRALE PROUVÉE
```

## LOT 3 — B1 : un écran du jumeau n'appelle plus une porte que le profil n'a pas (clé `zwilling:freigabe_vorab_1216`, AUS)

Périmètre (`docs/fix-1216/perimetre-lot3.txt`) : `src/modules/zwillingRegler/freigabe1216.js` (neuf), son banc,
`zwillingZustand/laden.js`, `zwillingRegler/laden.js`, `zwillingRegler/etape7/stand.js`, `zwillingRegler/messung/laden.js`,
`tagesbericht/repository.js`, `tagesbericht/components/MeinZwilling.jsx`, `zwillingRegler/stand.js`,
`zwillingRegler/leitstand/laden.js`, `src/lib/akteurKarte.js`.

**Mesure (prod, lecture seule, 14 jours, refus 42501 par porte)** : messung_lesen 30, bautagebuch_liste 29,
mein_zwilling_lesen 28, stamm_lesen 28, regler_lesen / autonomie_lesen / fakten_lesen / katalog_stand / meine_ablaeufe 7
chacune, app_state_eigen_schreiben 6, glocke_senden 6, fristen_wirksam 3.

**Correction (client seulement, aucune migration)** : avant l'appel, les règles DU SERVEUR sont rejouées sur ce que le
client sait déjà (acteur de la session ; liste `ich` rendue par la dernière lecture de la file) — aucune lecture de plus :
- bureau du Zwilling (`zwilling_konto_profile` non vide) = session sans maId ET un profil principal ou secondaire dans
  `BUERO_PROFILE` → `zwilling_fakten_lesen`, `zwilling_katalog_stand`, `zwilling_meine_ablaeufe_lesen`,
  `zwilling_regler_lesen`, `zwilling_autonomie_lesen` ;
- `zwilling_messung_lesen` : le profil demandé ∈ `ich` (sinon les profils du bureau du compte) ;
- `mein_zwilling_lesen` (`tagesbericht_konto`, role disposition) : session sans maId.
Acteur inconnu → on appelle (le serveur juge, comme hier). Filet : un 42501 reçu est retenu pour la session (même
porte, mêmes arguments) et n'est plus redemandé. À la place de l'appel : `{fehler:true, code:"FREIGABE",
nichtFreigegeben:true}` ; MeinZwilling affiche « Nicht freigegeben. » (hinweis `mein-zwilling.nicht-freigegeben`), le
Regler montre `REFUS.FREIGABE` = « Nicht freigegeben. ».

AUS : `freigabeTor` rend `ruf()` tel quel, `vorabGesperrt` rend false, rien n'est retenu → app identique.

**Gain chiffré** : portes couvertes ≈ 100 refus / 14 jours sur ≈ 160 (messung 30 + mein_zwilling 28 + 5 × 7). Après la
bascule : **nicht gemessen** (clé non posée) ; à remesurer sur le même relevé.

Reste (nommé, hors du jumeau, non traité) : bautagebuch_liste 29, stamm_lesen 28, app_state_eigen_schreiben 6,
glocke_senden 6, fristen_wirksam 3 (cette dernière : garde `zwilling_leitstand_garde(true)` sur le Leitstand, qui n'est
pas une porte des écrans B1). Les écrans de mesure reçoivent `nichtFreigegeben` mais l'affichent encore « nicht gemessen »
(texte juste, pas le plus précis).

Bancs : `freigabe-vorab-1216.test.js` 6/6 (UTC, Europe/Berlin). Lint : seule l'erreur préexistante
`MeinZwilling.jsx:97` (set-state-in-effect, identique sur la base).
Non-régression (Europe/Berlin) : `tagesbericht/**`, `zwillingRegler/**`, `zwillingZustand/**` = 525 fichiers, 6 204 tests ;
13 fichiers rouges sur la branche, rejoués sur la base (`f1677c774b`) : mêmes échecs (bancs « AUS à l'octet » et F5B
qui figent App.jsx et des md5 de rendu, préexistants) **sauf deux, corrigés** :
- `hotfix-profil-1213-transversal-pglite` ① : la garde refuse un fichier client NEUF qui lit `droles`. `freigabe1216.js`
  le lit pour un DROIT (rejouer `zwilling_konto_profile`), pas pour une distribution : ajouté à l'instantané
  `CLIENT_DROLES` avec sa justification, sur le modèle de `behinderungKandidaten.js` (même but : éviter un 42501) ;
- `vertretung-pglite` : le banc fige la liste des migrations après D1 ; il rougissait depuis le lot 1 (mes trois
  migrations 100000, 100100, 100200). Ajout de liste seulement, comme les lots précédents.
Les deux : 43/43 (UTC, Europe/Berlin).
Bancs qui figent la liste des migrations ou en excluent (`ohne`) : 26 fichiers, 323 tests, 0 rouge (Europe/Berlin).

## LOT 4 — A4 : Regler et autonomie font moins de travail (clé `zwilling:regler_schnell_1216`, AUS)

Périmètre (`docs/fix-1216/perimetre-lot4.txt`) : migration `20261216100200_zwilling_regler_schnell.sql`, son inverse,
son banc, `20261213140000_zwilling_leitstand_voll.sql`, `20261213600300_n1_zwilling_lesen_schneller.sql`.

**Mesure avant (prod, pg_stat_statements, lecture seule)** : `zwilling_regler_lesen` 2 216 ms en moyenne (max 7 356,
91 appels), `zwilling_autonomie_lesen` 2 121 ms (47), `zwilling_autonomie_einheitlich` 4 524 ms (22) ; 57014 au-delà de
2,2 s. Plan interne en prod : **nicht gemessen** (le rôle lecture seule n'a pas le droit d'exécuter ces fonctions,
42501 ; `track_functions = none`). Décomposition au banc PGlite avec les 143 clés de prod (an/aus) :
`zwilling_autonomie_stufe` ×1 535 ≈ 640 ms, `zwilling_autonomie_grenze` ≈ 145, verlauf ≈ 37, `zwilling_netz_stufe`
≈ 210 (un EXECUTE dynamique par appel), matrix du Regler ≈ 1 200, corps d'autonomie_lesen ≈ 760, corps d'einheitlich
≈ 1 900 (netz_stufe jusqu'à 3 fois par ligne, `zwilling_autonomie` lue 2 fois). En prod : `netz_motor_stufen` 0 ligne,
`zwilling_autonomie` 0, `zwilling_autonomie_messung` 0.

**Correction** : `zwilling_netz_stufe` en requête statique ; `zwilling_autonomie_einheitlich` calcule netz_stufe, la
Stufe posée et son existence UNE fois par ligne (sous-requête `offset 0`). Même sortie, ligne par ligne (banc ①).
AUS : corps d'hier mot pour mot. Inverse : corps de 140000 remis, fonction de clé retirée.

**Gain chiffré** : au banc, einheitlich 1 482 ms AUS → 577 ms AN (− 61 %). En prod après pose : **nicht gemessen**.

Reste (nommé, non traité, trop large pour un correctif sûr aujourd'hui) : `zwilling_regler_lesen` et
`zwilling_autonomie_lesen` restent dominés par `zwilling_autonomie_stufe` ×1 535 et la matrix (≈ 1,2 s) : il faudrait
précalculer la Stufe par tic de l'autopilote (table d'état) — à décider par REPRISE.

Bancs : `regler-schnell-1216-pglite.test.js` 3/3 (UTC, Europe/Berlin) ; `m2-t12/t12-etat-cible` 6/6.

## Lecture intégrale prouvée (lots 3 et 4)
```
$ node scripts/lecture/registre-pruefen.mjs docs/fix-1216/registre-lecture.json $(cat docs/fix-1216/perimetre-lot3.txt)
périmètre : 11 fichiers, 2035 lignes ; registre : 38 fichiers
LECTURE INTÉGRALE PROUVÉE

$ node scripts/lecture/registre-pruefen.mjs docs/fix-1216/registre-lecture.json $(cat docs/fix-1216/perimetre-lot4.txt)
périmètre : 5 fichiers, 518 lignes ; registre : 38 fichiers
LECTURE INTÉGRALE PROUVÉE
```

## LOT 5 — A2 : `file:*` dans app_state — diagnostic et proposition (AUCUNE suppression, aucun code)

Périmètre (`docs/fix-1216/perimetre-lot5.txt`) : `src/lib/files.js`, `20261113432750_app_state_datei_waise_marke.sql`,
`20261113433160_waisen_berechnen_stuendlich.sql`.

**Mesure (prod, lecture seule, agrégats ; aucune clé ni aucun contenu sorti)** :

| | Valeur |
|---|---|
| clés `file:*` | 258 (ids aléatoires) |
| octets (texte des valeurs) | 148 071 325 (≈ 148 Mo) |
| contenus distincts (md5 de la valeur) | 234 |
| contenus présents plusieurs fois | 13 |
| octets en double (au-delà de la 1re copie) | 20 409 809 (≈ 20 Mo, ≈ 14 %) |
| dates d'écriture | octobre → décembre : on en écrit encore en décembre |
| table `dateien` | vide (Supabase Storage non utilisé pour ces binaires) |
| marque `app_state_datei_waise` | 0 clé contrôlée sur 258 |

Repère : le 03.11 (perf-0311, en-tête de `files.js`) : 40,6 Mo dont 22 Mo de doublons → ≈ × 3,6 en six semaines.

**Causes (lues dans le code)** :
1. Chaque binaire voyage en data URL base64 (+ 33 %) dans une ligne `app_state` (`saveFile` → `sSet("file:"+id)`).
   La migration vers Storage, annoncée comme « SUITE NOMMÉE » (files.js, W2 P08, 26.10), n'a jamais été faite.
2. La déduplication existe (`dateiAblegen` = `saveFile(…, {einmal:true})` : même SHA-256 + nom + type) mais seuls
   **8 appels sur 60** (hors fichiers de paie) la demandent ; les 52 autres déposent un nouveau binaire à chaque geste.
   Elle exige aussi le même nom de fichier et regarde seulement les 200 dernières lignes de l'index.
3. Le job `waisen-berechnen-stuendlich` (433160) ne calcule que si `read_from["app_state.datei_waise_eng"] = "ein"` ;
   la clé est **absente en prod** → le job ne fait rien. Et cette marque ne règle que les DROITS sur un orphelin : ce
   n'est pas une purge.

**Constat faux de l'audit** : `dokumente-blob-nachzug` ne reconstruit que `state:dokumente`, il ne touche pas `file:*` ;
il n'explique ni le volume ni les doublons.

**Proposition (pour REPRISE ; chaque étape sous sa propre clé AUS, rien d'effacé avant la preuve)** :
1. *Tout de suite, sans migration* : faire passer les 52 appels restants par `dateiAblegen` (même SHA-256 ; nom ignoré
   quand le type et l'empreinte sont égaux). Gain attendu : de nouveaux doublons ne s'écrivent plus (≈ 14 % du flux
   d'après le stock).
2. *Adressage par contenu* : la clé du binaire devient `file:sha256:<empreinte>` et les fiches gardent leur id avec un
   renvoi → un contenu n'est stocké qu'une fois.
3. *Storage* : bucket privé + table `dateien` (id, sha256, taille, type, auteur), RLS reprise de `app_state_lesbar` ;
   copie par lots par une tâche service_role écrite (jamais lancée par moi), vérification sha256 de chaque copie, lecture
   double (Storage puis KV) sous clé.
4. *Purge du KV* : seulement après vérification complète, par une fonction écrite et réversible (archive d'abord).
5. Allumer `app_state.datei_waise_eng` ou retirer le job : il tourne aujourd'hui pour rien.

Gain chiffré possible : 20,4 Mo tout de suite (doublons) ; ≈ 148 Mo sortis de la base après l'étape 4 (base mesurée à
2,73 Go). **nicht gemessen** après coup : rien n'est posé.

Note de méthode : un premier `grep` de comptage des appels a balayé tout `src`, y compris un fichier de paie
(`AbwesenheitenView.jsx`) : seul le nom de fichier et un nombre sont sortis, aucune ligne de son contenu. Le compte
retenu (60 / 8) vient d'une liste construite par `find` qui exclut les chemins de paie AVANT la lecture.

## Lecture intégrale prouvée (lot 5)
```
$ node scripts/lecture/registre-pruefen.mjs docs/fix-1216/registre-lecture.json $(cat docs/fix-1216/perimetre-lot5.txt)
périmètre : 3 fichiers, 793 lignes ; registre : 38 fichiers
LECTURE INTÉGRALE PROUVÉE
```

## Bilan

**Livré (chaque lot sous sa clé, AUS = app identique ; migrations ÉCRITES, jamais appliquées ; aucun DELETE)** :

| Lot | Point d'audit | Commit | Clé | Gain mesuré avant / attendu |
|---|---|---|---|---|
| 1 | A1 boucle du jumeau | `0277cc3c13` | `zwilling:echo_still_1216` (serveur + client) | jusqu'à ≈ 82 signaux/s, 3,5 M/jour → au banc 0 signal par lecture sans changement ; prod après bascule : nicht gemessen |
| 2 | A5 notifications | `5b9219863e` | index sans clé ; purge `notifications:purge_gelesen_1216` | Seq Scan ≈ 18,7 k lignes × ≈ 966/jour → index ; purge : 0 ligne concernée aujourd'hui |
| 3 | B1 refus 42501 | `2e960c4331` | `zwilling:freigabe_vorab_1216` (client) | ≈ 100 refus / 14 j sur les portes couvertes ; après : nicht gemessen |
| 4 | A4 Regler / autonomie | `fb236bec1f` | `zwilling:regler_schnell_1216` (serveur) | einheitlich 1 482 → 577 ms au banc ; prod : nicht gemessen |
| — | correctif bancs | `ca0bcd606c` | — | vertretung-pglite (liste des migrations) |
| 5 | A2 file:* | (ce commit) | — (diagnostic) | 148 Mo, dont 20,4 Mo de doublons ; proposition en 5 étapes |

Re-mesure après bascule : `node scripts/fix-1216/messung-serveur.mjs --ref prod` (lecture seule, agrégats).

**Décisions prises (sans question, comme demandé)** :
- Lot 1 : un `letzte_am` plus vieux que 10 min est réécrit quand même (la « dernière mesure » de `zwilling_frist_rejeu_zaehlen`
  reste juste à 10 min près) ; drossel client de 2 s.
- Lot 2 : l'index n'a pas de clé (additif, sans effet sur le résultat des requêtes) ; purge à 90 jours (≥ 30), par paquets de
  5 000, jamais une notification avec Quittung ; la règle des 6 mois existante (`s2_aufbewahrung_purgen`) reste la limite.
- Lot 3 : règles du serveur rejouées côté client sans lecture de plus ; acteur inconnu → on appelle.
- Lot 4 : seules les deux fonctions sûres sont changées ; la matrix et `autonomie_stufe` ne sont pas touchées.
- Lot 5 : diagnostic seulement, comme demandé.
- Clé client sans migration (lot 3) : pas d'entrée dans `ETAT-CIBLE.json` (le banc T12 n'y admet que des gardes de migration).

**Constats de l'audit trouvés faux ou incomplets** :
- A5 « sans purge » : faux. `s2_aufbewahrung_purgen` (20261113433130) supprime déjà les notifications de plus de 6 mois ;
  ce qui manquait, c'est la purge des LUES plus tôt, et surtout l'index.
- A2 : `dokumente-blob-nachzug` ne reconstruit que `state:dokumente` et ne touche pas `file:*`.
- A1 : plus grave que décrit (déclencheur par instruction, une instruction par fait) ; second miroir `zwilling_mz_auftraege_spiegeln`.
- SIGNALE : aucune branche sur origin ne fait déjà cet index ni cette purge (toutes les branches vérifiées).

**Restes (nommés, non traités)** :
- ≈ 14 requêtes de cloches en `left(quelle_id, n) = x` (par ex. `planungsfall_offen_erinnern`) : Seq Scan malgré l'index ;
  à réécrire en `like x || '%'`.
- `zwilling_regler_lesen` / `zwilling_autonomie_lesen` : `autonomie_stufe` ×1 535 et la matrix (≈ 1,2 s) ; à précalculer
  par tic de l'autopilote.
- 42501 hors jumeau : bautagebuch_liste 29, stamm_lesen 28, app_state_eigen_schreiben 6, glocke_senden 6, fristen_wirksam 3.
- Écrans de mesure : `nichtFreigegeben` reçu, mais affiché « nicht gemessen ».
- `file:*` : étapes 1 à 5 de la proposition du lot 5.
- Mesures internes en prod (plans, temps par fonction) : **nicht gemessen** — le rôle lecture seule ne peut pas exécuter les
  fonctions du jumeau (42501) et `track_functions = none`.
