# PAIE-SCRIPTS — quels scripts lisent des fichiers de PAIE (I154j, compte 2, 19.12.2026)

Tête auditée : `reprise/pose-1218-n-essai` @ 2357025d7f, puis les fichiers arrivés jusqu'à **bb612c980c** (la branche part de 3eec42a3da, avec les fusions
ad8ba85aea et bb612c980c ; les patchs s'y appliquent, `git apply --check` OK). Aucun fichier de paie n'a été ouvert pour cet audit : le statique
lit seulement les scripts ; le dynamique passe par un surveillant qui refuse la lecture.
Déjà corrigés, non touchés ici : `zwilling-fichen-index.mjs` (I154f) et `messung-schalter-manifest.mjs` (I154h).

## Méthode

1. **Candidats** : `git ls-files` de `scripts/**`, `.husky`, `.githooks`, `src/**/__tests__/_*.js` et `src/**/*.mjs`, sans
   `*.test.*` et sans noms de paie → **2544** fichiers.
2. **Filtre** : le fichier parcourt (readdir, glob, ls-files, ls-tree, git grep, grep -r, os.walk, Get-ChildItem…) **ou** nomme
   un chemin de paie → **807**. Dont **289** qui parcourent ; **124** qui parcourent `src`, `docs`, `docs/schalter` ou la racine.
   Les 165 autres parcourent un dossier sans paie (migrations, dist, PNG, proben, registres…) : **NON par construction**.
3. **Statique** : les 124 suspects, racine par racine (trois lots). Pour chacun : la racine, la lecture du contenu,
   l'exclusion éventuelle, qui consomme la sortie.
4. **Dynamique** : les 15 scripts qui ont un mode lecture (`--check`, `--pruefen`, `--trocken`) ont été lancés dans un
   `git worktree` jetable, sous **surveillant** (`node --import`). Le surveillant remplace `fs.readFileSync`, `readFile`,
   `createReadStream` et `open`, puis appelle `syncBuiltinESMExports`. Il **distingue** :
   - **IMPORT** : le chargeur de modules de Node charge un module de paie (le script l'importe) ;
   - **PAIE LUE** : le script lit le **texte** d'un fichier de paie. La lecture est refusée et notée avec le fichier:ligne du lecteur.

   En mode `vide`, il rend une chaîne vide **sans lire le fichier**. Cela sert à compter toute la famille lue.
   Contrôle positif : `zwilling-fichen-index --pruefen` et `messung-schalter-manifest --pruefen` à la tête donnent « PAIE LUE ».
   Les scripts interdits (deploy-guard, db-test, datenschutz/prod-sicherungen, seed-prod-banc, hotfix-neu-laden/deploy-probe,
   ocr-contracts, rechte/zurueck-auf-27-10, w4/rechte-saat, m3/lv-db-laden, dispo/kw41-42-ersetzen, demo/namen-ersetzen,
   noms-ersetzen, localize-dates) : **analyse statique seulement**.

   ⚠ **Incident à signaler** : en contrôlant la syntaxe du patch b, j'ai exécuté une fois par erreur
   `node -e 'require("./scripts/localize-dates.cjs")'`. C'était dans l'arbre jetable, avec la version **déjà corrigée** (la paie
   y est sautée avant lecture), sans réseau. `git status` de l'arbre : aucun fichier changé. Rien d'autre n'a tourné.

## Les chemins de paie (liste des règles)

`lohn*` / `lohnsaetze*` (nom de base, casse ignorée), `src/lib/lohn*`, `src/modules/lohn/**`, `AbwesenheitenView.jsx`,
`src/lib/woche.js`, `vertretungQuelle.js`, `lohnPruefung.js`, `src/modules/zeitbefund/maLohnSicht.js`, `docs/schalter/lohn-*`.
Le nom de base est sans casse, comme dans I154h. Ainsi `src/components/LohnAusgleichHinweis.jsx` **compte**.

## Le trou le plus fréquent

Les exclusions « maison » cherchent `lohn` en **minuscule** au début du nom. Elles ratent `maLohnSicht.js`, et parfois
`LohnAusgleichHinweis.jsx` (regex sans `/i`) ou `woche.js` (pas de « lohn » dans le nom). Elles manquent dans **5 scripts
qui se veulent gardés** : c2-403/scan, c2-paie/graphe, c2-sicht-ma/pruefen, signale-1218/sichtbarkeit, vernetzung/pont-bauen.
paie-bancs-scan a un sixième trou : il teste `/lohn/i` **après** la lecture.

## Tableau

Légende du correctif : **a** = `I154j/a-exclusions-trouees.patch` · **b** = `I154j/b-ecrivains-paie.patch` ·
**c** = `I154j/c-echtzeit-karte-instantane.patch` · **INST** = sortie consommée par l'app ou un banc : instantané figé nécessaire (modèle I154f/h), BESOIN C1 ·
**EXCL?** = rapport (stdout ou docs) : une exclusion simple suffit, mais les comptes changent, à décider par C1 (BESOIN C1).

### A. Lisent la paie, preuve dynamique (surveillant)

| script | racine | lit la paie | consommé par | correctif |
|---|---|---|---|---|
| scripts/c2-paie/graphe.mjs | `git diff/ls-tree src` + imports | OUI (statique : `maLohnSicht.js` hors `estPaie`) ; dynamique : 0, car le fichier n'est pas atteint à la tête | stdout `--check`, banc paie-garde-graphe-1219 | **a** (+ `maLohnSicht` dans `PAIE_PROMPT`) — sortie identique |
| scripts/c2-sicht-ma/pruefen.mjs | `ls-tree src` + imports depuis MA_WURZELN | OUI (statique, même trou) ; dynamique 0 | stdout, bancs c2-sicht-ma | **a** — sortie identique |
| scripts/c2-403/scan.mjs | `src` ou `ls-tree <ref> src` | OUI (statique : `istLohnPfad` sans maLohnSicht) | stdout/--json, bancs c2-403 | **a** |
| scripts/signale-1218/sichtbarkeit.mjs | `src/**` js/jsx + migrations | **OUI** : PAIE LUE `maLohnSicht.js` @l.48 | docs/plan-1217/audit/SIGNALE-SICHTBAR.md | **a** — sortie = celle de la tête en mode vide (cmp) |
| scripts/vernetzung/pont-bauen.mjs *(zone interdite)* | `git ls-files src` | **OUI** : PAIE LUE `LohnAusgleichHinweis.jsx` (3 lectures) @l.22, regex sans `/i` | src/lib/vernetzung/pont.gen.js | **a** (patch seulement) — `--check` reste vert |
| src/__tests__/c2-sans-kopie-1219/schluessel.js (arrivé en 3eec42a3da) | `src` js/jsx/mjs | **OUI** : PAIE LUE `LohnAusgleichHinweis.jsx`, `LohnkostenAblage.jsx` (regex `LOHN` sans `/i`) | bancs sans-kopie-1219, echt-r25-rechnungen-1219 | **a** (`/i`) — 0 lecture, `c2Schluessel()` identique (126 clés) |
| scripts/c2-mutation/paie-bancs-scan.mjs | `src/modules/v2/**/__tests__` + `scripts/c2-*`, puis imports | **OUI** : PAIE LUE `woche.js` ×34, `vertretungQuelle.js` ×2 | stdout (inventaire) | **a** — 0 lecture, TOTAL 134 → **135** (une chaîne en plus : garde renforcée) |
| scripts/echtzeit-karte.mjs | `src/**` js/jsx/mjs | **OUI** : PAIE LUE, 201 fichiers @l.194 | **src/lib/echtzeitKarte.js, lu par l'APP** (invalidation temps réel) | **c** (`c-echtzeit-karte-instantane.patch`, instantané figé à l'octet). Sans lui, une simple exclusion changerait 283 lignes du fichier de l'app |
| scripts/v10/lauf4/code-anker.mjs (aide) | `src` js/jsx/ts/tsx | **OUI** : PAIE LUE 201 @l.314, 201 @l.360, 22 @l.480 | kontrollen, leser-anker*, AUDIT-DES-ANCRES, bancs lauf4 (gestes BLOCKED si ancre absente) | **INST**, BESOIN C1 |
| scripts/v10/lauf4/kontrollen.mjs | gate-sweep.json → fichier de chaque porte (l.2732) + code-anker + basis-tabelle | **OUI** : PAIE LUE 13 @l.2732, 14 @basis-tabelle.mjs:61, + code-anker | drehbuch/*.kontrolle.json (bancs LAUF 4) | **INST**, BESOIN C1 |
| scripts/v10/lauf4/basis-tabelle.mjs (aide) | fichiers cités | **OUI** : 14 @l.61 | kontrollen | avec kontrollen |
| scripts/v10/lauf4/leser-anker.mjs | `src` entier | **OUI** : 201 @l.93 + code-anker | ANKER-LECTEUR-* | **INST**, BESOIN C1 |
| scripts/v10/lauf4/leser-anker-uebertragen.mjs | `leseBaum` (leser-anker) | **OUI** : 402 @leser-anker.mjs:93 + code-anker | ANKER-LECTEUR-*.json (`--schreiben`) | **INST**, BESOIN C1 |
| scripts/v10/lauf4/leser-anker-poser.mjs | `src` js/jsx | **OUI** : 201 @l.114 | ANKER-APP-A-POSER.md (**écrit même avec `--pruefen`** : constaté dans l'arbre jetable) | **EXCL?**, BESOIN C1 |
| scripts/v10/lauf4/app-struktur-4.mjs | `src/modules` + `src/components` .jsx | **OUI** : 42 @l.69 (dont AbwesenheitenView.jsx et les écrans Lohn) | APP-STRUKTUR-LAUF-4.json (inventaire des ancres) | **INST**, BESOIN C1 |
| scripts/v2-registre/registre.mjs *(zone interdite)* | `src` hors v2 (HOSTS) + docs/schalter/<clé>.md | **OUI** : **209** fichiers (tout src/modules/lohn, src/lib/lohn*, woche.js, AbwesenheitenView, vertretungQuelle, maLohnSicht, lohnPruefung…) | docs/v2-1216/REGISTRE-LIVRAISON.md | **EXCL?** (patch seulement) : la sortie ne garde que les fichiers qui importent v2. Si aucun fichier de paie n'importe v2, l'exclusion ne change rien ; à prouver avec `--check` par C1. BESOIN C1 |

Lancés sous surveillant **sans** lecture de texte de paie (IMPORT seulement, ou rien) : ablaeufe-1216/code-scannen (exclusion
`/lohn/i` complète, IMPORT de roles.js → lohnKontoProfile.js), c2-fichen/pruefen, v10/kampagne/deckung-eintragen,
v10/lauf4/namen-rollen (68 IMPORT : woche.js, lohn.js…) → **NON**.

### B. Lisent la paie, preuve statique (pas de mode lecture, ou script interdit)

| script | racine | lit la paie | consommé par | correctif |
|---|---|---|---|---|
| scripts/demo/namen-ersetzen.mjs *(interdit)* | `src/**` (js, jsx, json, css, md, txt) | **OUI, et RÉÉCRIT** la paie (l.86 lecture, l.91 écriture) | src/ | **b** (saut avant lecture) |
| scripts/localize-dates.cjs *(interdit)* | `src/**` js/jsx | **OUI, et RÉÉCRIT** (l.9, l.23), aucun mode lecture | src/ | **b** |
| scripts/noms-ersetzen.mjs *(interdit)* | `git ls-files` ∩ `--bereich` (défaut docs/, scripts/) | **OUI** : docs/schalter/lohn-*, lohn*.json ; **réécrit** avec `--anwenden` | fichiers du dépôt | **b** (`PAIE_PFAD` dans `IMMER_AUSSER` : la paie est protégée, et la nommer dans `--bereich` est refusé) |
| scripts/ln-optimierung-mutanten.mjs | 13 fichiers nommés | **OUI, et RÉÉCRIT** `src/modules/lohn/mindestGrund.js` (P9) et `src/modules/lohn/logic.js` (P10) le temps d'un mutant | console | BESOIN C1 : retirer P9/P10 affaiblirait une garde de paie, donc aucun patch. C1 décide (outil réservé au compte 1 ?) |
| scripts/v10/gardes/gate-sweep.mjs | `src` .js/.jsx hors tests | OUI | **src/diagnose/gate-sweep.json**, écrit par le banc gate-sweep.test.js (ERZEUGEN=1) et **lu par l'APP** (`src/modules/diagnose/registerLaden.js` l.33, `sammler.js`) ; aussi tore, kontrollen, register-spalten, liens | **INST, PRIORITÉ 2** (fichier de l'app, 2,7 Mo). BESOIN C1 |
| scripts/v10/lauf4/banc/tore.mjs | `src/lib`, `src/modules`, `src/data` .js ; .jsx ; `import()` de la porte | OUI | objet-exposition, bancs LAUF 4 | **INST**, BESOIN C1 |
| scripts/v10/lauf4/liens.mjs | `src` .js/.jsx/.mjs (6 parcours) | OUI | LIENS-LAUF-4.json, plan, ancres | **INST**, BESOIN C1 |
| scripts/v10/lauf4/liens-recompte.mjs | `src` .js + gate-sweep | OUI | console, `--depeche` | **EXCL?** |
| scripts/v10/lauf4/register-spalten.mjs | gate-sweep, puis la ligne de chaque porte (l.957) | OUI (chemin banc) | bancs (l.1114, l.1169) | **INST**, BESOIN C1 |
| scripts/v10/lauf4/schirm-deckung-tore.mjs | `src` .js/.jsx, **dès l'import** | OUI | SCHIRM-DECKUNG-TORE.jsonl/.md | **INST**, BESOIN C1 |
| scripts/v10/lauf4/ecran/{ankren-dynamisch, befehle, netz, code-servi}.mjs | `src` (code-servi : `git grep` à une révision) | OUI | joueur d'écran, bancs (exports) | **INST**, BESOIN C1 |
| scripts/v10/lauf4/ecran/rezepte/AUDIT-DES-ANCRES.mjs | codeAnker + `grep -rlF src` | OUI | stdout | **EXCL?** |
| scripts/v10/lauf4/harmonie/{couleurs-en-dur, p5-ancres-vivantes, paquet-servi}.mjs | `src` (paquet-servi aussi `C:/Users/…/josan-app/src`) | OUI | stdout ; `--ecrire` | **EXCL?** |
| scripts/v10/balayage/familie-{i,ii,iii}.mjs | `src` | OUI (familie-iii recopie des extraits de texte) | docs/AUTOPILOT/V10/BALAYAGE-FAMILIE-*.md | **EXCL?** — familie-iii : à exclure en priorité (elle **recopie** du texte de paie dans docs) |
| scripts/v10/gardes/{flex-zeilen-sweep, g8-bildschirm-je-tuer}.mjs | `src` .jsx ; `src/modules/*/repository.js` | OUI | stdout, exports | **EXCL?** |
| scripts/v10/greffier/instruktion.mjs (+ greffier `--entscheidung`) | `src` (js/jsx/ts/mjs/sql/md/json) | OUI | stdout, INSTRUIT/*.md | **EXCL?** |
| scripts/v10/loi/wortlaut-abdeckung.mjs | `git grep -- src`, puis `src/modules/*` dont lohn | OUI | WORTLAUT-ABDECKUNG.md | **EXCL?** (« lohn » pourrait devenir « module sans loi ») |
| scripts/v10/schirm/schirm.mjs | `scripts/v10/schirm/proben/*.schirm.mjs` | OUI : lit et joue les 14 sondes `proben/lohn-*.schirm.mjs` (fichiers de paie par leur nom) | SCHIRM-LETZTER-LAUF.json, porte P5/P7 | BESOIN C1 : sondes de paie voulues ? |
| scripts/v10/lauf4/bancs-navigateur.mjs | `git ls-files` *.test.* | OUI (bancs `lohn*.test`, `src/modules/lohn/__tests__`) | `--exclude` vitest | **EXCL?** (sortie : des noms) |
| scripts/v10/lauf4/code-anker.mjs, kontrollen… | voir A | | | |
| scripts/train/lecteurs-complets.mjs | `ls-tree` + `cat-file` de tout le code | OUI | liste des bancs d'un train | **INST** : exclure ferait manquer des bancs. BESOIN C1 |
| scripts/porte-rendu.mjs | tests `lohn*.test.*`, diff, `docs/schalter/*.md`, build | OUI | verdict PASSE/REFUS | **INST** (exclure ferait manquer bancs et clés). BESOIN C1 |
| scripts/couverture-1218/cles.mjs | `docs/schalter/**` + `src/**` (tests compris) | OUI | stdout | **EXCL?** |
| scripts/sprache-1218/francais-sichtbar.mjs | imports depuis `src/main.jsx` | OUI | stdout, bestand.json | **EXCL?** |
| scripts/tutorial/inventar.mjs | `src` + `scripts` | OUI | TUTORIAL-INVENTAR.json | **EXCL?** (sortie probablement inchangée) |
| scripts/db-test.mjs *(interdit)* | `src/**` (l.1069) | OUI (cherche 2 noms de RPC) | assertion | **EXCL?** |
| scripts/datenschutz/prod-sicherungen.mjs *(interdit)* | `git ls-files` + `git grep` *.json | OUI (27 `lohn*.json` suivis) | garde pre-commit | aucun : exclure **affaiblirait** la garde datenschutz. Garder |
| src/__tests__/vt2609/welt/{_normalisation-portee, drehbuch-anker}.mjs | `src` | OUI | console ; générateur du Drehbuch (ancres Lohn) | **INST** (drehbuch-anker), **EXCL?** (normalisation) |

### C. NON PROUVÉ (racine lue ailleurs ou passée en argument)

v10/lauf4/banc/objet-exposition (portes lues dans BEWEIS-BANC-*.jsonl → tore.mjs ; **probablement OUI**),
v10/lauf4/torort (fichier cité par le drehbuch), v10/porte/baumbewegung (bancs rouges nommés par vitest),
v10/lauf4/imports-pass (`import()` des cibles), v10/lauf4/ecran/kopie (`--von`), m3/lv-db-laden (`--lv`, interdit),
ocr-contracts (liste tmp/, interdit ; traite des dossiers du personnel), v2/recette/werkzeug/recette-bericht (argv).
Aucun ne vise la paie en usage normal, sauf objet-exposition.

### D. Familles à part (pas de correctif proposé)

- **Imports de modules** : 64 scripts importent `woche.js`, `lohn*.js`, `lohnsaetze.js`, `src/modules/lohn/*` ou
  `schirm/lohn-monat-suchen.mjs` (20 sondes schirm, 12 scripts dispo, lauf4/banc, invarianten…). Le chargeur de Node lit le
  module ; le script ne lit pas son texte. Ce n'est pas le défaut I154f/h. Liste des lignes d'import : `git grep` sans les
  cibles (« woche.js », « lohn ») dans scripts/ ; aucune cible n'a été ouverte.
- **OUI-build** : scripts qui lancent `vite build` (porte-rendu, portes, profils-1111/ma-f-banc, r355/boot-zeit,
  recette-an-c1, hf-texte-1214, rendu-* des bancs) : le bundler lit toute l'app, paie comprise. C'est inévitable.
- **OUI-dist** : scripts qui lisent `dist/assets/*.js` (deploy-guard, lenteur/1214, lib/banc-ohne-prod, quellen-1218/compat-ios,
  recette-an-c1, visuel-v2-1219…). Les morceaux `Lohn*-<hash>.js` répondent à `lohn*`. Ce sont des **gardes** (hôte réel,
  clés), donc les exclure les affaiblirait : on les garde. compat-ios recopie 60 caractères de contexte du bundle dans docs :
  à surveiller.
- **Paie lue en PROD, hors fichiers** (signalé) : v10/oeil/n370-lohnsaetze-probe lit `state:lohnsaetze` en prod ;
  v10/oeil/n370-lohnsatz-schreiben **écrit** un taux de paie en prod puis le remet.

### E. NON

Les 165 balayeurs dont la racine ne couvre aucune paie (migrations, dist, PNG, proben, registres BEWEIS, drehbuch, …).
Parmi les 124 suspects, ~50 NON : la racine n'a pas de paie, seuls les noms sont lus, ou une exclusion couvre toute la liste
(code-scannen). Exemples : chiffres-einsatz-1215/captures, css-mobil/*, gewohnheit-ruhig-1215, handbuch/*, m3-css,
maquette/{extraire, team-taps}, planspiel-1215/1218/1219, r363/*, recette-c2-zwei-tabs, retest355, smart/katalog-sprachen,
v10/balayage/migration*, v10/greffier/{greffier sans --entscheidung, register}, v10/kampagne/*, v10/lauf4/{compteurs-neufs,
ecran/beweis, ecran/rezepte, geste-schema, refus-motif-leer, vergleich, namen-rollen}, v10/loi/frage,
v10/schirm/proben/be/*, src/__tests__/*/rendu-*.mjs, n2-ecrans-1213/buehne (mtime seulement).
Les lignes détaillées des trois lots statiques sont dans les remises de la fenêtre (non versionnées).


### F. Hors du périmètre du lot : outils dans `docs/**` et `tests/**` (NON PROUVÉ, à auditer)

Le lot visait `scripts/**`, `.husky`, `.githooks`, `src/**/__tests__/_*.js` et `src/**/*.mjs`. Hors de ce périmètre,
680 fichiers de code se trouvent dans `docs/**`, `tests/**` et à la racine. **43** d'entre eux parcourent ET lisent.
Exemples : `docs/plan-1217/outils/audit-cles.mjs`, `docs/ablaeufe-1216/dissection/*`, `docs/AUTOPILOT/VT2609/LAUF-4/outils/K5/gen.mjs`,
`tests/ablaeufe-1216/d2-appels.mjs`, `vite.config.js` (build). Ils n'ont **pas** été étudiés racine par racine. Il faudrait un
lot de plus (I154k), même méthode. Arrivés pendant ce lot, `d2-alt-spuren.mjs` (6a23345da8) et `audit-cles.mjs` portent déjà une
exclusion par pathspec, d'après leurs messages de commit ; elle n'a pas été vérifiée ici.
Liste : `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/TRAIN-3/pose/pose-migrations.mjs`, `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/consolider-ist.mjs`, `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/s3/table-lecture.mjs`, `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/sim5/garde-reseau.mjs`, `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/sim5/s5-dico.mjs`, `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/t15/t15-masquer.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/ANCRES-APP/_outils/recompte-reste-a-poser.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/ancres-app.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/ancres-du-catalogue.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/ancres.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/essai-pose.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/groupe-au-catalogue.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/listes-par-fenetre.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/nav-qui-ecrit.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/paquets/levee.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/partielles.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/prise-de-groupe-enfant.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/prise-de-groupe.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/prise-par-nom.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/prises-neuves-du-socle.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/outils/K5/check-vorlage.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/outils/K5/gen.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/outils/K5/q.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/avis-fahrgemeinschaft.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/file-des-defauts.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/kraftstoff-sans-source.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/mois-clos-geschrieben.mjs`, `docs/AUTOPILOT/VT2609/LAUF-4/outils/didem-volume-avis.mjs`, `docs/ablaeufe-1216/dissection/D3.banc.mjs`, `docs/ablaeufe-1216/dissection/d1-inventar.mjs`, `docs/ablaeufe-1216/dissection/d1-nachlesen.mjs`, `docs/ablaeufe-1216/dissection/d1-registre.mjs`, `docs/ablaeufe-1216/dissection/d1-zusammenfuehren.mjs`, `docs/ablaeufe-1216/dissection/d2-zusammenfuehren.mjs`, `docs/ablaeufe-1216/dissection/d3/brouillon.mjs`, `docs/ablaeufe-1216/dissection/d3/extraire.mjs`, `docs/ablaeufe-1216/dissection/d4-inventar.mjs`, `docs/ablaeufe-1216/dissection/d5-pruefen.mjs`, `docs/ablaeufe-1216/dissection/d5bis/zusammenfuehren.mjs`, `docs/ablaeufe-1216/dissection/lohn/zusammenfuehren.mjs`, `docs/audit-1216/lecture-2/fusion.mjs`, `docs/plan-1217/outils/audit-cles.mjs`, `tests/ablaeufe-1216/d2-appels.mjs`, `vite.config.js`

## Les patchs (pour le compte 1)

### `a-exclusions-trouees.patch` — 7 fichiers, exclusions complétées (aucune sortie ne change)
- c2-403/scan, c2-paie/graphe, c2-sicht-ma/pruefen, signale-1218/sichtbarkeit : `maLohnSicht.js` ajouté à l'exclusion ;
- vernetzung/pont-bauen *(zone interdite)* : `/i` et `maLohnSicht.js` ;
- c2-mutation/paie-bancs-scan : la liste **complète** sert d'arrêt (woche.js, vertretungQuelle.js, AbwesenheitenView.jsx,
  lohnPruefung.js, maLohnSicht.js), et un banc de paie n'est plus ouvert ;
- src/__tests__/c2-sans-kopie-1219/schluessel.js (aide de banc, pas un fichier d'app) : `/i` sur `LOHN`.

**Preuves** (arbre jetable, tête 2357025d7f, surveillant) :
- 0 PAIE LUE pour les 7 fichiers (avant : signale 1, pont-bauen 3, paie-bancs-scan 36, schluessel 2) ;
- sorties `--check` **identiques** à la tête : graphe, sicht-ma, c2-403, pont-bauen ;
- signale : fichier généré identique (`cmp`) à celui de la tête en mode vide ;
- paie-bancs-scan : 134 → 135 chaînes (une chaîne de paie en plus est vue).

Codes de sortie inchangés : graphe, sicht-ma et signale sortent déjà 1 à la tête (rapports à jour à régénérer, sans lien).

Les 14 premiers bancs ont tourné sur 2357025d7f. Les fichiers patchés n'ont pas changé jusqu'à 3eec42a3da. Les 2 derniers ont tourné sur 3eec42a3da.
Bancs, fichier seul, `--maxWorkers=1`, UTC **et** Europe/Berlin, grep `failed|skipped|:: *$` vide :

| Banc (patchs a + b appliqués) | UTC | Berlin |
|---|---|---|
| scripts/c2-403/__tests__/c2-403-c2.test.mjs | 7/7 | 7/7 |
| scripts/c2-403/__tests__/c2-403-scan.test.mjs | 11/11 | 11/11 |
| scripts/c2-sicht-ma-hors-v2/inventar.test.mjs | 3/3 | 3/3 |
| scripts/c2-sicht-ma-tete/inventar.test.mjs | 4/4 | 4/4 |
| scripts/c2-sicht-ma/__tests__/pruefen.test.js | 5/5 | 5/5 |
| src/__tests__/c2-sicht-ma/sicht-ma-c2.test.jsx | 4/4 | 4/4 |
| src/__tests__/c2-sicht-ma/sicht-ma-terrain.test.js | 3/3 | 3/3 |
| src/__tests__/rouges-403-1218/fix-403-client.test.js | 9/9 | 9/9 |
| src/__tests__/rouges-403-1218/fix-403-rest-pglite.test.js | 8/8 | 8/8 |
| src/lib/vernetzung/__tests__/pont.test.js | 8/8 | 8/8 |
| src/modules/v2/__tests__/paie-garde-graphe-1219.test.js | 9/9 | 9/9 |
| src/modules/v2/ansicht/zwilling/__tests__/zwilling-403-c2-1219.test.jsx | 8/8 | 8/8 |
| src/__tests__/preuves-1111/noms-ersetzen.test.js (b) | 17/17 | 17/17 |
| src/lib/tutorial/__tests__/tutorial-moteur-monde-chapitres.test.js (b, importe namen-ersetzen) | 30/30 | 30/30 |
| src/__tests__/c2-echt-r-serie-1219/echt-r25-rechnungen-1219.test.jsx (schluessel) | 7/7 | 7/7 |
| src/__tests__/c2-sans-kopie-1219/sans-kopie-1219.test.js (schluessel) | 6/7 | 6/7 — rouge **DÉJÀ sur la tête 3eec42a3da sans patch** (même assertion « F · lage (erfunden) », scènes D/E/F), sans lien |

### `b-ecrivains-paie.patch` — 3 scripts qui RÉÉCRIVENT la paie, plus un module commun
- nouveau `scripts/lib/paie-pfad.mjs` : `PAIE_PFAD` (liste des règles, même liste que I154h) et `istPaie(p)` ;
- demo/namen-ersetzen : un chemin de paie est sauté **avant** lecture (ni lu, ni réécrit) ;
- localize-dates.cjs : même règle (regex en ligne : le fichier est en CommonJS) ;
- noms-ersetzen : `PAIE_PFAD` entre dans `IMMER_AUSSER`. Vérifié sans rien écrire (`dateien()` seul) : 0 chemin de paie
  dans la liste, sur docs/ + scripts/ + src/.

Aucun de ces trois n'a été lancé : seuls `dateien()` et `node --check` l'ont été, plus l'incident localize-dates noté plus haut.

### `c-echtzeit-karte-instantane.patch` — echtzeit-karte, dont l'APP lit la sortie (à appliquer APRÈS b)
Même modèle que I154h :
- `istPaie()` (patch b) : un chemin de paie est sauté **avant** lecture ;
- la part de paie de `src/lib/echtzeitKarte.js` vient de `scripts/echtzeit-karte.gesperrt.json`. Cet instantané a été tiré
  **une fois** par différence entre la carte committée (un fichier non-paie, importé) et la carte calculée sans la paie.
  Aucun fichier de paie n'a été ouvert. Il contient :
  - `zielePlus` : 163 clés, 673 racines ;
  - `zieleWeg` : 0 ;
  - `bekanntPlus` : 83 ;
  - `bekanntWeg` : 0 ;
  - `offenWeg` : 6 (des lectures dont la racine n'est définie que dans la paie ; la tête a `offen = []`) ;
  - `paieNamen` : les 34 **noms** de paie que le parcours rencontre.
- Si la liste des noms change, le script s'arrête : « la liste des fichiers de paie a changé (34 → 35) ».
- Avec une autre racine, l'instantané n'est pas appliqué ; avec `{ mitSperre: false }`, on obtient la carte brute.
- Limite voulue : un changement **dans** un fichier de paie n'est plus suivi par la carte.

Preuves (worktree jetable, têtes ad8ba85aea puis bb612c980c, patchs a + b + c) :
- `--check` : « aktuell », **à l'octet** ; 0 PAIE LUE (avant : 201 fichiers lus) ;
- contre-épreuve 1 : un nom factice `src/lib/lohnZzFaux1219.js` (vide) → arrêt, « (34 → 35) » ;
- contre-épreuve 2 : sans l'instantané → ENOENT. La carte n'est jamais fausse en silence ;
- les **18 bancs** qui lisent la carte ou le script sont verts en UTC **et** en Europe/Berlin (fichier seul, `--maxWorkers=1`,
  grep vide) : lesungen-gebuendelt 8, chiffres-einsatz-1215 20, echtzeit-karte-chat-bilanz 3, echtzeitkarte-fuelreq 2,
  e-standard-kv-355 3, f1-standard-kv 3, b6bis-wa-leser-garde 3, ln-nur-auf-wunsch 5, hotfix-wochenplan-1215 15,
  backup-portee 9, lager-zuordnen-1215 26, porte-rendu 41, ext31-p04 3, w2-datenschicht 21 (exige `offen = []`),
  hotfix-lohn-ohne-pause-1113 8, hotfix-1114-lecture-serie 2, fz09 10, k3-fg-ma-07b01 14.

## BESOIN COMPTE 1

1. **Appliquer a et b** : `git apply docs/plan-1217/compte2/besoins/I154j/a-exclusions-trouees.patch` puis `…/b-ecrivains-paie.patch`.
   Ensuite `node scripts/vernetzung/pont-bauen.mjs --check` (vert) et `node scripts/c2-403/scan.mjs --check` (vert).
2. **echtzeit-karte** : appliquer `c-echtzeit-karte-instantane.patch` **après b**, puis `node scripts/echtzeit-karte.mjs --check`
   (doit dire « aktuell » sans régénérer). **Priorité suivante : gate-sweep** (src/diagnose/gate-sweep.json est lu par l'app).
3. **Famille LAUF 4** (code-anker, kontrollen, basis-tabelle, leser-anker*, app-struktur-4, gate-sweep, tore, liens,
   register-spalten, schirm-deckung-tore, ecran/*, drehbuch-anker) et **lecteurs-complets / porte-rendu** : leurs sorties
   nourrissent des bancs ou le choix des bancs. Décider : outils gelés (ne plus les lancer), instantanés figés, ou exception
   écrite pour ces outils de banc.
4. **EXCL?** (rapports : familie-i/ii/iii, flex-zeilen, g8, couleurs-en-dur, p5, paquet-servi, AUDIT-DES-ANCRES,
   liens-recompte, instruktion, wortlaut-abdeckung, couverture-1218/cles, francais-sichtbar, tutorial/inventar, bancs-navigateur,
   _normalisation-portee, leser-anker-poser, db-test, v2-registre) : `istPaie()` de `scripts/lib/paie-pfad.mjs` suffit, mais les
   comptes changent. familie-iii d'abord : elle recopie du texte de paie dans docs.
5. **ln-optimierung-mutanten** (P9, P10 réécrivent src/modules/lohn le temps d'un mutant) et **schirm.mjs** (14 sondes
   `lohn-*.schirm.mjs`) : réservés au compte 1 ?
6. **Outils de docs/** et tests/** (section F)** : un lot I154k ?
7. **Hors fichiers** : n370-lohnsatz-schreiben écrit un taux de paie en prod. À confirmer ou à retirer.
