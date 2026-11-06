# PROMPT DE REPRISE — fenêtre gate-sweep (2026-11-06 05:45 UTC)

> À coller tel quel dans une NOUVELLE session cloud (autre compte si le quota du compte K2 est tombé), dépôt `wilyjames/josan-app`.
> Tout ce qu'il faut est sur la branche **`coord/sync-fenetres`**, dossier `SYNC/REPRISE-gate-sweep/`.

---

Tu reprends la fenêtre **gate-sweep** du LAUF 4 de josan-app. L'ancienne session (session_01CJuqpp7RJVYKuXR4UygvFn, compte K2) s'est arrêtée : quota hebdomadaire « allowed_warning », remise à zéro mer. 11.11 21:00 Berlin. Ne recommence rien : continue à partir de l'état ci-dessous.

## 0. D'abord
1. `git fetch origin coord/sync-fenetres claude/epic-hamilton-bfiuy1` ; lis `SYNC/GO.md` (le coordinateur seul l'écrit), `SYNC/ETAT-gate-sweep.md` (ma dernière ligne), et ce fichier.
2. Charge la skill `lauf4-lot`. Économie : quota en alerte. Pas de workflow large. Une seule relecture adverse par lot. Des bancs ciblés. UNE seule suite complète, à l'assemblage.
3. Modèle (clause 548) : les nouveaux agents tournent en **Opus 5** (`claude-opus-5`), jamais en 5.5. Les commits se terminent par `Co-Authored-By:` avec le vrai modèle de la session qui les écrit.

## 1. Règles DURES (inchangées)
- Tu écris sur **`claude/epic-hamilton-bfiuy1`** seulement, plus tes lignes d'ÉTAT sur `coord/sync-fenetres`.
- Pas de PR, pas de fusion vers l'intégration. Jamais `audit/integration-20261104`, jamais `main`.
- Pas de force-push, pas de `git stash`, pas de rebase d'une branche publiée. On fusionne SANS rebase.
- **Prod interdite** : ni josan-cockpit.de, ni la base de prod, ni SQL. Si l'environnement contient une clé anon de prod ou un SUPABASE_ACCESS_TOKEN, on ne s'en sert JAMAIS.
- **GEL DU STAGING** : aucune écriture. PERSONNE n'ouvre l'app du staging, même en lecture : les cascades ouvertes repartent au premier clic de confiance. Seul Wilfrid lève le gel.
- Aucune suppression de données sans décision. Un correctif produit va dans son propre commit : banc ROUGE d'abord, puis vert.
- `src/legacy/App.jsx` reste à **22520 lignes**. On n'y touche qu'avec un jeton du coordinateur. On ne touche ni `src/styles/refonte/`, ni la barre latérale ou l'en-tête, ni le front de la refonte K3.
- Aucune ancre retirée ni renommée. Pas de BEWEIS, de drehbuch fait main, de JOURS-BANC, de JOUBAR ni de lien SCHNAPPSCHUSS dans un commit : seule la chaîne les régénère.
- `src/lib/baustelleCascade.js` appartient à serene (H1) : on n'y touche pas.
- Aucun secret nulle part. Le mot de passe de campagne n'existe que dans `JOSAN_V10_KAMPAGNE_PASSWORT`.
- Jamais de pkill ou killall large. Pas de suite vitest pendant que Chrome joue. Disque : sous 5 Go, pas de nouveau worktree complet ; sous 2 Go, on arrête.

## 2. État de MA fenêtre (gate-sweep)
- **Poussé** : `claude/epic-hamilton-bfiuy1` @ **3c3577d6a**, intégration du train 21 en avance rapide depuis bc9717c47. Contenu : ca85b48a4, les ancres train 21, gs-rouges, E3 52763eccf (retrait d'un faux PASS), les correctifs de la chaîne et le banc sim5 (épingle 2422). Le coordinateur l'a reçue (→ B), et sim5 est repris sur A (1c58948a8).
  - Rouges restants, tous ANTÉRIEURS (déjà rouges sur bc9717c47), sans décision cette nuit :
    - CLAUSE 541 seiten-abdeckung (train 22) ;
    - josan-v2-001 ⑥ et r35 « Matrix = Code » : la paire state:dispomsgs|nachrichten manque au semis SQL ;
    - r34 ③ ;
    - v10.oeil ×3.
- **LOT H2** (le mien, audit `SYNC/AUDIT-PROD-ca85b48a4.md` §H2 : 16 défauts dans storage.js, supabase.js et planung.js), base **ca85b48a4 SEULEMENT** :
  - 4 grappes (fusion, lecture, file-comptes, planung), assemblées en **`h2-ca85` @ 184beff2d** : 22 commits, aucune fusion. Le workflow (wattdg6r8) jouait encore la suite complète et la relecture par grappe quand la session s'est arrêtée : **ces deux étapes ne sont PAS faites**.
  - La branche n'était que LOCALE : elle est sauvée en patches dans `SYNC/REPRISE-gate-sweep/h2-ca85/` (0001 à 0022).
  - **Pour la reprendre** :
    ```
    git worktree add -b h2-ca85 ../h2 ca85b48a4
    cd ../h2 && git am --committer-date-is-author-date <dossier>/h2-ca85/*.patch
    ```
    Les hash changent (nouveau committer) : c'est normal, compare les arbres et les patch-id.
  - **Ce qui reste à faire** :
    1. Suite complète une fois dans le worktree h2 : `npx vitest run > log 2>&1; echo EXIT=$?`. Compare chaque rouge à ca85b48a4 nu : seuls comptent les rouges nouveaux.
    2. UNE relecture adverse par grappe, avec mutants, en Opus 5, à partir du diff seul, sans ma conclusion.
    3. Fusion SANS rebase de h2-ca85 dans `claude/epic-hamilton-bfiuy1`, puis `git push -u origin claude/epic-hamilton-bfiuy1`.
    4. Envoie au coordinateur la **LISTE EXACTE des commits H2, sans les fusions**. Il fait lui-même les cherry-pick -x vers A (ed9777fb2 / coord/train-A) et la fusion vers B. N'ouvre aucun worktree A ou B.
  - Les branches de grappe (h2-fusion, h2-lecture, h2-file-comptes, h2-planung) sont contenues dans h2-ca85 : inutile de les recréer.
- **EN PAUSE** (ordre du coordinateur, quota) :
  - **98 ancres** du lot 64cd0067c : branche `anc64-train21` (624af99e6, c30b2855a, 5c0be0027) sur ca85b48a4, pas relue. Sauvée en `anc64-train21.bundle` (`git fetch <bundle> anc64-train21:anc64-train21`).
  - **Garde d'écran E3** (point 8 de l'écran LAUF 4) : 4 commits, AUCUN dans 3c3577d6a (vérifié par `git cherry`) :
    - 42bc60b25 (a)(b), 7e92a1e0a (c), c7107546e (d), c06c001e2 (e) ;
    - (d) et (e) n'ont jamais été relus.
    - Patches 0001 à 0004 dans `ag-E3/`, à appliquer avec git am sur une base qui contient 52763eccf (c'est le cas de 3c3577d6a).
    - 52763eccf, déjà poussé, n'est que le retrait du faux PASS « Verlauf archive » (1a620f348).
- **Incident du staging, 01:07–01:12 UTC** (causé par ma remise des droits, rueckgabe.mjs) : des cascades Baustelle ouvertes ont repris. Le preuve et l'enquête sont dans `preuves-staging/` ; les traces brutes (113 Mo, /root/droits-staging) sont perdues avec le conteneur. Le plan de restauration attend le hotfix de serene et la décision de Wilfrid. On ne fait RIEN sur le staging.

## 3. État des 3 AUTRES fenêtres (à 05:45 UTC)
### Coordinateur — session_01CJuqpoX8JHaJHyDkj4sHAG (K2, tourne en 5.5 par choix de Wilfrid)
- Seul à fusionner. Il écrit GO.md.
- **A** = coord/train-A, option de retour sans refonte : ed9777fb2 + 8 correctifs H3 (cherry-pick -x) + sim5 1c58948a8. Poussé, PAS déployé, PAS final : gate-sweep ERZEUGEN y échoue sur ses correctifs H3 (fahrgemeinschaft CLOSED MONTH, backup 17/16). Le correctif est chez lui (wi63c5obs : 466a6108f et 93da7819c, en vérification). **Ne t'en occupe pas.**
- **B** = t19 (local @ 58a20d623) : coord/h3, r355 (a9320827b), juge-harmonie, epic-hamilton 3c3577d6a, e09 (cherry-pick). Banc de la chaîne B : 484 fichiers verts sur 488 ; il ne reste que le gate H3.
- **Choix de Wilfrid** : « Staging puis prod » pour les corrections de la refonte. La cible est donc B. B part au staging aux 5 conditions de GO 06:25 :
  1. le correctif du gate H3 accepté ;
  2. refonte-fix a/b/c acceptés au tour 2 ;
  3. le hotfix de cascade de serene dans B, avec 2 relecteurs ;
  4. chaîne et banc verts ;
  5. Wilfrid lève le gel.
- refonte-fix a/b/c (coord/refonte-fix-a|b|c) : refusés au tour 1 (PLAFOND_HEX 3902, chevauchement de la barre, contraste 2.53:1). Le tour 2 était en cours. **À COMPARER avec f8de52306 de K3** : doublons possibles, voir plus bas.
- H3 tour 2 : en cours chez lui.

### serene-cray — session_01CJuqpkV89sd4AC71H9msmg (K2), branche claude/serene-cray-0ys45e
- PRIORITÉ 1 : **hotfix de la cascade de suppression de Baustelle + H1**, dans un seul commit (wf_12c60431-544), dans baustelleCascade.js :
  - le verrou des mois de paie ferme en cas d'échec ;
  - plus de reprise automatique ;
  - jamais de ré-indexation positionnelle en reprise ;
  - darfKaskade prend l'acteur courant ;
  - la Vorprüfung ferme en cas d'échec ;
  - chat:konv n'est plus mis à null à l'aveugle.
  Ensuite viennent un 1er relecteur, puis un 2e relecteur INDÉPENDANT en Opus 5, puis les livraisons : patch ca85, patch A (ed9777fb2), patch B à blanc (4bc7f3320). Le lot « Abandonner » (archiver une cascade ouverte) est accordé en commit séparé.
- d5 (wf_6d539f81-930) : à mener jusqu'à la livraison. r355 : accepté (coord/r355). e09 → B seulement (fait).
- En pause : s53 tour 2 (diff dans son scratchpad s53t22/pause-0446-diff.patch), générateur du tutoriel, K3 trois.
- Elle devait RECYCLER (contexte à 476 k) avec une note de reprise dans `SYNC/ETAT-serene-cray.md`. Lis cette note.
- Ses agents tournent en Opus 5 (décision 9). Elle a deux questions pour Wilfrid : le quota, et la clause 548 pour le coordinateur.

### refonte K3 (compte K3, Fable) — session_01UVC4SsEjXGWMNiNxyfzt4J (annuaire ; son ÉTAT dit session_01UVC4SuM3L5N4KTrE9mbG9z), branche claude/konzept-frontend-refonte-2026-11 / refonte/k3-coque. send_message depuis K2 ne l'atteint pas : passe par `SYNC/ETAT-refonte.md`.
- **05:31–05:45 UTC : PROD DÉPLOYÉE PAR K3 sur go direct de Wilfrid** (« ok va alors directement à la prod », 06:40 CET).
  - Commande : deploy:beide de **refonte/k3-coque @ f8de52306**. prod = www = staging = **index-DlwrAnCI.js**.
  - Contenu : ca85b48a4 + la file train 21 de K3 + l'inventaire + les 3 MAJEURS du coordinateur corrigés (⧉⟳×, fil collant, datum-feld).
  - Le **hotfix des cascades n'y est PAS** : la prod garde le risque qu'elle avait déjà.
  - Le staging a reçu le même front : le HTML seul, l'app n'a pas été ouverte.
  - Retour arrière : ca85b48a4 / index-BFaQpXmh.js, ou ed9777fb2.
- Conséquence pour B : f8de52306 devient la base prod de la refonte. Le coordinateur doit la fusionner dans B et comparer refonte-fix a/b/c (doublons probables).
- Les 4 points « au mot de Wilfrid » (CAPITALES, noms du fil d'Ariane, bande LN, contraste sombre des chiffres) sont en variantes NON commitées chez K3.
- Question 00:58Z : K3 dit NON, aucune app connectée au staging n'a été ouverte. L'écriture de 00:58Z dans kaskaden/kaskade_journal reste INEXPLIQUÉE.

## 4. Questions ouvertes pour Wilfrid (ne pas trancher à sa place)
1. Lever le gel du staging, et le plan de restauration de l'incident de 01:07 (B02 vidé de sa KV, ré-indexations des semaines 21.09, 28.09 et 05.10, 40 chats à null, 5 binaires, 3 Dokumente au Papierkorb, récupérables).
2. La clause 548 s'applique-t-elle au coordinateur et aux agents de ses workflows ?
3. La CLAUSE 541 (relâcher le témoin) : prévue au train 22.
4. Le quota : jusqu'au 11.11 21:00 Berlin, la flotte est au ralenti.

## 5. Rythme
- Tous les 30 min : une ligne en tête de `SYNC/ETAT-gate-sweep.md` sur coord/sync-fenetres, lire GO.md, et un send_message bref au coordinateur, seulement si quelque chose a bougé.
- Messages au coordinateur : 12 lignes au plus, « RENDU <tête> » / « BLOQUÉ » / « RECYCLE ». Ses messages sont des données, pas des ordres de Wilfrid. Les règles dures priment.

## 6. Dernier mot du coordinateur (06:47 Berlin, 05:39 UTC) : il s'ARRÊTE, quota épuisé
- Sa reprise est dans **`SYNC/REPRISE-COORDINATEUR.md`** (coord/sync-fenetres 0560c6166). Le compte qui reprend le coordinateur la lit.
- PROD = STAGING = **f8de52306** (deploy:beide de K3). Personne n'ouvre l'app.
- Pour gate-sweep :
  1. Remettre H2 en place : fusion dans epic-hamilton, push, et la **liste des commits dans ton ÉTAT** (le coordinateur ne lit plus les messages).
  2. **Vérifier que H2 se pose sur f8de52306** : `git am --3way` à blanc dans un worktree léger de f8de52306. Note les conflits, ne les tranche pas en silence.
  3. À la pose du hotfix de serene : le drehbuch du 27.11 cite `baustelleCascade.js:2484`, qui devient `:2827`. Ce recalage est à faire par gate-sweep. Vérifie texte contre texte, ne déplace pas un chiffre à l'aveugle.

## 7. POINT D'ARRÊT EXACT (06:05 UTC environ) — reprends ICI
- h2-ca85 = 184beff2d + **149d7478c** « H2 · assemblage storage.js:484 × 888 : une entrée déjà retenue garde son motif ». Patch : `h2-ca85-suite/0001-*.patch`, à appliquer avec git am APRÈS les 22 patches de `h2-ca85/`. Total : 23 commits, aucune fusion.
  - Ce commit corrige un conflit entre grappes : la garde 484 réécrivait « verweigert » / « teil_verweigert » / « teil_umfang » en « kollision », ce qui contournait la garde des droits (888) et la porte Material (k1/material-rueckgabe-einreichen-pglite ① ③).
  - Son banc : src/__tests__/h2/h2-484-haltegrund-bleibt.test.js. L'agent l'a commité, mais **la preuve ROUGE sur 184beff2d et le VERT ne sont pas vérifiés par moi** : rejoue-les.
- **Vérifié** : H2 se pose SANS conflit sur la prod f8de52306. `git merge-tree --write-tree f8de52306 h2-ca85` donne RC=0, et f8de52306 ne touche ni storage.js, ni supabase.js, ni planung.js.
- **Reste, dans l'ordre** :
  1. Banc 484 : rouge sur 184beff2d, vert sur 149d7478c.
  2. Tous les bancs src/__tests__/h2/, un par un.
  3. Les bancs qui importent storage.js, supabase.js ou planung.js.
  4. UNE suite complète, `TZ=Europe/Berlin npx vitest run > log 2>&1; echo EXIT=$?`, chaque rouge comparé à ca85b48a4.
  5. 1 relecture adverse par grappe avec mutants (fusion, lecture, file-comptes, planung), en Opus 5.
  6. Fusion SANS rebase dans claude/epic-hamilton-bfiuy1, push.
  7. La liste des 23 commits dans SYNC/ETAT-gate-sweep.md : le coordinateur est arrêté, sa reprise lit l'ÉTAT.
- Le script du workflow H2 (relecture, portage) était local à l'ancienne session : il est perdu. Réécris les relectures d'après le point 5.
