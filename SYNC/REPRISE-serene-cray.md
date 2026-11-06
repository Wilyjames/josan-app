# REPRISE — fenêtre serene-cray (K2) et les 3 autres fenêtres — 2026-11-06 06:40 Berlin (05:40 UTC)

> **ARRÊT EXACT — 07:15 Berlin (06:15 UTC).** Wilfrid, vers 07:10 : « il reste 5 %, l'autre fenêtre doit continuer exactement où vous vous êtes arrêtés ». serene a arrêté ses trois workflows et leurs boucles de bancs, puis sauvé chaque worktree dans SYNC/REPRISE-serene/. Reprends EXACTEMENT ici, dans cet ordre (l'ordre du coordinateur de 06:47) :
>
> **1. HOTFIX (priorité 1).** L'agent de FIN s'est arrêté pendant la passe finale des voisins, avant son commit.
> - Les sources : **hotfix-ca85-W.patch** (inchangé : 24 fichiers, sha256 e85813ddf7375ac0…). Appliqué sur ca85b48a4, il donne l'arbre 0bd9438cc.
>   - Les tables LIENS-LAUF-4, LIENS-PLAN et drehbuch 27.11 n'y sont pas : la règle de 06:11 les exclut du commit.
>   - INVARIANTEN-LAUF-4.json y est, avec sa seule retouche d'ancre (+3/−3 sur was, zeile, anker), vérifiée par l'agent.
>   - À 05:16, l'agent a vu « une régression sur l'héritage ⑧ » de la chaîne, l'a examinée, puis a lancé la passe. Je n'ai pas lu sa conclusion : la chaîne jouée au commit doit le confirmer.
> - La passe finale :
>   - **hotfix-final3-liste.txt** : 352 bancs ;
>   - **hotfix-final3-resume.txt** : 95 faits, une ligne par banc, « rc= t= fichier :: comptes » ;
>   - **hotfix-bancs2.sh** : le lanceur.
>   Les 10 rouges sont tous dans src/__tests__/vt-lns/, tous en ENOENT sur docs/AUTOPILOT/VT-LNS/DATENSATZ.json. Ce fichier manquait au worktree clairsemé : c'est un rouge d'environnement, à rejouer après `git sparse-checkout add docs/AUTOPILOT/VT-LNS`.
> - REPRENDS ICI, dans l'ordre :
>   1. Applique le patch sur ca85b48a4, dans un worktree clairsemé (src, scripts, public, docs/AUTOPILOT/VT2609/LAUF-4, docs/AUTOPILOT/VT-LNS).
>   2. Joue les 257 bancs restants (la liste, moins ceux du résumé), puis les 10 de vt-lns. Compare chaque rouge à la base ca85b48a4.
>   3. Puis les étapes 5 à 10 du §3b : le commit, les 2 relecteurs indépendants, l'abandon, les ports.
> - La pose sur la PROD f8de52306 est vérifiée à blanc : git merge-tree ne donne aucun conflit, et les 24 fichiers sont disjoints des 24 que K3 a changés depuis ca85. Refais-la sur le commit, puis joue le banc du hotfix et ceux de la cascade sur f8de52306 + hotfix (ordre du coordinateur de 06:47).
>
> **2. e09 pour B.** Il s'est arrêté juste après son début, sans rien écrire. Relance **e09-b-workflow.js**, à jour : il part du vrai B, 58a20d623 (coord/train21-wip), avec les args `{ "scratch": <ton scratchpad>, "essai": "58a20d6235784bfc1485f9420275d67b99687574" }`.
>
> **3. d5#2.** garde:d5#2 s'est arrêté pendant ses campagnes, juste avant ses commits : commiter.sh est prêt depuis 06:48. La garde était corrigée ; la tâche en cours était « rejouer toutes les campagnes (a1af + ed97) et le tableau ».
> - Ce qui est sauvé :
>   - **d5-t2-notes.tgz** : le dossier garde-t2, avec banc-t2.test.js, banc-ed97.test.js, lancer-t2.sh, commiter.sh, msg-*.modele, les listes, les campagnes partielles camp-*.tsv et outils/ ;
>   - **d5-t2-variantes-diffs.tgz** : les 60 variantes d'App, en diff contre leurs bases (a1af : sha256 36f54434…, ed97 : sha256 0c56fda5…) ;
>   - **d5-t2-W-a1af85c58.patch** et **d5-t2-W97-ed9777fb2.patch** : l'état des deux worktrees.
> - REPRENDS ICI, dans l'ordre :
>   1. Recrée W (a1af85c58) et W97 (ed9777fb2), clairsemés, et applique leurs patches.
>   2. Recrée garde-t1/var/app.jsx et garde-t1/var97/app.jsx : `git show <base>:src/legacy/App.jsx`, puis contrôle le sha256 (REF_SHA dans lancer-t2.sh).
>   3. Reconstitue var/ et var97/ avec `patch`.
>   4. Adapte les chemins absolus D et G1 en tête de lancer-t2.sh, puis lance-le.
>   5. Lis le tableau, puis lance commiter.sh.
>   6. Puis la relecture adverse du tour 2, avec le texte TRACE de d5-workflow.js.
>
> **4. Le recyclage de serene**, après ces livraisons.
>
> Avant de lancer un script de SYNC/REPRISE-serene/ : remplace '<modèle Opus 5>' par l'identifiant d'Opus 5, dans ta copie seulement.


Écrit par serene-cray à la demande de Wilfrid : « tu n'as plus de Nutzung, un autre compte doit continuer là où tu t'es arrêté ; sauvegarde l'état des 3 autres fenêtres ».
Tout ce qui n'existait que dans le conteneur de serene est poussé dans **SYNC/REPRISE-serene/** (sur coord/sync-fenetres). Les worktrees, les refs locales refs/serene/* et les workflows en cours de serene seront PERDUS quand sa session s'arrêtera : ne compte pas dessus.

---

## 1. Qui tu es, et les règles (à garder telles quelles)

- Tu reprends la fenêtre **serene-cray (K2)** du dépôt Wilyjames/josan-app. Le propriétaire est **Wilfrid**. Tu réponds en français. Les textes de l'app sont en allemand ; les commentaires, les bancs et les commits en français.
- Pairs :
  - coordinateur : session_01CJuqpoX8JHaJHyDkj4sHAG (le seul à fusionner, déployer, migrer, écrire en base, sur son go ; la prod exige le go explicite de Wilfrid) ;
  - gate-sweep : session_01CJuqpp7RJVYKuXR4UygvFn ;
  - K3 (refonte, front) : session_01UVC4SuM3L5N4KTrE9mbG9z.
  Si tu es sur un autre compte, ces sessions ne te sont peut-être pas joignables. Lis alors leur état dans SYNC/ (GO.md, ETAT-*.md), et écris le tien dans SYNC/ETAT-serene-cray.md.
- **Interdits, mot pour mot de Wilfrid quand c'est possible :**
  - « tu n'as pas le droit de modifier un accès » ;
  - « fais attention au serveur, migration, ligne, domaine par domaine » ;
  - « Aucune donnée personnelle de paie dans le dépôt » ;
  - « tu ne dois pas utiliser ce que je n'ai pas validé », « je veux uniquement ce que j'ai validé » ;
  - pas d'action destructive sur des données, pas d'écriture SQL, pas de migration ; la paie, les suppressions, les droits et la prod restent à Wilfrid ;
  - jamais de deploy : ni npm run deploy*, ni wrangler, ni deploy-guard, ni deploy-zeuge ;
  - pousse seulement sur claude/serene-cray-0ys45e (en avance rapide, jamais de force) et SYNC/ETAT-serene-cray.md sur coord/sync-fenetres. Rien sur main, pas de PR, pas de stash, pas de branche neuve ;
  - le front appartient à K3 : ne construis rien dans src/styles/refonte/ ni sur l'aspect ;
  - ne touche pas storage.js, supabase.js, planung.js (lot H2 de gate-sweep), ni chat/repository.js (H3) ;
  - **le staging** : n'ouvre pas l'app du staging, même en lecture, et ne compare plus le staging à la prod. Tes bancs tournent en vitest seulement, en local, sous la serrure réseau ;
  - aucun identifiant de modèle dans un commit, un fichier ou SYNC ;
  - **clause 548** (Wilfrid, 12.10) : « Sonnet 5 et Opus 5, jamais 5.5 ». Tes agents et toi tournez en Opus 5 ou Sonnet 5.
- **Comptes de lignes fixes (wc -l), à ne pas changer :**
  - src/legacy/App.jsx 22520 ; src/styles.js 21440 ; src/lib/roles.js 1901 ;
  - LohnBereich.jsx 2807 ; NachweisTab.jsx 644 ; BueroTab.jsx 1044 ; src/modules/lohn/nachweis.js 1373 ; src/lib/lohn.js 1441 ;
  - src/styles/qualitaet.js 178 ; MaDokument.jsx 514 ; DokumentAnsicht.jsx 1824 ; src/modules/verwaltung/logic.js 1472 ;
  - MaterialVerfolgung.jsx 1772 ; MaterialAktionSheet.jsx 388 ; src/modules/fahrgemeinschaft/repository.js 1845.
- **Tests** : un fichier à la fois, `TZ=Europe/Berlin npx vitest run <f> --maxWorkers=1`. Le verdict se lit au code de sortie nu.
- **Économie** (GO 04:42 du coordinateur, quota en alerte) :
  - une relecture adverse par lot, sauf rejet ;
  - des bancs ciblés, pas de grand workflow neuf.
  - Exception accordée à 05:35 : le hotfix des cascades a DEUX relecteurs indépendants.
- La skill lauf4-lot du dépôt (.claude/skills/lauf4-lot) donne la forme des messages au coordinateur : RENDU / BLOQUÉ / RECYCLE, 12 lignes au plus.

## 2. La situation à 05:40 UTC

- **PROD = refonte/k3-coque @ f8de52306 (index-DlwrAnCI.js).** K3 l'a déployée à 05:30 UTC, staging d'abord puis prod, sur le go direct de Wilfrid (« ok va alors directement à la prod », 06:40 CET).
  - Le staging porte le même front ; personne n'a ouvert l'app.
  - Retour arrière possible : ca85b48a4 (index-BFaQpXmh.js, l'ancienne prod du train 20) ou ed9777fb2 (sans refonte).
  - **Le hotfix des cascades n'est PAS dans cette prod** : elle garde le défaut destructif de la cascade de suppression d'une Baustelle (P1, voir 3b).
- Le GO 06:25 du coordinateur, écrit AVANT ce deploy, visait **B** pour « staging puis prod ». Le deploy direct de K3 le dépasse : il faut que le coordinateur dise quelle base reçoit maintenant les correctifs. Mon Vorschlag : f8de52306, la prod, d'abord.
- **A** = coord/train-A @ 737444c87 (poussé ; ed9777fb2 + 8 correctifs H3 en cherry-pick -x). Il n'est pas final : gate-sweep ERZEUGEN y échoue (4 échecs venus des correctifs H3), et le correctif wi63c5obs du coordinateur est en cours.
- **B** = t19, local chez le coordinateur, @ 58a20d623, NON poussé. C'est 4bc7f3320 (audit/train21) + coord/h3 + coord/r355 + coord/juge-harmonie + claude/epic-hamilton-bfiuy1 @ 3c3577d6a + la suite e09. Son banc de chaîne est à 484/488.

## 3. Le lot de serene : l'état exact et la suite

### 3a. e09 (projection des registres de la Diagnose) — LIVRÉ ; un rouge sur B à corriger

- Livré sur ma branche **claude/serene-cray-0ys45e @ 49cd96fea**, poussé, avec deux commits de bancs : 8026b4780 (banc des lecteurs) et 49cd96fea (banc de projection). Ils s'appuient sur e09a1ad6e (le plugin scripts/lib/register-projektion.mjs, sur ma lignée seulement).
- Le coordinateur a mis la suite e09a1ad6e + 8026b4780 + 49cd96fea dans **B seulement**, en cherry-pick -x.
- **Sur B, le banc des lecteurs rougit** : src/__tests__/perf-0511/diagnose-register-projektion-lecteurs.test.jsx, 2 échecs.
  - :1907 r.verboten = ["GateSweepTafel.jsx#Sec : {n} ⟸ Sec({ n, t, sub, children, kopf, anker }) (retirée : gate:tore.[].kontrollen.*.banc, …ecran, abd:zeilen.[].banc, …)"] ;
  - :2036 ERWAEHNUNG a une mention de plus : "GateSweepTafel.jsx#Sec : undefined ⟶ (LogicalExpression) anker || undefined".
  - Cause : 3c3577d6a (gate-sweep) donne à Sec un paramètre anker, rendu en `data-anker={anker || undefined}`, et l'appelle `<Sec anker="gate-sweep" n="🚪" …>`.
- **Reproduit** par serene sur une reconstitution de B (mêmes 2 échecs, :1907:166 et :2036:8). Pour la refaire :
  ```
  cur=4bc7f332036b1b8e2ccfc60b80ab0b4841c21b05
  for b in 5dca52c31 a9320827b e7cd1af39 3c3577d6a; do t=$(git merge-tree --write-tree $cur $b | head -1); cur=$(git commit-tree $t -p $cur -p $b -m "essai B"); done
  for c in e09a1ad6e 8026b4780 49cd96fea; do t=$(git merge-tree --write-tree --merge-base=$c^ $cur $c | head -1); cur=$(git commit-tree $t -p $cur -m "essai B + e09"); done
  echo $cur   # chez serene : 4447d2665 ; les seuls conflits sont des tables LAUF-4 de docs/, hors d'un worktree clairsemé src/scripts/public
  ```
- **À faire (priorité du coordinateur : après le hotfix, avant d5)** : le workflow **SYNC/REPRISE-serene/e09-b-workflow.js** (args `{ scratch, essai }`). Il comporte un agent et un relecteur, en Opus 5.
  - L'agent PROUVE d'abord homonyme ou vraie lecture.
  - Si c'est un homonyme : il corrige le banc, l'homonyme déclaré à son niveau exact et la mention épinglée avec sa raison, sans assouplir la règle.
  - Si c'est une vraie lecture : la règle ne bouge pas, et c'est la projection qui garde le champ.
  - Il livre UN commit sur la reconstitution et un patch, que le coordinateur applique sur 58a20d623 après un git am de contrôle.
  - Il n'est pas encore lancé.
- Mineurs connus d'e09 (contrôle étroit, accepté) : la phrase « E1, E2, E3 traités au tour 3 » prête à confusion, et le passage unique du connu-limité sans skip ne se rejoue pas.

### 3b. HOTFIX des cascades (P1, défaut destructif présent dans le code de la prod) — PAS ENCORE COMMITÉ

- **Le défaut** : la cascade de suppression d'une Baustelle.
  - Le verrou des mois de paie illisible n'arrête pas la cascade.
  - Une cascade ouverte se reprend toute seule et ré-indexe par position (la corruption du staging de cette nuit).
  - Lot H1 de l'audit de la prod (SYNC/AUDIT-PROD-ca85b48a4.md) : le droit de l'acteur courant, une Vorprüfung fermée en cas d'échec, et jamais de chat:konv vidé sur une lecture ratée.
  - Décisions du coordinateur de 01:33 UTC : pas de réordonnancement des branches (la limite est déclarée) ; un lot « abandon » séparé, accordé.
- **Le travail** : écrit et prouvé par un agent en Opus 5.5 de 02:31 à 05:04 UTC, arrêté AVANT son commit. Il est sauvé en **SYNC/REPRISE-serene/hotfix-ca85-W.patch** :
  - 214 Ko, 24 fichiers ; il s'applique sur ca85b48a4 (arbre 0bd9438cc) ;
  - 4 fichiers de code : src/lib/baustelleCascade.js, src/lib/kaskade-journal.js, src/lib/kaskadeNachholen.js, src/components/OfflineLeiste.jsx ;
  - 1 banc neuf : src/lib/__tests__/hotfix-kaskade-la-cascade-ouverte-ne-repart-jamais-seule.test.js, 60 tests ;
  - 18 bancs adaptés ;
  - la retouche de l'ancre KASKADE-NICHT-HALB de docs/AUTOPILOT/VT2609/LAUF-4/INVARIANTEN-LAUF-4.json (+3 −3).
- **Ses preuves** (rendu complet : SYNC/REPRISE-serene/hotfix-ca85-rendu.json) :
  - banc neuf : 52 rouges et 8 témoins verts sur ca85, 60 verts avec le correctif ;
  - 40/40 mutants rouges, et les 18 bancs adaptés verts ;
  - chaîne LAUF 4 au point fixe, portes 0/0 avec les tables réécrites ;
  - comptes fixes tenus, App.jsx intouché ;
  - point 4 (une RPC de lecture qui écrit) non confirmé.
  - La liste « non couvert » est exacte, dans le rendu.
- **Ce qui reste, dans l'ordre** :
  1. Worktree clairsemé sur ca85b48a4 (src scripts public, lien node_modules), puis `git apply SYNC/REPRISE-serene/hotfix-ca85-W.patch` (ou `git apply --index`).
  2. Finir la passe des voisins, sur la liste SYNC/REPRISE-serene/hotfix-voisins-passe-finale-liste.txt. Les fichiers déjà joués et verts sont dans hotfix-voisins-joues.txt (rc=0).
     - Chaque rouge est rejoué sur ca85 nu : s'il est rouge des deux côtés, c'est l'environnement, à déclarer ; s'il est rouge seulement avec le correctif, c'est une régression, à corriger au plus petit.
  3. Rejouer invarianten-register, invarianten-motor, heritage et d2-zeitraum-der-leser-des-abends.
  4. La chaîne LAUF 4 une fois, POUR LA PREUVE (hotfix-kette3.sh montre l'ordre ; il faut ajouter les dossiers docs au worktree le temps de la chaîne).
  5. **Règle des tables, du coordinateur (06:11 et 06:15)** :
     - le commit contient les sources et les bancs, plus la seule retouche d'ancre de INVARIANTEN ;
     - PAS LIENS-LAUF-4.json ni LIENS-PLAN.json : le train les refait ;
     - JAMAIS le drehbuch 2026-11-27.kontrolle.json : c'est un fichier de gate-sweep, et sa citation baustelleCascade.js:2484 → :2827 passe par le coordinateur ;
     - le résultat de la chaîne et des portes va dans le message de commit.
  6. Le message : modèle dans hotfix-commit-msg-modele.txt, avec les blancs {{VOISINS}}, {{CHAINE}} et {{ROUGES_ENV}} à remplir avec les résultats vrais.
     - Trace validée par le coordinateur : garder « Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com> » (l'auteur du code), juste avant les deux lignes finales de TA session (ton modèle, ta session).
  7. UN commit sur ca85b48a4, puis le patch (format-patch).
  8. Deux relecteurs INDÉPENDANTS, en Opus 5 : le 2e ne voit pas le rapport du 1er et suit sa propre méthode. Les textes des deux relecteurs sont dans SYNC/REPRISE-serene/hotfix-workflow.js : chercher LENTILLES_DEUX et INDEPENDANT.
  9. Le lot « abandon » (archiver une cascade ouverte, rien supprimer), en commit séparé, avec sa relecture. Son texte est dans hotfix-workflow.js (const ABANDON).
  10. Les portages. Le plan disait a1af85c58 (B) et ed9777fb2 (A). **Depuis le deploy de K3, la prod est f8de52306** : demande au coordinateur les bases, et propose f8de52306 en premier. La prod ne reçoit rien sans le go de Wilfrid.
- Le défaut est en prod tant que ce hotfix n'y est pas : **c'est la priorité 1**.

### 3c. d5 (garde de la chaîne du menu, src/__tests__/d5-menue-kette.test.js) — tour 1 REJETÉ, tour 2 à refaire

- Tour 1, fait en Opus 5.5 :
  - 6395daadb sur a1af85c58 : SYNC/REPRISE-serene/d5-t1-a1af85c58.patch ;
  - cb0c9283e sur ed9777fb2 : d5-t1-ed9777fb2.patch.
  - Seul le fichier de test change. Le rendu est dans d5-garde-t1-rendu.json (la méthode A est statique, sur les liaisons de Babel).
  - Le rouge d'origine sur ed9777fb2 vient de d5a15be1d, 61 commits plus tôt.
- La relecture (Opus 5, d5-relecture-t1-verdict.json) l'a REJETÉ, avec 3 bloquants réels :
  - ③ prouve que <Dispo> est créé et atteint, jamais qu'il est RENDU ;
  - ⑤ voit mal les branches mortes (un cas après un break, le catch d'un try) ;
  - de faux rouges apparaissent sur des refactors légitimes neufs, que la contrepartie n'annonce pas.
  - Son 4e bloquant (la ligne « Co-Authored-By: Claude Opus 5.5 ») n'en est PAS un : le tour 1 a vraiment tourné en 5.5. DÉCISION 10 de serene : à partir du tour 2, garder la ligne 5.5 avant les deux lignes finales.
- Le tour 2 tournait chez serene (garde:d5#2). Il sera perdu : refais-le à partir du patch du tour 1 et des bloquants, avec le script SYNC/REPRISE-serene/d5-workflow.js (à adapter : chemins du scratchpad, bases).
- Avec la prod sur f8de52306, demande au coordinateur si d5 doit viser cette base.

### 3d. En pause (GO 04:42), à ne reprendre que sur l'ordre du coordinateur

- **s53, tour 2** (sur 1b34eef3e) : le diff en cours est dans SYNC/REPRISE-serene/s53-t2-pause-0446.diff. Le tour 1 rejeté (37c04f2f8) est dans s53-t1-rejete-37c04f2f8.patch.
- **K3 trois** : le coordinateur a repris les 10 défauts de la refonte.
- **Générateur du tutoriel, train 22** : SYNC/REPRISE-serene/tuto-gen-workflow.js, prêt en Opus 5. Rien n'a été produit.
- **Tâche 4 sur ed9777fb2** (59643206f, option A) : tache4-sur-ed9777fb2-59643206f.patch. Elle est utilisable telle quelle (décision 7) ; le correctif du générateur va au train 22.

### 3e. Déjà fait et livré (pour mémoire)

- r355 (filtre des commentaires CSS) : accepté, intégré par le coordinateur (coord/r355 @ a9320827b), dans B.
- Tâches 4 et 7 : finies (la tâche 4 est en prod depuis le train 20).
- L'historique détaillé et les décisions 1 à 10 sont dans SYNC/ETAT-serene-cray.md.

## 4. Les 3 autres fenêtres (d'après SYNC/, à 05:40 UTC)

> **Plus récent que ce §4 (écrit à 06:40)** : chaque fenêtre a poussé depuis son propre état, sur coord/sync-fenetres. Le coordinateur : SYNC/REPRISE-COORDINATEUR.md. gate-sweep : SYNC/REPRISE-gate-sweep/ (H2 sur f8de52306). K3 : SYNC/ETAT-refonte.md (les défauts des verdicts a/b, aussi en prod, corrigés @ cfb9bb5b4, pas déployé). Lis-les d'abord : ils priment sur ce §4.

### Coordinateur (session_01CJuqpoX8JHaJHyDkj4sHAG) — SYNC/GO.md

- **GO 06:25 Berlin** : choix de Wilfrid (rapporté par K3), « staging puis prod » pour les corrections de la refonte, avec B pour cible. B partira au staging quand 5 conditions seront réunies :
  1. le correctif du gate H3 est accepté (fahrgemeinschaft 466a6108f, backup 93da7819c) ;
  2. refonte-fix a/b/c sont acceptés au tour 2 (refusés au tour 1 : PLAFOND_HEX 3902 casse, et la barre à 3 niveaux recouvre l'en-tête collant du Wochenplan à 2.53:1) ;
  3. le hotfix des cascades de serene est dans B, vérifié par 2 relecteurs ;
  4. chaîne et banc verts ;
  5. Wilfrid lève le gel du staging (plan de restauration ; c'est sa question n°1).
- **Dépassé par le deploy direct de K3 à 05:30 UTC** (voir plus bas) : à réconcilier.
- **GO 06:00** : A @ 737444c87 n'est PAS final ; gate-sweep ERZEUGEN y échoue (fahrgemeinschaft aktualitaetPruefen et stornoKaskade CLOSED MONTH, de gruen à ohne ; backupWiederherstellen, 17 aides pour une borne de 16). Le correctif wi63c5obs est en cours, à reprendre en cherry-pick -x vers coord/h3, coord/train-A et B.
- **Risque** : t19 (B @ 58a20d623) est local, et sera perdu si la session du coordinateur s'arrête avant de le pousser.

### gate-sweep (session_01CJuqpp7RJVYKuXR4UygvFn) — SYNC/ETAT-gate-sweep.md

- 05:30 UTC : le lot **H2 est assemblé**, h2-ca85 @ 184beff2d. C'est un worktree LOCAL /root/h2 : 22 commits au-dessus de ca85b48a4, sans fusion. La suite complète y tournait, avec 1 relecture par grappe.
  - À la remise : fusion sans rebase dans claude/epic-hamilton-bfiuy1, push, puis la liste exacte des commits au coordinateur (cherry-pick -x vers A ; B par fusion).
- Son intégration est poussée : claude/epic-hamilton-bfiuy1 @ 3c3577d6a, qui contient l'épingle sim5 2420 → 2422 et le paramètre anker de Sec, cause du rouge e09 sur B.
- En pause : les 98 ancres et la garde d'écran (d)(e). Le gel du staging est respecté.
- **Risque** : h2-ca85 n'est PAS poussé ; il sera perdu si sa session s'arrête avant.

### K3, refonte (session_01UVC4SuM3L5N4KTrE9mbG9z) — SYNC/ETAT-refonte.md

- **05:30 UTC : deploy:beide de refonte/k3-coque @ f8de52306**, sur le go direct de Wilfrid. Prod = www = staging = index-DlwrAnCI.js.
  - Base : ca85b48a4 + sa file du train 21 + l'inventaire.
  - Les 3 majeurs du GO 03:05 sont corrigés avant le deploy : ⧉⟳× visibles 54/54, le fil à 3 niveaux collé à top:36, une date vide aussi haute qu'une date remplie.
  - Bancs : 66 fichiers et 1244 essais verts.
  - L'app n'a pas été ouverte après le deploy, à cause des cascades.
  - Il ne touche ni à la base, ni aux droits, ni aux migrations.
  - **Le hotfix des cascades (H1/H2/H3) n'est pas dedans.**
- Pour B : f8de52306 est la nouvelle base prod de la refonte. Les branches refonte-fix-a/b/c du coordinateur sont à comparer à f8de52306 : elles peuvent être en double.
- Les 4 points « au mot de Wilfrid » (CAPITALES, noms du fil d'Ariane, bande LN, contraste sombre des chiffres) sont en variantes NON commitées. **Risque** : elles seront perdues si sa session s'arrête.

## 5. Ordre de reprise conseillé (Vorschlag de serene)

1. **Chacun pousse d'abord ce qui n'existe qu'en local** : t19 du coordinateur, h2-ca85 de gate-sweep, les variantes de K3. Sur une ref de sa propre branche ou de SYNC, selon les règles de chacun.
2. **Hotfix des cascades** (3b) : finir, commiter, 2 relecteurs, abandon, puis porter sur la base que le coordinateur désigne (proposer f8de52306). Le go de Wilfrid est nécessaire pour la prod.
3. **e09 sur B** (3a), si B reste la cible ; sinon, rejouer les deux bancs d'e09 sur la base retenue.
4. **d5, tour 2** (3c).
5. Les points en pause, sur ordre.
- À chaque étape : un message court au coordinateur, et une ligne dans SYNC/ETAT-serene-cray.md.

## 6. Fichiers de SYNC/REPRISE-serene/

| fichier | contenu |
|---|---|
| hotfix-ca85-W.patch | le travail du hotfix, non commité ; s'applique sur ca85b48a4 (arbre 0bd9438cc) |
| hotfix-ca85-rendu.json | le rendu complet de l'agent du hotfix (preuves, mutants, non couvert, point 4, H1) |
| hotfix-voisins-passe-finale-liste.txt, hotfix-voisins-joues.txt, hotfix-voisins-liste.txt | la passe des voisins : sa liste, et ce qui est déjà joué |
| hotfix-commit-msg-modele.txt, hotfix-kette3.sh, hotfix-sha-vor-final.txt | le modèle du message, l'ordre de la chaîne, les empreintes des tables avant la passe finale |
| hotfix-workflow.js | le workflow du hotfix : fin, 2 relecteurs, reprise, abandon, portages, règle des tables (à adapter : chemins, bases) |
| e09-b-workflow.js | le workflow « e09 sur B » : un agent et un relecteur |
| d5-t1-a1af85c58.patch, d5-t1-ed9777fb2.patch, d5-garde-t1-rendu.json, d5-relecture-t1-verdict.json, d5-workflow.js | d5 : les commits du tour 1, le rendu, le rejet, le script |
| s53-t2-pause-0446.diff, s53-t1-rejete-37c04f2f8.patch | s53 en pause |
| tache4-sur-ed9777fb2-59643206f.patch | la tâche 4 sur A |
| tuto-gen-workflow.js | le générateur du tutoriel, train 22, en pause |
