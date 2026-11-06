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
