# RELAIS — fenêtre B (pose n), écrit le 19.12.2026 vers 13:10Z

Écrit par B (Opus) sur ordre de COORD2 (13:00Z) : B est relancée en Sonnet (travail mécanique).
COORD2 = session_013TyqLHrk3FbtwnUwvU93ET. Rendre compte en français simple, sans poser de question.

## 1. Tête

- Branche : `reprise/pose-1218-n-essai`.
- Tête poussée : voir le message « RELAIS » envoyé à COORD2 (commit qui ajoute ce fichier).
  Vérifier : `git ls-remote origin reprise/pose-1218-n-essai` = `git rev-parse HEAD`.
- Dernières poses : I157f `reprise/c2-seul-a61-reste-1219` @ c7499e04a5 (0 conflit) ;
  patch `besoins/I157e/planspiel1215/01` appliqué (660fb240af) ; registre régénéré (c62f1397d2).
- REFUSÉ : patch `mz/01` (fichier épinglé V2MeinZwilling.jsx). Ne pas l'appliquer.

## 2. Ce qui a été posé (fusions seulement, jamais de réécriture)

File de reprise : RECETTE, C 1219c, MZ, PLANSPIEL-3, QUELLEN, TERRAIN, RACCORD, puis les PRÊT du compte 2
(I163k, I154p/daumen, I167b/c, I170e/f, I173, paie-attrappe, I157e, I157f).
NE PAS POSER : V2 b46ec5a416, c2-corrige-delta-n-1219, c2-langsam-geteilt-1219, les branches « -c » remplacées.

Corrections propres à B (commits à part, raison écrite dans le message) :
- `src/modules/v2/anschluss/sicht.js` : expositionEcht.js ajouté à LAUF_LESER.
- 6 copies locales de PAIE_NAME alignées sur `docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs` (version durcie de C).
- r58-fg-echt : hôte unique FahrgemeinschaftBereich.jsx attendu.
- maxalter (zusatz.js:21) et zeit.test (V2_HOSTS) recalés après I167c.
- voreinstellung-1219 : PAIE_NAME en ligne (copie stricte), pas `_paieSpur.js` (plus faible, refusé).

## 3. Outils (copie dans `docs/plan-1217/compte2/outils-b2/`)

Copier dans le scratchpad, définir `S=<scratchpad>` et `WT=<worktree>` :
- `fusion.sh n sha` : merge --no-edit (REPRISE) ; résout seulement les registres ;
  exit 2 sur tout conflit de fond (alors : `git merge --abort` et classer, ou résoudre à la main).
  - `c2-cles-2bis-1219.test.js` : union par `cles2bis.py` (compteur recalculé, 90 clés à ce jour).
  - `fichenIndex.json` : --ours puis `node scripts/zwilling-fichen-index.mjs` (--pruefen = 0).
  - `REGISTRE-LIVRAISON.md` : `node scripts/v2-registre/registre.mjs` (puis --check).
  - schalterManifest : version de l'essai (INTERDIT de lancer messung-schalter-manifest.mjs et `pruefen --alle`
    jusqu'au correctif de C).
- `paie-diff.sh a..b` : exclut la paie par le NOM avant tout `git show`, liste les lignes retirées des gardes.
  Doit montrer 0 garde de paie retirée.
- `banc.sh liste sortie` (UTC puis Europe/Berlin) et `banc-utc.sh` : chaque fichier seul, `--maxWorkers=1`,
  sous la wache ; résumé dans `sortie/resume.txt`.
- Wache : `scripts/paie-garde.mjs` et `scripts/paie-garde.wache.mjs` tirés de `origin/reprise/c-paie-scripts-1219`
  dans `$S/wache/` (JAMAIS committés). Chaque banc doit afficher « [wache] N lectures, 0 paie ».
- Build factice : `F=https://faux.supabase.co` pour toutes les VITE_SUPABASE_* ; puis
  `grep -rhoE --exclude='*[lL][oO][hH][nN]*' 'https://[a-z]{20}\.supabase\.co' dist | sort -u | wc -l` = 0.
- Worktree : `git worktree add <dir> origin/reprise/pose-1218-n-essai` puis lien `node_modules` vers le dépôt principal.

## 4. Règles à garder (résumé — le prompt de reprise reste la référence)

- Paie : ne jamais ouvrir ni afficher un fichier de paie. Pathspec (COORD2 12:06Z) :
  `':(exclude,icase,glob)**/*lohn*' ':(exclude,icase,glob)**/*lohn*/**' ':(exclude)src/modules/lohn' ':!src/lib/woche.js'`
  (+ AbwesenheitenView.jsx, vertretungQuelle.js, maLohnSicht.js, lohnPruefung.js) ; sur dist `--exclude='*[lL][oO][hH][nN]*'`.
- Bancs de paie à ne jamais lancer : lauf4/gs0-d2-l-homme-nomme…, lauf4/anc-decision-c-ankerquelle-testid.
- Pas de git add -A ni git add . ; pas de stash, --no-verify, force-push, PR. Commits :
  `git -c user.name=REPRISE -c user.email=reprise@bus commit`. Après push : ls-remote = local.
- Jamais de déploiement, de prod, de migration. Heure par `date -u` réelle.
- Conflit sur le manifeste : version de l'essai.

## 5. Rouges classés (ne pas les « réparer » dans la pose)

- Rouge-garde « bouchon vite » (src/lib/sentinelle.js:253, function is not iterable) : speicher-r6, pupitre-1217,
  garde-aus-octet.test.jsx, be-2409 → C.
- gesamt-1218 ④, vergleich-r11 ② → décision C1 sur woche.js.
- kontrollen ①⑤⑦, woche3 ⑩, ma-weg-direkt, liens ⑦ → C.
- nachweis, zulaessigkeit, versprechen, audit06 : préexistants.
- preuves-lignes (SICHT-MA.md:95 → juges/index.js:87) → compte 3.
- 21 rouges de la série de C : identiques sur 2b0364e542 → préexistants → compte 3.
- post-pose.chromium : NON PROUVÉ connu. planspiel-1215-sicherheit : non relancé par B (> 28 min), prouvé 9/9 par le compte 2.

## 6. Prochaines étapes

0. EN PREMIER (COORD2 13:18Z) : poser PLANSPIEL `reprise/planspiel-szene-ohne-woche-1219` @ 799e85d156
   (base essai 06bea5e1ad ; 6 fichiers de banc/fiche, 0 ligne d'app). Bancs sous wache UTC+Berlin :
   innen-browser-1218 (11/11 attendu) et baustellen-browser-1218 (8/8 attendu). Verdict à COORD2 :
   ces bancs prouvent les clés Planspiel restantes (baustellen_1218, innen_*, katalog, ablauf_innen).
1. Poser la fusion prod→essai de SELBST : `reprise/fusion-prod-essai-2-1219` (prod actuelle 7f05e7c1a7).
   Conflit manifeste → version de l'essai. Ne pas fusionner la prod à la main : 18 conflits de fond vus
   sur b1eebe51f3 (dont V2LageKopf qui réimporterait la chaîne vers la paie).
2. Poser les trains du compte 3 (`c3/train-essai-<n>`) à chaque TRAIN-PRÊT relayé par COORD2.
3. « Drähte » arrive : le poser quand COORD2 l'annonce.
4. Après chaque pose : paie-diff (0 garde retirée, 0 CSS hors clé), build factice, bancs touchés sous wache,
   push, PRÊT à COORD2 (branche @ sha, ls-remote = local, merge-tree, diff à trois points, bancs avec comptes, date -u).
5. Point d'étape toutes les ~30 min. File vide : « FINI » à COORD2.
