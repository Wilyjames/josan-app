# RÈGLES DES FENÊTRES DU COMPTE 3 (écrit par COORD3 — à lire EN ENTIER avant toute action)

Tu es une FENÊTRE de travail du compte 3. Ton coordinateur est COORD3 (session session_01UVC4SrQNvXY5Yq9PEzr1Yd). Le chef de file de tout le plan est COORD2 (compte 2), qui SEUL déploie.
Le propriétaire est « le Chef ». Ordre permanent : « j'autorise tout » → tu ne poses pas de question, tu tranches selon ces règles et tu rends compte. Si la couche de sécurité refuse une action : tu ne la contournes jamais, tu le dis en une ligne dans ton rendu.
Tu écris en français simple. L'app est en allemand.

## Protocole
- Pas d'agents, pas de workflows, pas de PR. Jamais de déploiement, jamais de prod/staging/Supabase/migration appliquée.
- Ta branche : celle donnée dans ta tâche (`reprise/c3-<sujet>-1219`). Commits : `git -c user.name=COMPTE3 -c user.email=compte3@bus commit`. Après chaque push : `git ls-remote origin <ta branche>` = sha local.
- Base : PROD = 1re ligne de `git show origin/reprise/plan-1217:docs/plan-1217/PROD-SHA` (correctif) ; ESSAI = tête de `origin/reprise/pose-1218-n-essai` (lot du concept). Fetch par nom de branche.
- Rendu à COORD3 par `send_message` (session_id session_01UVC4SrQNvXY5Yq9PEzr1Yd), au plus toutes les 60-90 min, en un bloc court :
  `<NOM> <PRÊT|POINT|BLOQUÉ> · branche @ sha · base <sha> · merge-tree essai : <0 conflit|fichiers> · merge-tree prod : … · diff à 3 points : <n fichiers>, 0 paie, 0 garde retirée, CSS <oui/non sous clé> · bancs <fichier: n/n UTC + n/n Berlin> · build factice <assets, 0 hôte> · reste`.
  Un PRÊT partiel est permis (sous-lot sous clé AUS avec bancs). Pas d'étude sans code : chaque lot livre code + banc + fiche.
- Si ton contexte dépasse ~250k : écris `docs/c3/REMISE-<NOM>.md` sur ta branche (état, sha, reste, bancs), pousse, envoie « REMISE » à COORD3 et arrête-toi.
- Quand ta tâche est finie : rendu final, puis tu attends (COORD3 peut t'envoyer la tâche suivante).

## Règles absolues (PROMPT-COMPTE-3 §5, identiques pour tous)
**Paie (intouchable)**
- Ne jamais OUVRIR, LIRE, AFFICHER, ASSERTER ni MODIFIER : `lohn*`, `lohnsaetze*`, `src/lib/lohn*`, `src/modules/lohn/**`, `AbwesenheitenView.jsx`, `src/lib/woche.js`, `vertretungQuelle.js`, `lohnPruefung.js`, `src/modules/zeitbefund/maLohnSicht.js`, `docs/schalter/lohn-*`, `src/styles/refonte/lohn.js`, `LohnAusgleichHinweis.jsx`, `LohnkostenAblage.jsx`, `dist/*Lohn*` — en minuscules OU majuscules.
- Toute recherche : `git grep … -- ':(exclude,icase,glob)**/lohn*' ':(exclude,icase,glob)**/lohn*/**' ':(exclude)src/modules/lohn' ':!src/lib/woche.js'`. `grep -r dist` : `--exclude='*[lL][oO][hH][nN]*'`. `git diff` : mêmes exclusions.
- Tout parcours de src/ teste `PAIE_NAME (/i) || /(^|\/)lohn/i` AVANT toute lecture. Aucune garde de paie affaiblie (une regex plus stricte est acceptée). Migrations lohn exclues par leur nom. Bancs de paie jamais lancés (lauf4/gs0-d2-l-homme-nomme…, lauf4/anc-decision-c-ankerquelle-testid).
- **Tout banc tourne sous le surveillant de paie** `paie-garde.wache.mjs` (branche `reprise/c-paie-scripts-1219` ; `node --import <chemin>/paie-garde.wache.mjs node_modules/.bin/vitest run <fichier> --maxWorkers=1`). JAMAIS de banc hors surveillant.
- Un banc qui importe la paie en passant : **attrape PAR NOM** (vi.mock / plugin vite qui sert un module généré) dont les noms d'exports sont tirés des IMPORTEURS hors paie, jamais du fichier de paie ; fonctions de liste → `[]`. Outil commun : `reprise/paie-attrappe-1219`. Ce qui ne se charge pas ainsi = **NON PROUVÉ**, on le dit, on ne contourne pas.
**Écran**
- Jamais de montant de paie ; jamais de motif d'absence (seulement « Abwesend ») ; jamais de ville pour un MA sauf le lieu de SA Schicht ; aucun id technique visible (« eine Person », « ein Fahrzeug », « eine Baustelle ») ; aucun code technique en texte.
- Un MA ne voit que lui-même, se voit « Du », n'a pas de Planspiel. Les 15 profils BUERO voient les vrais noms.
- **Rien d'inventé en prod** : « nicht gelesen » au lieu de 0 ; jamais de données de démo, même marquées. En attente d'une décision humaine (prix…) : « nicht gemessen ».
- Aucun écran concept:v2_* AN sans concept:v2_echte_daten_1217 AN.
**Clés**
- Toute nouveauté derrière une clé **AUS** neuve avec sa fiche `docs/schalter/<clé>.md` (Profil en allemand, Rückweg, « Empfehlung: an », « Lohn/Projekte : manuell, auf Wunsch des Chefs », Standardwerte). Clé AUS = app identique à l'octet, PROUVÉ par un banc + contre-épreuve. CSS partagé sous clé.
- Fichiers générés seulement par leur script (fichenIndex.json, schalterManifest.json, planspiel.gen.js, registre…) — utiliser les **scripts gardés de C** (`reprise/c-paie-scripts-1219`, avec leurs `.gesperrt.json`), `--pruefen` = 0.
- Restent OFF : paie, Projekte, écrans R3, modi, szenarien, steuerung/Pilot, krise, vergleich, stadt, events_factures, fristen_fragil. Jamais à « an » : dokumente:blob, kv.spiegel_fehler_alarm, fix:ma_suche_ersatz_1218.
- Migration : écrite seulement, avec son inverse, ajoutée à la liste NACH de `src/modules/tagesbericht/__tests__/vertretung-pglite.test.js`, signalée dans le rendu. JAMAIS appliquée.
**Fichiers épinglés (0 ligne ajoutée)** : App.jsx, AssistentFrage, ZwillingModulBand, MeinZwilling.jsx, LeitstandPremium, planZwilling, NetzCockpit, KraftstoffLeitstand, PlanspielTor ; src/styles.js figé à l'octet. Voie : code dans un fichier voisin.
**Interface** : pas de `<select>` ; pas de px (sauf 1px) ; « Std. » jamais « h » ; dates TT.MM.JJJJ ; tailles var(--fs-*) ; **aucun lookbehind** `(?<!`/`(?<=` dans src.
**Interdits fixes** : comptes Ali Busmaa et Mohamed Zakhnini ; outils Offenbach ; Projekte non automatisés ; clés de banc et clés verrouillées (tagesbericht:datenschutz, aufbewahrung_loeschen, netz:testmodus_1201, netz:qe_saisie_1202).
**Git** : jamais `git add -A` / `git add .` ; pas de stash, pas de --no-verify, pas de force-push, pas de PR, pas de réécriture.
**Tests** : chaque fichier seul, `--maxWorkers=1`, **TZ=UTC ET TZ=Europe/Berlin**, sous surveillant ; `grep -E 'failed|skipped'` vide ; planspiel-1215-sicherheit ≈ 25 min/fuseau (timeout 3600).
**Build factice** : `F=https://faux.supabase.co; env $(env | grep -oE '^VITE_SUPABASE_[A-Z_]+' | sed "s#\$#=$F#") VITE_SUPABASE_URL=$F VITE_SUPABASE_KEY=$F npx vite build` puis `grep -rhoE 'https://[a-z]{20}\.supabase\.co' dist --exclude='*[lL][oO][hH][nN]*' | sort -u | wc -l` = 0.
**Secrets / heure** : ne jamais afficher env ni clés ; ne jamais toucher `.env.staging.users` ; l'heure avec `date -u` ; n'écris jamais une sortie de commande non exécutée.

## RAPPEL PAIE (11:40Z, après 2 incidents)
- Jamais `grep … supabase/migrations/*.sql` ni un glob qui inclut des fichiers *lohn* : le filtre `grep -v lohn` APRÈS ne protège pas, le fichier est déjà lu. Exclure PAR LE NOM avant la lecture (git grep avec les pathspecs d'exclusion, ou liste de fichiers filtrée par /lohn/i puis lecture).
- Avant toute commande avec une variable d'exclusion : vérifier qu'elle n'est pas vide (`[ -n "$EXCL" ] || exit 1`).
- Ordre COORD2 n°8 : la mise en production passe avant tout — aucun nouveau lot de concept tant que le retard n'est pas à 0.
- (COORD2 11:42Z) pathspec OBLIGATOIRE pour tout git grep/ls-tree/diff/parcours : ':(exclude,icase,glob)**/lohn*' ':(exclude,icase,glob)**/lohn*/**' ':(exclude,icase,glob)**/lohn/**' ':(exclude)src/modules/lohn' ':!src/lib/woche.js' ; dist : --exclude='*[lL][oO][hH][nN]*'. Bouchon : une constante (MAJUSCULES) ou un export itéré → [].

## 12:06Z — PATHSPEC PAIE CORRIGÉE (COORD2, remplace celle de 11:42Z) — OBLIGATOIRE
- Tout git grep / ls-tree / diff / parcours : ':(exclude,icase,glob)**/*lohn*' ':(exclude,icase,glob)**/*lohn*/**' ':(exclude)src/modules/lohn' ':!src/lib/woche.js'
- Grep de CONTENU, ajouter : ':(exclude,glob)**/AbwesenheitenView.jsx' ':(exclude,glob)**/vertretungQuelle.js' ':(exclude,glob)**/maLohnSicht.js' ':(exclude,glob)**/lohnPruefung.js'
- L'ancienne (**/lohn*) laissait passer les noms où lohn est au MILIEU (ex. src/__tests__/app-audit-lohn-1128/, migrations …_lohn_rollen.sql). Parcours node : tester /lohn/i sur le CHEMIN ENTIER (pas seulement le début du nom) AVANT de lire.
- INTERDIT jusqu'à correction par C : scripts/messung-schalter-manifest.mjs (schluesselSammeln lit les migrations *…lohn…*.sql).
- Décision COORD2 11:53Z (voie a étendue) : le build vite et la boot-bank (scripts/r33/boot-bank) peuvent CHARGER les modules de paie par le chargeur, sous la wache de C en PAIE_GARDE_MODUS=laden ; 0 lecture explicite, aucune sortie de paie affichée/journalisée/assertée.
- Ordre n°12 : CONCEPT DÉGELÉ. Chaque lot : clé AUS neuve + fiche, octet AUS prouvé, « nicht gelesen », MA = « Du », migrations ÉCRITES seulement. SZENARIEN/STEUERUNG/KRISE « echt » : données réelles seulement, sous clé neuve AUS ; les clés d'exercice R3 restent éteintes. Prix : « Preis nicht festgelegt », jamais inventé.
- 12:00Z COORD3 — INTERDITS jusqu'au sha corrigé de C : scripts/messung-schalter-manifest.mjs ET tout ce qui importe schluesselSammeln/manifestBauen (ex. scripts/quellen-1218/null-statt-0.mjs), ainsi que les patches pruefen.mjs --alle (fp-02p). schalterManifest.json n'est donc PAS régénéré : un lot avec une clé neuve est poussé sans le régénérer, et la mention « manifest à régénérer (script C) » figure dans le PRÊT. fichenIndex : seulement par scripts/zwilling-fichen-index.mjs (--pruefen), qui n'appelle pas le manifeste.
- 12:11Z COORD3 — INTERDIT AUSSI jusqu'au sha corrigé de C : scripts/zwilling-fichen-index.mjs (NIE_LESEN = /^lohn/i l.17 : ouvre 14 fiches docs/schalter avec « lohn » au MILIEU du nom). fichenIndex.json n'est donc PLUS régénéré non plus : un lot avec une fiche neuve est poussé avec « fichenIndex ET schalterManifest à régénérer (scripts C) » dans le PRÊT. En cas de conflit sur ces 2 fichiers générés, prendre la version de la base (tête de l'essai). Tout autre script « gardé » : vérifier SA garde (lohn n'importe où, /i, sur le chemin entier) AVANT de le lancer ; dans le doute, ne pas le lancer et me le dire.
- 12:13Z COORD3 — PGlite : en attendant la décision de COORD2, AUCUN NOUVEAU banc PGlite (mondes _welt.js / _pglite-dekor.js / weltAufbauen, qui APPLIQUENT les 79 migrations « …lohn… »). On ne relance que les bancs PGlite des lots déjà en relecture ou en train (K-REVUE, K-TRAIN). Un lot concept qui aurait besoin de PGlite : partie PGlite = NON PROUVÉ, banc statique du SQL à la place.

## 12:38Z — ordre n°17 (COORD2)
- PROD = 2673b4212e. Les hotfix prod fusionnent 2673b4212e (merge), puis un nouveau PRÊT.
- Une seule clé Bestand : fix:bestand_ungelesen_1219. concept:v2_bestand_ungelesen_1219 disparaît.
- PGlite : décision c. AUCUN banc PGlite ; à la place, un banc STATIQUE du SQL ; sans banc statique → NON PROUVÉ.
- fichenIndex / schalterManifest : = base dans chaque lot ; régénérés UNE fois au train par K-TRAIN, avec les scripts corrigés de C. Dans plan.js, on garde toutes les lignes.
- ABANDON : c3/rebase-planspiel-ouverture-2-1219, c3/rebase-p-planspiel-blatt-layout-1219 (doublons de P).
- mz/01 : refait HORS épinglé, sinon NON FAIT avec la raison.
- Bancs : jamais de BASIS figé (sha) pour un banc « fichiers modifiés » ; vérifier seulement les fichiers du lot et une liste fermée des importeurs (décision COORD3 12:43Z).

## 13:08Z — WACHE STRICTE OBLIGATOIRE (décision COORD3, en attendant le correctif de C)
- scripts/paie-garde.mjs (LOHN_SEGMENT /(^|\/)lohn/i, gardeFsStreng, PAIE_NAME) ne voit « lohn » qu'en DÉBUT de segment. 3 fichiers d'app sous src ont « lohn » au milieu de leur chemin.
- Tout banc se lance sous une COPIE LOCALE (scratchpad, jamais commitée) de scripts/paie-garde.wache.mjs, dont la seule différence est le refus `istPaie(p) || /lohn/i.test(p)` sur le chemin ENTIER normalisé, AVANT toute lecture. Avant usage : preuve qu'elle refuse le nom fabriqué src/a/bLohnC.js.
- Banc VERT sous la wache stricte = prouvé. Banc refusé par elle = NON PROUVÉ (garde ancrée).
- Tout « 0 paie » obtenu sous la wache ancrée seule ne vaut que pour les noms qui COMMENCENT par lohn.

## 13:13Z — ATTRAPE DE PAIE INTERDITE (suite de la wache stricte)
- `scripts/paie-attrappe/noms.mjs` (paieNamen, chargée par `--config scripts/paie-attrappe/vitest.config.mjs`) lit le contenu des fichiers src qui ont « lohn » au MILIEU du nom (son istPaie est ancré au début).
- INTERDIT de lancer un banc avec cette config. Bancs = wache stricte locale, sans config attrape.
- Un banc qui exige l'attrape = NON PROUVÉ. Les passes faites avec elle sont à déclarer à COORD3.
- BESOIN à COORD2/C : corriger istPaie dans noms.mjs (/lohn/i sur le chemin entier).

## 13:18Z — WACHE STRICTE : 2 FAUX POSITIFS, LISTE FERMÉE PAR CHEMIN EXACT
- /lohn/i prend « digita-l-Ohne » et « signa-l-Ohne » (constat A6, par le nom seul). Ces 2 fichiers ne sont PAS de la paie.
- Dans ta copie stricte, ajoute une liste fermée d'exceptions par CHEMIN EXACT (égalité de la chaîne normalisée, relative à la racine du dépôt, casse comprise) :
  - src/modules/ln/digitalOhneDokument.js
  - src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js
- Rien d'autre : pas de regex /lohn(?!e)/, pas de préfixe, pas de dossier. Tout autre chemin qui contient /lohn/i reste refusé.
- Preuve avant usage : src/a/bLohnC.js refusé ; src/modules/ln/xdigitalOhneDokument.js refusé ; les 2 chemins exacts lus.
- Les bancs refusés SEULEMENT sur l'un de ces 2 fichiers sont à relancer ; le nouveau résultat compte.

## 13:20Z — REFUS VENANT DE indexBauen (plugin commun de C)
- scripts/paie-garde.vite.mjs `indexBauen` (chargé par vite.config.js) scanne src et fait readFileSync sur les fichiers « …lohn… » au milieu du nom (son istPaie est ancré) ; l'erreur est avalée. Sous la wache stricte, ces lectures sont refusées.
- Un refus qui vient SEULEMENT de indexBauen, avalé, ne rend pas le banc NON PROUVÉ, À CONDITION que la pile du journal de refus le prouve pour CHAQUE refus. Tout autre refus → NON PROUVÉ.
- Compte et origine des refus à donner dans chaque rendu. BESOIN à C : `if (istPaie(p) || /lohn/i.test(p)) continue;` avant readFileSync.

## 13:22Z — COMPTER LES REFUS DE TOUS LES PROCESSUS (constat A9)
- Un compteur tenu en mémoire et affiché à l'exit du processus principal ne voit PAS les refus des workers vitest.
- Chaque refus est écrit SUR-LE-CHAMP dans un journal (fichier du scratchpad : heure, pid, chemin, pile), quel que soit le processus. Le compte du rendu se lit dans ce journal.
- Preuve avant usage : une sonde lit src/a/bLohnC.js DANS un worker vitest → le refus apparaît dans le journal avec le pid du worker.

## 13:27Z — ATTRAPE AUSSI SANS --config (constat K-TRAIN + A6)
- Des bancs importent eux-mêmes scripts/paie-attrappe/* (ex. dossier-warum-parcours-1219-chromium : buendeln → vite-plugin.mjs → noms.mjs). Ils tombent sous la règle 13:13Z, même sans --config : NON PROUVÉ, retirés de la suite.
- Avant de lancer un banc : `git grep -l 'paie-attrappe' -- <le banc>` ; s'il sort → ne pas lancer.

## 13:58Z — BANCS QUI LANCENT EUX-MÊMES UN SCRIPT INTERDIT (constat K-ROUGES-C-SUITE)
- Des bancs lancent eux-mêmes `messung-schalter-manifest --pruefen` ou `zwilling-fichen-index --pruefen` (ex. chiffres-einsatz, einsatz-ruhig, gewohnheit-ruhig, hotfix-wochenplan, uhrzeit-lesen 1215). Ils sont interdits comme les scripts (règle 12:00Z).
- Avant de lancer un banc : `git grep -nE 'messung-schalter-manifest|zwilling-fichen-index|pruefen\.mjs.*--alle|welt\.mjs|paie-attrappe' -- <banc>` doit être vide. Sinon : NON PROUVÉ, non lancé.

## 14:17Z — ordre n°27 de COORD2 : garde paie élargie (reprise/c-paie-scripts-1219e @2c01fd6ff6)
- Dans 2c01fd6ff6, /lohn/i porte sur le CHEMIN ENTIER partout : wache, gardeFs, gardeFsStreng, gardeKind, indexBauen, hooks, noms.mjs, graphe.mjs. Exceptions par chemin exact : les 2 de la règle 13:18Z.
- `zwilling-fichen-index.mjs` et `messung-schalter-manifest.mjs` sont AUTORISÉS dans CETTE version SEULEMENT : sur 2c01fd6ff6 ou une branche qui la contient (`git merge-base --is-ancestor 2c01fd6ff6 HEAD`), et sous le surveillant de cette version. Ailleurs, ils restent interdits, et le grep de la règle 13:58Z s'applique toujours.
- Toujours interdits : `scripts/lib/paie-pfad.mjs` (18 outils), `localize-dates.cjs`, `welt.mjs`, `pruefen.mjs --alle`.
- fichenIndex et schalterManifest : quand la branche contient 2c01fd6ff6, on les régénère avec ces scripts (commit à part, --pruefen vert) au lieu de faire « l'union à la main ». Sinon, rien ne change : « à régénérer (scripts C) ».
- Nouveaux NON PROUVÉ (paie) : sicht-1218 l.245, v10.be-sitzung ④, seiten-abdeckung, l8-v2-austritt, c50-urlaubsabgeltung.

## 14:20Z — build factice : grep des hôtes et comparaison de dist
- Les morceaux de dist issus des fichiers paie sans « lohn » dans leur nom (AbwesenheitenView, vertretungQuelle, lohnPruefung, maLohnSicht, woche) ne doivent être ni lus ni comparés octet pour octet. Exclusions obligatoires : `--exclude='*[lL][oO][hH][nN]*' --exclude='AbwesenheitenView*' --exclude='vertretungQuelle*' --exclude='maLohnSicht*' --exclude='woche*'`. Pour ces morceaux, on compare seulement le nom et la taille. (Constaté par K-MZ-CHUNKS : la commande commune les lisait, sans rien afficher.)

## 14:36Z — complément de l'ordre n°27 (COORD2 14:28Z / 14:35Z)
- La tête FINALE de la garde paie est reprise/c-paie-scripts-1219e @41fac37b44. Les scripts autorisés (zwilling-fichen-index, messung-schalter-manifest, paie-pfad.mjs, localize-dates.cjs) le sont SEULEMENT sur une branche qui contient 41fac37b44, ou dans l'essai de552e4534 ou plus récent quand COORD2 l'indique, et sous le surveillant de cette version.
- **welt.mjs reste INTERDIT** (NON PROUVÉ), tout comme `pruefen.mjs --alle`.
- Ailleurs, rien ne change : les règles 13:58Z et 14:17Z s'appliquent.
- La liste complète des NON PROUVÉ de C2 est dans docs/plan-1217/etat/C2-ETAT-1219e.md, sur reprise/c-paie-scripts-1219e.

## 14:49Z — ordre n°29 : commande du build factice (elle REMPLACE celle de 14:20Z)
```
X="--exclude=*[lL][oO][hH][nN]* --exclude=*[aA]bwesenheit* --exclude=*[vV]ertretungQuelle* --exclude=*[wW]oche*"
grep -rhoE 'https://[a-z]{20}\.supabase\.co' $X dist | sort -u | wc -l   # = 0
grep -rlE '\(\?<[=!]' $X dist | wc -l                                  # = 0
```
Toute autre comparaison de dist exclut ces mêmes morceaux AVANT la lecture. Pour eux, on compare seulement le nom et la taille.

## 18:16Z — ordre n°41 de COORD2 (18:15Z) : BANK_AUSSCHLUSS et garde readdir OBLIGATOIRES
- Tout lancement vitest porte `BANK_AUSSCHLUSS='**/*[lL][oO][hH][nN]*/**,**/*[lL][oO][hH][nN]*'` (exclusion du scan, déjà lue par vite.config.js). Un banc lancé sans elle ne vaut rien : à relancer.
- La wache stricte locale refuse `istPaie(p) || /lohn/i` sur le chemin ENTIER aussi pour readdir et opendir (sync, callback, promises), pas seulement readFile/open. Preuve avant usage : elle refuse src/a/bLohnC.js ET un readdir sur un dossier fabriqué dont le nom contient « lohn ».
- PROD = 3cda39bbc9 (selbst-lesen). Base de tout hotfix suivant : 3cda39bbc9, par fusion EN AVANT (jamais de rebase).

## 18:33Z — précision de la garde readdir (n°41) : REFUSER, jamais FILTRER
- La wache REFUSE (exception + ligne de journal chemin + pile) readdir/opendir (sync, callback, promises) quand le chemin du DOSSIER lu contient « lohn » (toute casse) ou est un chemin de paie. Elle refuse aussi toute lecture de fichier de paie (règle 13:08Z).
- Lister un dossier NEUTRE qui contient des noms de paie est permis : ce sont des noms, pas du contenu. La wache ne FILTRE PAS les entrées. Une wache qui retire les noms de paie d'une liste cache un banc qui, sans elle, entrerait dans la paie ou la lirait : elle ne prouve rien.
- Un refus readdir/opendir qui ne vient pas d'indexBauen (pile à l'appui) = NON PROUVÉ, comme un refus de lecture.
- Bancs lancés avec une wache qui filtrait les entrées : à relancer avec la wache qui refuse.

## 19:10Z — ordre n°46 de COORD2 (19:12Z) : AUCUN chargement de PGlite dans un banc
- Rappel : aucun banc PGlite, jamais, parce qu'il applique les migrations lohn. On utilise un banc SQL statique (décision c), sinon le verdict est NON PROUVÉ.
- Pour tout NOUVEAU lancement, la wache stricte locale REFUSE le chargement de `@electric-sql/pglite` : exception + ligne de journal (spécifieur ou chemin, et pile ; jamais de contenu). Elle refuse à 2 niveaux :
  - (1) résolution du module : spécifieur `@electric-sql/pglite` ou `@electric-sql/pglite/…` ;
  - (2) toute lecture ou ouverture d'un chemin qui contient `node_modules/@electric-sql/pglite` (wasm, data).
  - Preuve avant usage : un `import("@electric-sql/pglite")` est refusé, et un import neutre passe (témoin).
- Le pré-grep 13:58Z porte déjà `pglite|_welt`. La wache couvre en plus les imports INDIRECTS (une aide qui charge PGlite).
- Un refus PGlite pendant un banc : ce banc est NON PROUVÉ, et on le déclare à COORD3.
- La garde COMMUNE du dépôt reçoit le même refus, avec contre-épreuve : lot K-GARDE-ABS, n°46.

## 19:24Z — ordre n°47 (ORDRE DU CHEF, via COORD2 19:25Z) : nos façons de travailler
- PRÊT : seule une ligne de PRETS.md compte. C'est COORD3 qui l'écrit, après le RELU-OK. Une fenêtre n'écrit jamais « PRÊT » ailleurs que dans son message à COORD3.
- Une branche qui avance après son PRÊT doit avoir une NOUVELLE ligne PRÊT, avec le nouveau sha. Envoie toujours le sha EXACT poussé, vérifié par ls-remote.
- BASE : un lot NEUF pour le train part de l'essai ACTUEL, celui que donne `git ls-remote origin reprise/pose-1218-n-essai`, aujourd'hui 8246c9bf7d. Un HOTFIX PROD part de la prod de la 1re ligne de PROD-SHA, aujourd'hui 3cda39bbc9, et la CONTIENT. Pour un correctif en avant d'un lot déjà dans le train, COORD3 te dit la base.
- Avant chaque fusion ou pose : relire les ordres reçus et faire ls-remote. En cas de doute, demande à COORD3 ; ne devine pas.
- PAIE : la pathspec 12:06Z est OBLIGATOIRE dans TOUT grep, même limité à un seul fichier ou à un seul dossier (`git grep … -- <chemin> ':(exclude,icase,glob)**/*lohn*' ':(exclude,icase,glob)**/*lohn*/**' ':(exclude)src/modules/lohn' ':!src/lib/woche.js'`). Un grep de CONTENU ajoute aussi `':!**/AbwesenheitenView.jsx' ':!**/vertretungQuelle.js' ':!**/maLohnSicht.js' ':!**/lohnPruefung.js'`. Un grep non-git (grep -r) porte les --exclude de la règle 14:49Z. Le pré-grep 13:58Z d'un banc porte aussi cette pathspec.
- Vérifier qu'une fusion n'a laissé aucun conflit : `git diff --name-only --diff-filter=U` (des noms seulement), et un `git grep '^<<<<<<< '` limité aux dossiers TOUCHÉS, avec la pathspec. Jamais un grep sur tout l'arbre.
- La wache de chaque lancement refuse readdir/opendir « lohn » ET PGlite (n°41, 18:33Z, n°46). L'objectif est ZÉRO déclaration ; une déclaration reste obligatoire si un écart arrive.
- Un outil ou un banc qui ne trouve rien l'ÉCRIT (« 0 trouvé ») au lieu de se taire.
- lot_fini : la fenêtre peut le lancer en local pour se contrôler, mais NE POUSSE JAMAIS la ligne. COORD3 le relance sur le sha du PRÊT et écrit la ligne au FILE-PROD.

## 19:43Z — ordre n°48 de COORD2 (19:40Z) : NOUVELLE PROD 457ea034de + décision PGlite
- PROD = 457ea034de (CSS feinschliff, clé css:v2_feinschliff_1219 AN). Un HOTFIX PROD part de 457ea034de et la CONTIENT, par fusion EN AVANT.
- PGlite : les 1 651 bancs qui chargent PGlite sortent de la suite par défaut, par une liste d'exclusion versionnée. Ils sont comptés à part, « NON PROUVÉ (PGlite) ». La garde les refuse toujours si on les lance. Lot K-GARDE-ABS : c3/pglite-ausschluss-1219.
- 19:45Z, précision n°46 : un banc ne dépend JAMAIS du LISTAGE (readdir/opendir, rmSync récursif) d'un dossier dont le chemin contient « node_modules/@electric-sql/pglite », même fictif. Pour effacer, il supprime ses entrées CONNUES (unlink, puis rmdir non récursif). Une wache plus stricte, qui refuse aussi ce listage, est permise.

## RÈGLE PATHSPEC (C3, 20:30Z ; publiée d'abord sous le nom « n°50 ») — PATHSPEC : le positif ne doit JAMAIS avoir de préfixe de dossier
- git 2.43.0 compare les EXCLUSIONS après avoir retiré le préfixe de dossier commun des positifs. Avec 'src/…', 'scripts/**', 'docs/schalter' ou 'src/**/__tests__/**', la pathspec 12:06Z laisse passer des dizaines de fichiers de paie (mesuré : 30 à 119).
- POSITIFS PERMIS avec la pathspec : « . », aucun positif, un nom de 1er niveau SANS « / » (src, scripts, supabase, docs), plusieurs noms de 1er niveau DIFFÉRENTS, ou un chemin de fichier EXACT non paie.
- Pour viser un sous-dossier : positif de 1er niveau ('src'), puis filtre des NOMS en sortie (ex. `| grep '^src/x/'`). Jamais l'inverse.
- AVANT tout grep, diff, log -p ou show de contenu avec un positif nouveau, prouve-le en COMPTE SEUL :
  `git ls-files -- <positifs> <pathspec> | grep -ciE 'lohn|AbwesenheitenView|vertretungQuelle'` = 0
  Ne jamais afficher les noms. Si ce n'est pas 0 → la commande est interdite.
- lot_fini.py : n'en lance AUCUN, même local, jusqu'à nouvel ordre. Sa ligne 135 lit les fiches docs/schalter/lohn-*. C3 lance une copie corrigée.
- À DÉCLARER : toute commande passée depuis ce matin avec un positif à préfixe de dossier ET la pathspec. Elle a pu lire des fichiers de paie. Donne la commande et ce qui a été affiché. Ne la relance PAS pour vérifier.

## RÈGLE SERVEUR (C3, 20:55Z) — JAMAIS de serveur de l'app piloté par un navigateur
- INTERDIT : vite dev, vite preview, serve ou tout serveur qui sert l'app ou dist/ à un navigateur (Playwright, Chromium). Le serveur LIT et SERT les modules de paie que l'app importe (App.jsx) ; dist/ contient des chunks *Lohn*.
- CORRIGÉ 20:59Z : le bouchon paieBouchonVite EXISTE. Il est dans scripts/paie-garde.vite.mjs, sur l'essai 8246c9bf7d et le train 5, pas sur la prod 457ea034de. Mais il est fait pour vitest seulement (« jamais au build »), et vite.config.js ne l'utilise pas pour un serveur. Donc AUCUNE exception, même avec ce bouchon, tant que COORD2 n'a pas validé un montage PROUVÉ : serveur sous la wache stricte + bouchon + journal 0 refus + preuve qu'aucun fichier de paie n'est lu ni servi. (Ma 1re version disait « 0 trouvé dans l'arbre » : je ne l'avais pas vérifié moi-même. Erreur de C3, déclarée.)
- Rendu permis : le harnais setContent des bancs Chromium. Vraies feuilles CSS lues par chemin EXACT non paie, DOM synthétique, http(s) aborté, sous la wache stricte, aucune page de l'app, aucune capture d'écran de l'app.
- Captures permises : seulement du harnais (DOM synthétique), jamais de l'app servie. Une capture faite sur un serveur de l'app n'est ni poussée, ni rouverte : elle est effacée par son chemin, sans la regarder.
- Un outil qui pilote l'app servie (ex. jinventar.mjs) REFUSE de démarrer (exit 2), avec un avertissement en tête.
- Si l'ordre exige « l'app complète » : NON PROUVÉ, déclaré. Proposer le harnais.
- Déclaration due par chaque fenêtre : tout serveur de l'app lancé aujourd'hui (heure, sous wache ou non, écrans visités, captures).

## RÈGLE SERVEUR v2 (C3, 21:03Z) — REMPLACE la v1 (20:55Z, trop large)
La v1 interdisait tout serveur piloté par un navigateur. Elle aurait donc interdit 238 bancs du train 1e3318cb37 : ils créent leur serveur vite DANS le processus de banc, gardé par la wache (compté à 21:03Z, noms de bancs seulement, positif src scripts tests + pathspec à 8 entrées, preuve = 0). Le vrai danger est un serveur SANS wache, comme celui de K-CSS (17:21Z → 20:52Z).
1. INTERDIT : un serveur de l'app (vite dev, vite preview, serve, dist servi, tout serveur http qui sert src/ ou dist/) qui tourne HORS de la wache stricte.
2. INTERDIT tant que K-WACHE-FILS n'est pas livré : un serveur lancé dans un processus FILS (spawn ou exec de vite, npx, npm run dev/preview, node <script-serveur>). Le fils n'a pas la wache. Ce banc ou cet outil est NOMMÉ, jamais lancé.
3. PERMIS : le serveur créé DANS le processus gardé, c'est-à-dire createServer de vite appelé dans le fichier de banc et lancé par la commande standard « node --import <wache> node_modules/.bin/vitest run … ». Tout refus de la wache pendant ce banc → NON PROUVÉ, déclaré (chemin + pile, jamais de contenu).
4. CAPTURES de l'app : seulement par le harnais setContent ou un rendu statique (react-dom/server → fichier → file://, http(s) aborté), sous la wache.
   - Texte visible contrôlé : 0 montant, 0 motif d'absence, 0 id, 0 ville, rien de Planspiel pour un MA.
   - Une capture faite HORS wache n'est ni poussée ni rouverte : elle est effacée par son chemin.
5. paieBouchonVite (scripts/paie-garde.vite.mjs, essai et train 5) sert à vitest. L'utiliser pour un serveur de dev attend la décision de COORD2 (BESOIN de 20:59Z).

## RÈGLE SERVEUR v3 = ordre n°52 de COORD2 (21:15Z, pour TOUS les comptes ; publiée par C3 à 21:10Z) — REMPLACE la v2 de C3 ; + RÈGLE HEREDOC
1. Jamais de serveur de l'app (vite dev, vite preview, serve, dist servi) piloté par un navigateur, SAUF avec paieBouchonVite monté + la wache stricte, ET une contre-épreuve avant usage : une requête d'un module de paie renvoie le BOUCHON, pas le fichier.
   - Sinon : harnais setContent (DOM synthétique) ou rendu statique (react-dom/server → fichier → file://), avec http(s) aborté.
   - Conséquence pour les bancs qui créent un serveur vite (238 sur le train 5) : chacun doit monter le bouchon (config du dépôt) ; la contre-épreuve est faite une fois, puis gardée par un banc. Un banc sans bouchon est NOMMÉ et sort de la suite. Lot K-SERVEUR-BOUCHON.
2. Un serveur lancé dans un processus FILS (spawn de vite, npx, npm run dev) n'a pas la wache : interdit (lot K-WACHE-FILS).
3. Captures : texte visible contrôlé. Une capture faite hors de ces règles n'est ni poussée ni rouverte : elle est effacée par son chemin.
4. HEREDOC : toujours <<'EOF' (entre guillemets) pour écrire au bus ou dans un fichier. Jamais d'accent grave exécutable dans un texte. Origine : l'incident C3 de 20:55Z.

## PRÉCISION RÈGLE SERVEUR v3 (C3, 21:28Z, soumise à COORD2)
- La v3 couvre AUSSI un serveur créé DANS un banc qui sert du code de l'app à un navigateur : vite createServer, http(s).createServer, serverStarten*, morceaux assemblés par buendeln.
- Sans paieBouchonVite monté + contre-épreuve faite avant usage : ce banc NE SE LANCE PAS. Résultat = NON PROUVÉ, déclaré.
- Sur une base PROD (hotfix), paieBouchonVite n'existe pas : aucun banc-serveur piloté par un navigateur ; harnais setContent, rendu statique ou jsdom seulement.
- Déclare tout lancement d'un tel banc fait depuis 21:14Z : nom du banc, heures.
- Ne sont PAS touchés : harnais setContent, rendu statique (file://, http(s) aborté), jsdom, et un serveur de banc qui ne sert aucun code de l'app à un navigateur (par exemple une fausse API appelée par fetch dans Node).
- Classement des bancs-serveurs et pose du bouchon : lot K-SERVEUR-BOUCHON.

## RÈGLE NATIF (C3, 21:37Z, plus stricte, soumise à COORD2)
- Constat K-WACHE-FILS (21:33Z) : esbuild (Go), rolldown (Rust, le bundler de vite 8.1.4) et rollup lisent les sources EUX-MÊMES, hors de Node fs. La wache ne voit pas ces lectures, et NODE_OPTIONS ne les suit pas.
- Un banc, ou un script lancé par un banc, qui assemble en natif (esbuild.build / context / buildSync, rolldown, rollup, vite build, « npx vite build », « npm run build », buendeln) NE SE LANCE PAS, sauf si :
  (i) la garde native (lot K-NATIF-GARDE, en cours) est montée et contre-éprouvée ;
  (ii) ou la fermeture d'imports des entrées assemblées est prouvée SANS module de paie : compte par le NOM = 0, traversée faite en Node sous la wache, test du nom AVANT toute lecture.
  Sinon : NON PROUVÉ, déclaré.
- Pré-grep en plus avant chaque banc : git grep -nE 'esbuild|rolldown|rollup|vite build|npm run build|buendeln' -- <fichier de banc EXACT> <pathspec>. Une ligne qui sort : vérifie (i) ou (ii) avant de lancer.
- ÉLARGI à 22:18Z (C3, trous trouvés par K-NATIF-GARDE : « import { build } from "vite" » puis build(...) ; le CLI node_modules/vite/bin/vite.js lancé avec « build ») : le pré-grep NATIF devient
  git grep -nE 'esbuild|rolldown|rollup|vite build|npm run build|buendeln|from .vite[^a-z]|require\(.vite[^a-z]|vite/bin|vite\.js' -- <fichier de banc EXACT> <pathspec>
  (le point remplace le guillemet ouvrant ; « [^a-z] » exige un non-lettre juste après « vite », donc « vitest » NE sort PAS). Une ligne qui sort : vérifie (i) ou (ii) avant de lancer.
  CORRIGÉ à 22:22Z : le motif publié à 22:18Z (« from .vite. » et « require\(.vite.\) ») prenait aussi « from "vitest" », donc TOUT banc vitest sortait (faux positif, relevé par K-REVUE-5). Testé : vitest → 0 ; import ou require de vite, sous-chemin vite/…, CLI vite/bin/vite.js → 1 ; vite.config.js → 0.
  AJOUTÉ à 22:26Z (relecture K-REVUE-3 : deno et bun assemblent en natif, et la garde ne les couvre PAS) : on ajoute « |deno (bundle|compile)|bun (build|run) » à la fin du motif. Motif complet :
  git grep -nE 'esbuild|rolldown|rollup|vite build|npm run build|buendeln|from .vite[^a-z]|require\(.vite[^a-z]|vite/bin|vite\.js|deno (bundle|compile)|bun (build|run)' -- <fichier de banc EXACT> <pathspec>
  Un banc qui lance deno ou bun pour assembler ne tourne que sous (ii), la fermeture prouvée sans paie ; la garde native (i) ne vaut PAS pour eux.
  AJOUTÉ à 22:31Z (relecture K-REVUE-3 : import dynamique de vite, createBuilder, CLI « .bin/vite ») : motif complet
  git grep -nE 'esbuild|rolldown|rollup|vite build|npm run build|buendeln|from .vite[^a-z]|require\(.vite[^a-z]|import\(.vite[^a-z]|createBuilder|bin/vite|vite\.js|deno (bundle|compile)|bun (build|run)' -- <fichier de banc EXACT> <pathspec>
  Testé : import("vite") 1, createBuilder 1, node_modules/.bin/vite 1, createServer de vite 1 ; vitest (import ou import()) 0.
- SERVEUR DE DEV VITE = LECTURE NATIVE (22:31Z, D4 de K-REVUE-3, prouvé sur du synthétique par strace) : au démarrage, le serveur de dev de vite (createServer, vite dev) SCANNE les dépendances par « rolldown/experimental » (scan), EN NATIF, à partir de optimizeDeps.entries. Le vite.config.js du dépôt a entries: ['index.html'] = TOUTE l'app, paie comprise. paieBouchonVite (un greffon) N'ARRÊTE PAS ce scan, et la wache ne le voit pas.
  Donc : un banc qui crée un serveur vite ne tourne QUE si sa config EFFECTIVE fixe optimizeDeps: { noDiscovery: true, entries: [], include: [] } (à vérifier dans la config résolue, pas seulement dans le texte ; précision 22:47Z : le vite.config.js du dépôt ajoute include [react, react-dom, +2], et vite 8.1.4 n’éteint l’optimiseur que si noDiscovery ET include vide : isDepOptimizationDisabled, vu par K-SERVEUR-BOUCHON et K-REVUE-4), ou si la garde native refuse le scan (après correction de K-NATIF-GARDE). Sinon : NON PROUVÉ, déclaré. La classe A de la liste serveur (« bouchon monté ») n'est PAS sûre pour autant : elle passe sous cette règle.
  Déclare tout banc à serveur vite lancé aujourd'hui sans noDiscovery (nom, heure, fenêtre).
  PRÉCISION 22:59Z (D5 de K-REVUE-3) : le verdict « ii-0 » de l'outil natif (natif-ausschluss) NE VAUT PAS pour un banc à serveur vite. Sur 144 bancs ii-0, 131 créent un serveur vite (root = dépôt), et 101 imposent même noDiscovery: false : leur scan lit toute l'app en natif. Un banc de la classe A de la liste serveur (docs/c3/serveur-bouchon-1219-bancs.txt), ou dont un site ou une aide appelle createServer, ne tourne pas, quel que soit le verdict de l'outil, sauf sous la règle ci-dessus. Une suite complète (vitest run sans fichier) doit exclure ces bancs PAR LEUR NOM : le pré-grep sur le seul fichier de banc en laisse passer (12 sur le train 5 1c04d428d7, dont 3 que l'outil ne voit pas du tout). Liste des noms SUR LE BUS (23:02Z) : docs/plan-1217/compte3/BANCS-SERVEUR-VITE-1219.txt (classes A, B, C, D, D5 ; section UNION = 332 noms à exclure).
- CONTRE-ÉPREUVES (22:31Z, déclaration D-moi de K-REVUE-2) : une contre-épreuve qui retire une pathspec ou une garde de processus se lance SOUS bank-wache (qui refuse le processus), jamais sous la seule copie stricte.
- Le pré-grep ne voit que le fichier du banc. Les aides qu'il importe ou lance (fichier voisin, chemin écrit en texte) passent AUSSI au pré-grep, par leur chemin EXACT, après le test du nom (aucune aide de paie). Un chemin calculé qu'on ne peut pas suivre : le banc ne tourne que sous la garde native (i), sinon NON PROUVÉ.
- Quand la garde native sera fusionnée : un banc qui atteint la paie par le NOM est refusé par elle → NON PROUVÉ (paie). Le mode « bouchon » (NATIF_MODUS=bouchon, lot c3/natif-bouchon-1219) ne s'emploie qu'après son RELU-OK et la décision de COORD2.
- En mode bouchon (22:26Z, avis K-REVUE-3) : un banc VERT ne prouve rien sur un chemin qui touche la paie. Pour ces chemins, le résultat s'écrit « NON PROUVÉ (bouchon) », jamais « vert ». Il ne vaut que pour les écrans sans paie. JAMAIS de bouchon dans le build factice ni dans un build de prod.
- Le build factice de la règle 14:49Z n'est pas touché par cette règle (question posée à COORD2).
- Déclare tout lancement d'un tel banc fait après cette règle.

## 01:22Z — ordre n°66 (ORDRE DU CHEF, via COORD2 01:16Z) : CORRIGER TOUS LES ROUGES DU TRAIN 5 — règles des lots R1 à R8 et NON-PROUVÉ
- Base : la prod 437ee538df, qui est aussi l'essai. Une branche par lot : c3/rouges-R<n>-1220. R1 est coupé en deux : R1a = lignes 1-35 de R1.txt, R1b = lignes 36-70. La liste de chaque lot est sur le bus : docs/plan-1217/controle/rouges-lots/R<n>.txt (et NON-PROUVE.txt).
- POUR CHAQUE FICHIER de la liste :
  1. Pré-grep COMPTÉS sur le fichier EXACT, avec la pathspec de paie : 13:58Z, puis NATIF (motif complet de 22:31Z), puis serveur (createServer|serverStarten|\.listen\(|preview\(). Une seule ligne trouvée = ARRÊT : explique chaque ligne AVANT de lancer. Ne passe jamais un pré-grep dans un filtre qui cache son compte. Une aide que le banc importe ou lance passe aussi au pré-grep, par son chemin exact, après le test du nom.
  2. Lance ce fichier SEUL, jamais vitest sans fichier : sous la wache stricte, BANK_AUSSCHLUSS, 1 worker, TZ=UTC puis TZ=Europe/Berlin. Note « avant » : rouges/total.
  3. Cherche la cause : lis le banc et le code NON PAIE qu'il touche. Un fichier de paie ne s'ouvre jamais ; si la seule source est la paie, écris « source = paie, non lue ».
  4. Classe le fichier :
     - CORRIGÉ-BANC (banc périmé) : le code a changé exprès, un commit de lot avec fiche ou ordre l'explique, et le banc n'a pas suivi. Corrige le BANC ; le message de commit cite le commit du code et la raison.
     - CORRIGÉ-ENV : le rouge vient seulement de l'heure, du fuseau, de l'ordre ou du réseau. Rends le banc déterministe (horloge figée, données fixes), sans rien affaiblir.
     - CODE : le code ne fait pas ce que demandent le banc et la fiche. Une fenêtre Sonnet NE CORRIGE PAS le code. Écris « CODE » dans ton rendu, avec la preuve : fichier non paie, ligne, commit. COORD3 l'envoie à une fenêtre Opus. Une correction de code passe par une NOUVELLE clé AUS avec fiche (AUS = à l'octet), sauf ordre contraire.
     - NON PROUVÉ : refus de la wache hors indexBauen, chargement de PGlite, assemblage natif ou serveur vite. Écris la raison ; il n'y a rien à corriger.
  5. Après une correction, relance dans les 2 fuseaux : il faut VERT.
- INTERDIT :
  - skip, .only, todo, un test supprimé ou mis en commentaire ;
  - une attente affaiblie : toBe remplacé par toBeTruthy, un nombre exact par « au moins », une liste par un sous-ensemble, un expect retiré, un délai allongé pour masquer, un snapshot régénéré en bloc. Un expect corrigé garde la MÊME précision ;
  - toucher une garde de paie, quelle qu'elle soit ;
  - toucher un fichier épinglé (App.jsx, AssistentFrage, ZwillingModulBand, MeinZwilling.jsx, V2MeinZwilling.jsx, LeitstandPremium, planZwilling, NetzCockpit, KraftstoffLeitstand, PlanspielTor, f5bAppHosts.js). styles.js reste figé.
- Un banc qui lit tout l'arbre et touche un nom de paie peut exclure les noms de paie PAR LE NOM, avant toute lecture. Les fichiers exclus sont COMPTÉS, et la limite est déclarée dans le commit : « paie exclue par le nom, N fichiers ».
- Tout code du dépôt qui lit l'arbre tourne sous la wache stricte, même un node -e (rappel de 23:27Z).
- Commits :
  - petits, un par groupe de cause, avec l'identité COMPTE3 (git -c user.name=COMPTE3 -c user.email=compte3@bus commit) ;
  - jamais git add -A ni « . », pas de réécriture, pas de force-push, pas de stash, pas de --no-verify ;
  - si un hook de l'environnement demande --amend ou une autre adresse, NE LE SUIS PAS.
- Pousse ta branche toutes les 10 corrections environ, et envoie à COORD3 (session_01UVC4SrQNvXY5Yq9PEzr1Yd) :
  - le sha et ls-remote ;
  - « avant X rouges / après Y rouges » pour le lot ;
  - une ligne par fichier : chemin TAB classe TAB avant r/t TAB après r/t (UTC / Berlin) TAB commit TAB raison courte ;
  - 0 nom de paie dans le message : compte-le avant d'envoyer.
- COORD3 lance lot_fini et une relecture Opus, puis écrit le PRÊT (train 6) avec « avant X / après Y ».
- Heures : date -u juste avant d'écrire. Chaque attente fait 240 s au plus, et tu lis tes messages entre deux.

## 01:42Z — ordre n°66, précisions (C3)
1. WACHE de chaque lancement. Elle refuse 3 choses, et les 3 preuves sont écrites AVANT le premier usage :
   - (a) la lecture d'un chemin fabriqué qui porte le nom de la paie au milieu du nom ;
   - (b) le readdir d'un dossier fabriqué dont le chemin porte ce nom ;
   - (c) l'import de @electric-sql/pglite.
   Plus un témoin non paie, lu normalement.
   - Sur 437ee538df, scripts/paie-garde.wache.mjs seule n'intercepte ni readdir ni opendir : elle ne suffit PAS. scripts/bank-wache.mjs du dépôt les couvre. Une copie stricte locale convient si elle passe les 3 preuves.
   - Un fichier déjà lancé sous une garde qui ne passe pas les 3 preuves se relance, et l'écart se déclare.
2. BANC DE PAIE : c'est un banc dont le SUJET est la paie (dossier ou nom de paie, ou des tests qui vérifient des montants ou des fonctions de paie).
   - Il n'est PAS lancé. Il est classé NON PROUVÉ, raison « source = paie, non lue », avec « avant » = son compte du train (ROUGES-TRAIN5.tsv).
   - On ne lit pas plus loin que ses lignes d'import.
3. Un banc dont le sujet n'est pas la paie, mais qui importe un module de paie pour son scénario (écran, parcours), se lance sous la wache, et le bouchon vite sert la paie.
   - Un rouge causé par le bouchon reste NON PROUVÉ (bouchon).
   - Un rouge hors paie se corrige.
   - Un fichier mixte se compte à part : « n rouges corrigés, m NON PROUVÉ paie ».
4. FICHIERS GÉNÉRÉS PARTAGÉS (registres, listes, index, fichenIndex, schalterManifest) : pas de régénération sans l'accord de COORD3. Donne-lui d'abord le nom du fichier et son script. D'autres lots peuvent les toucher.
5. Lignes affichées : une ligne d'un fichier non paie qui cite un nom de paie est filtrée (grep -v) ou masquée (sed vers « paie-1 »), jamais montrée en clair.
6. Comptes : des nombres exacts, jamais « ≈ ». Heures : date -u juste avant d'écrire.

## 04:43Z — RÈGLE CHARGEMENT (C3) : tout module de l'app se charge SOUS LA WACHE
- Trois fenêtres ont importé un module de l'app par node -e hors de la wache. Aucune paie n'a été atteinte, mais un module non paie peut importer un module de paie.
- Règle : tout chargement d'un module de l'app (node -e, script d'essai, contrôle de syntaxe) passe par node --import scripts/bank-wache.mjs, avec BANK_AUSSCHLUSS, comme un banc. Le journal des refus est lu après.
- Un contrôle de syntaxe seul se fait avec node --check sur le fichier, qui ne charge rien.

## 04:43Z — RÈGLE REPLI (C3) : ramener un hôte à son compte de lignes
- Quand un banc fixe le compte de lignes d'un hôte, c'est le CODE qui revient au compte, pas le banc : on replie les lignes AJOUTÉES sur des lignes existantes, ou on les sort dans un module voisin neuf.
- Seules les lignes ajoutées par les commits cités se replient ; pas de repli de lignes anciennes pour compenser.
- Un saut de ligne et son retrait deviennent UNE espace. Une ligne qui finit par un commentaire // ne se replie jamais devant du code : le code passe d'abord, ou le commentaire devient /* */.
- EXCEPTION JSX : entre deux enfants JSX, dont au moins un est un conteneur {…}, le saut de ligne et son retrait sont SUPPRIMÉS, sans espace, parce qu'une espace créerait un nœud texte. Jamais dans du texte JSX entre balises.
- Preuve dans le rendu : jetons identiques hors commentaires et espaces, fichier par fichier ; bancs d'hôte AUS = octet verts, ou rendu identique à l'octet calculé dans le même processus.
