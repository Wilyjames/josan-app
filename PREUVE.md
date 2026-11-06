# Relecture adverse : coord/okt-umschluesseln à 7b68862f5 (R2 blob-aus-zeile, R3, R4 --aufgeben)

Base : dc7a03309. Commits relus : a3c2bd34f (R3), 99d4896f6 (R2), 7b68862f5 (R4).
Worktree jetable, node_modules en lien symbolique. Aucun outil lancé contre une base réelle. Le verrou n'a pas été levé :
`scripts/reparatur/_rahmen.mjs:23  REPARATUR_FREIGEGEBEN = false`.

## Bancs (`TZ=Europe/Berlin npx vitest run <fichier>`)

| banc | 7b68862f5 | code dc7a03309 (bancs 7b) |
|---|---|---|
| src/__tests__/reparatur-r2-name-pglite.test.js | 10/10 verts | 9 rouges / 10 |
| src/__tests__/reparatur-r3-pglite.test.js | 16/16 verts | 3 rouges / 16 |
| src/__tests__/reparatur-r4-aufgeben-pglite.test.js | 11/11 verts | 11 rouges / 11 |
| total | 37 passed (3 files), rc=0 | 23 failed / 14 passed, rc=1 |

Méthode pour les rouges : `git checkout dc7a03309 -- scripts/reparatur src/lib/reparatur`, bancs de 7b inchangés, puis
retour à `git checkout 7b68862f5 -- scripts/reparatur src/lib/reparatur`. Ensuite `git diff --quiet 7b68862f5` est vrai.

## Mutants (un fichier, une ligne, restauré après chaque essai)

| id | outil | mutation | résultat |
|---|---|---|---|
| M2a | R2 | r2Stammdaten.js : `blobLeer = (k) => true` (tout champ est « vide au blob ») | tué (1 rouge, mais seulement par le libellé « NON touchés : tel ») |
| M2b | R2 | r2Stammdaten.js : `felder` = champs permis remplis à la ligne, que le blob soit vide ou non (on écrase un champ rempli) | **SURVIT** (10/10 verts) |
| M2c | R2 | r2-stammdaten.mjs:235 : on retire `fichenDiff(liste[i], f.vorher)` du CAS par fiche | tué (« la fiche a bougé au blob ») |
| M3 | R3 | r3-dokumente.mjs:132 : `nachzug = wahr` (on tolère le retard même sans `veraltet`) | tué (1 rouge) |
| M4a | R4 | r4Audit.js : `if (offenJ.length)` (une cascade ouverte en TABLE seulement est acceptée) | **SURVIT** (11/11 verts) |
| M4b | R4 | r4-loeschaudit.mjs:158 : on retire `and not offen` de l'UPDATE kaskaden | **SURVIT** (11/11 verts) |
| M4c | R4 | r4-loeschaudit.mjs:158 : on retire le CAS `updated_at = …` | tué (1 rouge) |

Le code vrai est correct là où M2b, M4a et M4b survivent. Une sonde sur les fonctions pures donne :
- blob `email` rempli et ligne `email` remplie mais différente : seul `name` est repris, `blobVoll=[email]`, et l'email du blob est gardé ;
- ligne `email` vide : il n'est pas copié ;
- cascade ouverte en table seulement : refusée.

Ce qui manque, ce sont des bancs qui gardent ces cas.

## Sonde : R2 avec `schreib_zeile.stammdaten = ein`

L'écriture directe de app_state par appStateCas déclenche le rattrapage trg_97 :
- kv_zeilen suit, avec les mêmes name et email que le blob ;
- les lignes `mitarbeiter` ne changent pas (6/6 « = »), et le tel de n3 reste celui de la ligne ;
- rc=0.

## Constats

### Bloquant
Aucun.

### Majeur
1. **R4, r4-loeschaudit.mjs:163-174 : la trace au Verlauf contourne la porte.**
   - La trace est écrite en réécrivant tout le texte de `state:eventlog` (appStateCas). Elle ne passe pas par `verlauf_anhaengen`, donc pas par `event_log`.
   - `eventlogAnhaengen(...).neu` jette l'`ueberlauf` sans l'archiver.
   - Un échec n'est qu'une « ATTENTION », et l'outil rend quand même rc=0.
   - Scénario 1 : avec `read_from.verlauf = tables` (le Verlauf lu en table), la trace est invisible dans l'app.
   - Scénario 2 : avec la fenêtre vive pleine (500, l'état mesuré en prod), l'entrée la plus ancienne sort de `state:eventlog` sans aller à l'archive. En mode `kv`, elle est perdue. Ce n'est pas l'archivage par paquets de l'app (verlauf.js:611 et suivantes).
   - Correctif : passer par `verlauf_anhaengen`, ou au moins refuser quand `ueberlauf.length > 0`, et rendre rc≠0 quand la trace manque.
   - À faire avant le lancement : lire `read_from.verlauf` en prod.

### Mineur
2. **R4, r4-loeschaudit.mjs:125 puis :144.** La colonne `offen` des lignes kaskaden est relue (kVorher) sans être testée, et le journal n'est pas relu avant d'écrire l'audit (①).
   - Scénario : une nouvelle ligne ouverte apparaît pour la même `kaskade_id` (index `kaskaden_offen_unik`) entre le plan et ①.
   - Résultat : l'audit est marqué « abandonné » alors que la cascade est ouverte. Le CAS de ② ne couvre que les lignes déjà connues.
   - La fenêtre ne dure que quelques secondes. Correctif : re-tester `offen` par `kaskade_id` (table et journal) juste avant ①.
3. **R4, r4-loeschaudit.mjs:159 : arrêt entre ① et ②.** L'outil dit « L'audit EST marqué », mais ne dit pas comment revenir en arrière. La photo contient `vorher`, mais il n'y a pas de commande de retour.
4. **R4, r4Audit.js:89 : la sélection des lignes se fait par `kaskade_id` seulement.**
   - Un audit ouvert NON nommé qui partage la cascade voit ses lignes kaskaden marquées « aufgegeben ». La sonde le confirme : a nommé, b non nommé, et la ligne z est marquée.
   - Le marqueur n'est lu par aucune partie de l'app, donc cela n'abîme rien, mais le rapport devient incohérent.
   - Un audit sans `kaskade` est accepté sans aucun contrôle de cascade (sonde : faelle=1, fehler=0).
5. **R4, r4-loeschaudit.mjs:191 : `--pruefen`.** Une ligne kv_zeilen absente n'est pas un écart (`kv.length && …`), et le miroir `rest_kv_eintraege` n'est pas relu.
6. **R2, r2-stammdaten.mjs:224 et :212.** `--akteur` est vérifié mais il n'est tracé nulle part : ni dans la photo, ni au Verlauf. L'écriture se fait au rôle de l'outil.
7. **R2, r2-stammdaten.mjs:243 : relecture qui échoue après un CAS posé.**
   - Une écriture concurrente entre le CAS et la relecture donne « ÉCHEC : ne se relit pas », avec cette fiche absente de « Complétées ».
   - Or la fiche EST écrite. Il suffit de relancer le plan pour s'en apercevoir.
8. **R2, r2-stammdaten.mjs:234 : ids en double dans le blob.** `findIndex` prend la première fiche alors que le plan (Map) a pris la dernière. Le résultat est un arrêt ou une fiche en double laissée sans nom, mais aucune perte.
9. **R3, r3-dokumente.mjs:130.** Une ligne miroir `ausgangsdokumente` absente n'est pas un écart. Le drapeau `veraltet` est global à la clé (:123), pas propre à chaque fiche.
10. **Bancs.** M2b, M4a et M4b survivent. Il manque trois cas :
    - blob et ligne remplis et différents sur `email` ;
    - cascade ouverte en table seulement ;
    - ligne kaskaden qui s'ouvre entre la photo et ②.

### Vérifié sans écart
- **Garde-fous d'écriture :**
  - aucune écriture sans `--anwenden` ;
  - le verrou est testé avant toute lecture et dans `sichtBeweisen` ;
  - `--erwartet` est obligatoire et exact (R2 compare le noyau de décision « empreintes » et « valeurs ») ;
  - `--lesen-aus` et `--anwenden` sont refusés ensemble ;
  - la photo est écrite puis relue avant la première écriture (R2, R4) ;
  - la porte `abfrage` ne laisse passer que select ou with : kv_zeilen_setzen, l'UPDATE kaskaden et appStateCas passent par `schreiben`/`roh`.
- **R2 :**
  - CAS par fiche : le blob est relu, seule la fiche i est remplacée, l'écriture se fait sur la version lue, puis le résultat est relu (v+1) ;
  - l'appariement se fait par id/source_key ;
  - un champ rempli au blob n'est jamais écrasé, et un email vide à la ligne n'est pas copié ;
  - aucun nom ni email n'est imprimé (le banc le vérifie) ;
  - les lignes sans fiche sont comptées et jamais touchées.
- **R3 :**
  - la commande de relecture porte `--akteur`, et `--testkonto-erlaubt` s'il a servi ;
  - la tolérance exige à la fois `veraltet = true` et la v2 dans kv_zeilen et dans le miroir ;
  - le diff ne touche aucun chemin d'écriture.
- **R4 :**
  - aucun DELETE ;
  - aucun chantier touché : le banc compte TOUTES les tables, et aucune ligne ne manque ;
  - l'audit passe par kv_zeilen_setzen (CAS par entrée et `*blob`), puis le texte ET les lignes sont relus ;
  - l'UPDATE kaskaden a un `where id = … and updated_at = … and not offen` ;
  - une cascade ouverte (en table ou au journal) est refusée ;
  - la marque n'est jamais posée deux fois (`schon`, filtre `aufgegeben`, partage Bruchsal ×2 dédoublonné).

## Verdicts
- R2 : ACCEPTÉ
- R3 : ACCEPTÉ
- R4 : ACCEPTÉ pour les marques. Le constat majeur n°1 (la trace au Verlauf) est à corriger, ou à lever en lisant `read_from.verlauf` en prod, avant de compter sur cette trace.

---

# Ajout : R5 (`scripts/reparatur/r5-dispo-namen.mjs`) à 1e8498329

`origin/coord/okt-umschluesseln` est à 1e84983292444069a012f01077875230e98a1f0d, un commit au-dessus de 7b68862f5.
`git show 1e8498329 | git patch-id --stable` donne `3408d77c5286…`, ce qui correspond à l'annonce.
Fichiers ajoutés :
- `scripts/reparatur/r5-dispo-namen.mjs`
- `src/lib/reparatur/r5DispoNamen.js`
- `src/__tests__/reparatur-r5-dispo-namen-pglite.test.js`

R2, R3 et R4 sont inchangés.

## Bancs
| | résultat |
|---|---|
| 1e8498329 : r2 + r3 + r4 + r5 | 47/47 verts (4 files), rc=0. R5 : 10/10 |
| R5 sans son code (état 7b68862f5) | rouge, rc=1 (`Cannot find module '../../scripts/reparatur/r5-dispo-namen.mjs'`) |

## Mutants R5 (tous tués)
| id | mutation | résultat |
|---|---|---|
| M5a | r5DispoNamen.js : `if (t(vorher.name))` devient `if (false)` (on écrase un nom saisi) | tué, 5 rouges |
| M5b | on retire le refus du profil inactif | tué, 2 rouges |
| M5c | `nachher` touche en plus `tel: ""` | tué, 2 rouges |
| M5d | l'entrée créée reçoit en plus `drole` | tué, 2 rouges |
| M5e | r5-dispo-namen.mjs : on retire `alt` (CAS par entrée) | tué, 4 rouges : la porte répond `konflikt` |
| M5f | on retire l'arrêt « version bougée depuis le plan » | tué, 1 rouge |

## Grille R5
- **Écriture du blob entier : non.** L'écriture passe par `kv_zeilen_setzen` (r5-dispo-namen.mjs:84-88), avec une vérification `*blob` sur la version lue, puis une entrée par fiche.
- **CAS :**
  - entrée existante : `alt` = l'entrée lue ; la porte compare le contenu exact (`20261101565000_zeile_a_kern_v2i_waechter.sql`, l.151-153 de la fonction) ;
  - entrée créée : sans `alt`, la porte refuse si l'entrée existe déjà ;
  - plus l'arrêt sur la version (:83).
- **Nom écrasé : non.** `t(vorher.name)` non vide donne « déjà rempli », et l'entrée est sautée (r5DispoNamen.js:60).
- **Autres champs : non.** `nachher = { ...vorher, name }` ; `tel`, `geburtstag`, `id` et `drole` sont gardés (banc et M5c).
- **Compte inactif ou non Dispo : refusé.** Vérifié par r5DispoNamen.js:52-55 :
  - profil existant ;
  - `aktiv === true` ;
  - `role === "disposition"` ;
  - e-mail = profil = clé du blob.
- **Sortie :** seul l'id court (`kurz`) est imprimé, et le banc vérifie l'absence des noms et des e-mails. Exception mineure : voir le constat n°3.
- **Entrée créée :** `{ email, name }` seulement, sans champ en trop. Voir aussi le constat n°2.
- **Acteur :** vérifié (actif, pas un compte de test), noté dans la photo (`von`) et au Verlauf. Les droits sont ceux de la porte.
- **Photo :** écrite et relue avant d'écrire (:78). **Verrou :** testé avant toute lecture. **`--erwartet` :** exact. **Essai à blanc :** par défaut.

## Constats R5
**Majeur**
1. **r5-dispo-namen.mjs:105-116 : la trace au Verlauf, même défaut que le majeur n°1 de R4.**
   - L'outil réécrit tout le texte `state:eventlog` (appStateCas) au lieu de passer par `verlauf_anhaengen`.
   - L'`ueberlauf` d'`eventlogAnhaengen` est jeté sans être archivé.
   - Si la trace échoue, l'outil rend quand même rc=0.
   - Les noms eux-mêmes ne sont pas en cause.

**Mineur**
2. **r5DispoNamen.js:59 : cas « neu ».**
   - L'entrée est créée avec `{email, name}`, sans `drole` ni `id`. Le serveur, lui, crée `{email, drole, id}` (`dispo_verzeichnis_folgen`, 20261103140100).
   - `dispoProfile()` (src/modules/lohn/bueroPersonal.js:88) écarte une entrée sans `drole` : le nom posé reste invisible dans Büro-Personal.
   - Le déclencheur ne complète l'entrée que si `drole` ou `email` change.
   - Une clé du blob en majuscules mêlées (clé ancienne) serait aussi vue comme « neu », d'où un doublon en minuscules.
   - **À vérifier au lancement : l'essai à blanc doit montrer 0 « + créé ».** Sinon, il faut une décision du coordinateur.
3. **r5-dispo-namen.mjs:54 : fuite possible d'un nom sur un fichier de noms mal formé.**
   - `e.message.replace(/\{.*$/s, "")` ne retire pas l'extrait que Node 22 met dans le message.
   - Essai : `"name":Anna Muster` sans guillemets donne `Unexpected token 'A', ..."e","name":Anna Muste"... is not valid JSON`, soit un nom partiel imprimé.
   - Cela n'arrive que sur un refus, avec le fichier de l'opérateur.
4. **Pas de nouvelle lecture des profils avant d'écrire.** Si un compte est désactivé entre le plan et l'écriture, il reçoit quand même son nom (quelques secondes).
5. **:95 : faux échec possible.** La relecture exige version+1. Une écriture de l'app juste après donne « ÉCHEC », alors que l'écriture est bien posée.

## Verdict R5 : ACCEPTÉ
Deux conditions :
- l'essai à blanc montre 0 « + créé » ;
- le Verlauf est vérifié comme pour R4.
