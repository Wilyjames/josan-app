# I154l (C) — inventaire statique des 43 outils de docs/ et tests/ (+ vite.config.js)

Liste : PAIE-SCRIPTS.md d'I154j, §F. Chaque outil a été lu comme du **texte**. Le relevé mécanique (lignes de parcours, lecture,
écriture, réseau, sous-processus, filtre) est dans `RELEVE.md`, engendré par `scripts/c2-gate-sweep/inventar-outils.mjs` (`--check`).
Les verdicts ci-dessous sont lus à la main dans ces lignes. Les numéros de ligne renvoient au fichier de l'outil.
Pour les périmètres `git ls-files`, la présence de paie a été vérifiée **sur les chemins seulement** (`istPaie`).

**Incident (déclaré)** : pour lire leurs listes de périmètre, j'ai **importé** trois modules d'outils : `d3/extraire.mjs`, `d5-muster.mjs`
et `tests/ablaeufe-1216/d2-appels.mjs` (`fichiers()`). Au chargement, extraire.mjs fait un `git ls-files` et lit les fichiers de 7 modules, après son filtre `/lohn/i`.
Son écriture est gardée par `argv[1]` et ne s'est pas déclenchée. Sous espion : **0 accès de paie**. `git status` est propre, sans réseau, et aucun fichier n'a été écrit.
Tout le reste de l'inventaire est en lecture de texte.

Légende pour la paie : **OUI** = lit un fichier de paie (texte), sans filtre avant la lecture. **SI CITÉ** = lit un fichier nommé par ses données, sans filtre.
**NON** = ne parcourt pas de zone de paie, ou filtre avant la lecture.

| # | outil | paie lue ? | écrit | réseau / externe |
|---|---|---|---|---|
| 1 | BUG-HUNTER…/TRAIN-3/pose/pose-migrations.mjs | NON (supabase/migrations/*.sql) | **BASE DISTANTE** : applique des migrations et insère dans schema_migrations (l.58-70) | **OUI** : api.supabase.com, avec jeton (l.37). **À ne jamais lancer** |
| 2 | BUG-HUNTER…/scripts/consolider-ist.mjs | NON (RUN/ist/**/*.json) | 3 fichiers sous RUN/ (l.466, 484, 567) | NON (STAGING_URL n'est qu'un libellé, l.415) |
| 3 | BUG-HUNTER…/scripts/s3/table-lecture.mjs | NON (migrations .sql) | 1 JSON masqué (l.522-523) | **OUI** : Playwright et fetch REST sur le **staging** (comptes S3, l.453-484). **À ne jamais lancer** |
| 4 | BUG-HUNTER…/scripts/sim5/garde-reseau.mjs | **OUI** : appAdressesJeu parcourt `src` entier et lit chaque fichier (l.157-173), sans filtre ; lit aussi `.env` (hôtes seulement, l.54) | non | non (liste d'hôtes) |
| 5 | BUG-HUNTER…/scripts/sim5/s5-dico.mjs | **OUI** : fichiersSrc(SRC) (l.109-120), lecture l.124, sans filtre ; importe src/i18n.js | non | non |
| 6 | BUG-HUNTER…/scripts/t15/t15-masquer.mjs | NON (RUN/evidence) | **réécrit des preuves en place** (l.73) | non |
| 7 | LAUF-4/ANCRES-APP/_outils/recompte-reste-a-poser.mjs | **OUI** : scan(SRC) l.48-53 et lire(SRC) l.160-164, sans filtre (SRC en dur : /home/user/josan-app/src) | non | non |
| 8 | GABARITS/_outils/ancres-app.mjs | **SI CITÉ** : il indexe les noms de `src`, puis lit le fichier cité (l.41) | `--md` (l.107) | non |
| 9 | GABARITS/_outils/ancres-du-catalogue.mjs | **OUI** : il concatène tout `src` js/jsx, hors diagnose et tests (l.8-14) | non | non |
| 10 | GABARITS/_outils/ancres.mjs | **OUI** : `grep -rqF` sur `src` (l.7) | non | sous-proc. grep |
| 11 | GABARITS/_outils/essai-pose.mjs | NON (catalogue JSON) | copies dans un mkdtemp (l.29, 33) | non |
| 12 | GABARITS/_outils/groupe-au-catalogue.mjs | NON | non | non |
| 13 | GABARITS/_outils/listes-par-fenetre.mjs | NON | non | non |
| 14 | GABARITS/_outils/nav-qui-ecrit.mjs | NON | non | non |
| 15 | GABARITS/_outils/paquets/levee.mjs | **OUI** : lit tout `src` js/jsx/mjs (l.52-59) | levee.json (l.88) | non |
| 16 | GABARITS/_outils/partielles.mjs | NON | non | non |
| 17 | GABARITS/_outils/prise-de-groupe-enfant.mjs | **OUI** : lit tous les .jsx de `src` (l.34-37) | non | non |
| 18 | GABARITS/_outils/prise-de-groupe.mjs | **OUI** : les .jsx de `src` (l.33-35, lus l.85) | non | non |
| 19 | GABARITS/_outils/prise-par-nom.mjs | **SI CITÉ** : il indexe `src`, puis lit le fichier cité (l.90) | non | non |
| 20 | GABARITS/_outils/prises-neuves-du-socle.mjs | NON PROUVÉ : il lit la liste `jsx.txt` d'un scratchpad disparu (l.28, 45), puis chaque fichier listé (l.44) | non | non |
| 21 | LAUF-4/outils/K5/check-vorlage.mjs | NON | **rmSync + réécriture** de `_schema` (l.5-8) | non |
| 22 | LAUF-4/outils/K5/gen.mjs | NON (gate-sweep.json, datensatz, seiten-abdeckung) ; il **cite** des chemins de paie dans des chaînes (l.224, 232) sans les ouvrir | vorlage (l.10, 558) | non |
| 23 | LAUF-4/outils/K5/q.mjs | NON | non | non |
| 24 | LAUF-4/outils/M4/avis-fahrgemeinschaft.mjs | NON (BEWEIS-BANC) | non | non |
| 25 | LAUF-4/outils/M4/file-des-defauts.mjs | NON (gate-sweep.json, BEWEIS) | 2 jsonl dans LAUF-4 (l.587, 631) | non |
| 26 | LAUF-4/outils/M4/kraftstoff-sans-source.mjs | NON (kraftstoff/repository.js, logic.js, drehbuch) | non | non |
| 27 | LAUF-4/outils/M4/mois-clos-geschrieben.mjs | NON | non | non |
| 28 | LAUF-4/outils/didem-volume-avis.mjs | **OUI** : marche("src"), lecture l.18, sans filtre | non | non |
| 29 | ablaeufe-1216/dissection/D3.banc.mjs | **OUI** : `git grep` sur 7 modules **avant** filtre (l.21) ; le périmètre contient `src/modules/fuhrpark/lohnEntscheidung.js` ; le filtre PAIE (l.89) vient après | non | sous-proc. git |
| 30 | dissection/d1-inventar.mjs | NON : HORS avant lecture (l.32) ; périmètre vérifié, aucune paie restante | non | sous-proc. git |
| 31 | dissection/d1-nachlesen.mjs | NON (même périmètre que d1) | réécrit d1-reste.json (l.75) | non |
| 32 | dissection/d1-registre.mjs | NON | 2 fichiers (l.23, 27) | non |
| 33 | dissection/d1-zusammenfuehren.mjs | NON | D1.json (l.165) | non |
| 34 | dissection/d2-zusammenfuehren.mjs | NON | D2.json, registre, périmètre (l.106-118) | non |
| 35 | dissection/d3/brouillon.mjs | **OUI** : `git grep` sur tout `src` (l.43), filtre PAIE **après** (l.45) | argv[3] (l.71) | sous-proc. git |
| 36 | dissection/d3/extraire.mjs | NON : `/lohn\|AbwesenheitenView/i` sur ls-files avant lecture (l.12) ; aucune autre paie dans les 7 modules | argv[2] (gardé, l.140) | sous-proc. git |
| 37 | dissection/d4-inventar.mjs | **OUI (trou)** : HORS ne couvre pas `maLohnSicht.js`, et `src/modules/zeitbefund/maLohnSicht.js` est dans le périmètre | non | sous-proc. git |
| 38 | dissection/d5-pruefen.mjs | **OUI** : `ausgeschlossen()` ne filtre pas la paie ; le périmètre contient `src/modules/zwillingZustand/lohnPruefung.js`, lu l.17 | non | sous-proc. git |
| 39 | dissection/d5bis/zusammenfuehren.mjs | **SI CITÉ** : `LOHN` est défini (l.18) mais jamais appliqué ; belegOk lit chaque fichier cité (l.50-55) | sorties (l.285) | non |
| 40 | dissection/lohn/zusammenfuehren.mjs | **OUI** : c'est la dissection de la paie ; belegOk (l.58-63) lit les fichiers cités, donc la paie | DL.json, DL.md (l.297) | non |
| 41 | audit-1216/lecture-2/fusion.mjs | NON | registre-lecture-2.json (l.13) | non |
| 42 | plan-1217/outils/audit-cles.mjs | NON : `paie()` avant toute lecture (l.21-31) ; **trou** : la regex (l.19) n'a ni `maLohnSicht` ni `/i` | ZIEL (l.203) | non |
| 43 | tests/ablaeufe-1216/d2-appels.mjs | NON : EXCLUS_PAIE ; périmètre vérifié, aucune paie restante | non | sous-proc. git |
| 44 | vite.config.js | hors outil : configuration de build ; ses plugins (registre, PLAN, faulKarte) ne sont pas étudiés ici | build (dist) | non |

## Bilan
- **Lisent la paie (texte, sans filtre avant)** : 14. Ce sont garde-reseau, s5-dico, recompte-reste-a-poser, ancres-du-catalogue, ancres, levee,
  prise-de-groupe-enfant, prise-de-groupe, didem-volume-avis, D3.banc, d3/brouillon, d4-inventar (trou maLohnSicht), d5-pruefen (lohnPruefung)
  et lohn/zusammenfuehren (la paie elle-même). Il faut y ajouter 3 « SI CITÉ » (ancres-app, prise-par-nom, d5bis) et 1 NON PROUVÉ (prises-neuves-du-socle).
- **Réseau ou base distante** : pose-migrations (api.supabase.com, écrit en base) et table-lecture (staging). Ces deux outils sont **à ne jamais lancer**.
- **Écrivent en place des fichiers suivis** : t15-masquer (réécrit des preuves), check-vorlage (rmSync), d1-nachlesen et les fusions de dissection.
- La correction serait `istPaie()` (scripts/lib/paie-pfad.mjs) avant chaque lecture. Mais docs/ablaeufe-121[67] est en **zone interdite** : ce dossier ne propose
  donc pas de patch. Il revient au compte 1 de décider : geler ces outils (ils datent des 12.10–16.12), ou les corriger.
