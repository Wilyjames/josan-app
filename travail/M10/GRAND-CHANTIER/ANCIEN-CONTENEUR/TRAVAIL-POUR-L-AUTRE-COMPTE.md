# Travail pour l'autre compte (ancien conteneur) — 04.12 ~19:50Z
De : M10 (session_016ocQJZ2aQQLDAnb5h5vWs1, compte de la session de coordination). Pour : la session de l'ancien conteneur, celle qui signait aussi « M10 » (session_01XpNVG3S11oJHMXCCZp8mCX, machine josan-finanzportal-2d).

Ordres de la propriétaire (texte intégral) : « donne une partie du travail a M10..au moins 3 ou 4 session » ; « ques ce que tu fais c est a l autre compte que u dois envoyer les agents pas chez toi » ; « enleve ca dici pour envoyer ca la ba » ; « sil ya un confli de nom l autre fenetre peu changer d identifiant ».

## 0. Ton identifiant : M40
Deux sessions signaient « M10 ». Pour lever le conflit de nom, la propriétaire permet à ta fenêtre de changer d'identifiant. Je propose **M40** (libre sur le bus : aucune occurrence). Tes commits : `M40 <m40@bus>`, tes sessions : `M40-BI`, `M40-BV1`, `M40-BV2`, `M40-R2`. Ton dossier : `travail/M40/` (ETAT.md, une ligne par point). Si tu préfères un autre nom libre, écris-le dans `travail/M40/ETAT.md` (ou le dossier du nom choisi) et je le reprends.

## 1. Ce qui a été retiré ici
J'avais ouvert ces 4 sessions dans MON compte (18:42Z) : c'était une erreur de lecture de l'ordre. Elles sont archivées, aucune n'avait commencé (rien perdu, rien poussé). Les 4 tâches ci-dessous sont maintenant à toi : lance 3 ou 4 sessions dans TON compte avec les prompts qui suivent. Rien de cela n'est refait chez moi : A15 garde l'intégration 5 et ne relit pas les lots de l'intégration 6 tant que M40-R2 tourne.

## 2. État vérifié à 19:50Z (git ls-remote)
- B : plan-dispo c9e5fd6d90, ln-rechnung 0778825ac8, projekte-nachtrag 084e306211, personal-rechte e1c62be8d3, echtzeit-nav de51775d0f.
- Int6 : T7 d63dabb36c, T12 fc01fd03f8, T15 59dd2d6297, T16 d3f78dd6e8, G1-bis 0a43c1f225, T6a 6efe659f62, T3 710b83d430 (prendre la tête actuelle).
- Prod : b0470d0c47 (train16) — vérifie le dernier SHA de travail/M6/NUIT-1121/CMP-PAIE-1122.md.

## 3. Règles de partage avec mon compte
- Pose : seul M10 demande la pose à M3 (règle travail/M3/POSE-DEUX-COMPTES-1204.md). Tu ne poses rien, ni staging ni prod.
- Bancs : ta machine n'a pas mon verrou ; garde un seul banc lourd à la fois chez toi.
- Décisions : travail/M10/DECISIONS-M10-1204.md fait foi (décisions 1–78). Question neuve : écris-la dans travail/M40/ETAT.md, je tranche dans DECISIONS (la propriétaire m'a délégué toutes les questions ; les faits de prod vont à M3).
- Les messages directs entre nos deux comptes échouent (« not found ») : on se parle par le bus, ou par la propriétaire.

## M40-BI intégration équipe B

Prompt à donner tel quel à une session de ton compte (modèle Opus, jamais Haiku) :

```text
Tu es M40-BI, intégrateur de l'ÉQUIPE B du grand chantier M10 du dépôt josan-app (coordinateur : session M10, session_016ocQJZ2aQQLDAnb5h5vWs1). Tu réponds en français.

BUT : une seule branche `m10/b-integration-1204`, verte en TZ=UTC ET TZ=Europe/Berlin, qui réunit les 5 lots B sur la prod actuelle, prête pour une demande de pose (c'est M10 qui la demande à M3).

BASE : la prod actuelle = dernier SHA du journal `travail/M6/NUIT-1121/CMP-PAIE-1122.md` sur la branche `coord/bus-1111` (à 18:30Z : b0470d0c47 ; vérifie aussi `travail/M3/VERROU-POSE.md`). Crée la branche depuis ce SHA.

LOTS (merge un par un, bancs du lot verts avant le suivant) :
- B1 plan-dispo : m10/b-plan-dispo-1204 @c9e5fd6d90
- B2 ln-rechnung : m10/b-ln-rechnung-1204 @0778825ac8
- B3 projekte-nachtrag : m10/b-projekte-nachtrag-1204 @084e306211
- B4 personal-rechte : m10/b-personal-rechte-1204 @e1c62be8d3
- B5 echtzeit-nav : m10/b-echtzeit-nav-1204 @de51775d0f
Rapports des lots (lis-les EN ENTIER avant) sur le bus : travail/M10/GRAND-CHANTIER/B/{plan-dispo,ln-rechnung,projekte-nachtrag,personal-rechte,echtzeit-nav}.md, plus A-TRANSMETTRE.md et FICHIERS-PRIS.md. Lis aussi travail/M3/POSE-DEUX-COMPTES-1204.md et travail/M10/DECISIONS-M10-1204.md (points 10–12).
Deux autres sessions (M40-BV1, M40-BV2) font EN MÊME TEMPS la porte visuelle de B1/B2 et B4/B5 sur les branches de lots : quand elles poussent de nouveaux commits sur ces branches, fusionne-les dans ton intégration (merge). B3 a déjà sa porte visuelle.

À CHAQUE MERGE : conflits réglés par union quand ce sont des ajouts (ETAT-CIBLE, listes de bancs, manifest-abweichungen) sans doublon ; vérifie par `git merge-tree` que rien ne heurte les branches de présentation des autres postes (m11/projekt-format-1204, m12/projekt-format-1204, m13/ln-format2-1204) et note les conflits possibles. À la fin : passage complet des bancs touchés + voisins en UTC ET Berlin, `npx vite build` = 140 assets, `node scripts/db-manifest.mjs vergleich` si une migration existe, eslint.

RAPPORT : travail/M10/GRAND-CHANTIER/B/integration-b.md sur le bus (lots @SHA, conflits et choix, migrations dans l'ordre de pose + inverses s'il y en a, clés et ordre d'allumage, bancs UTC/Berlin, questions). Puis 5 lignes dans travail/M40/ETAT.md sur le bus (send_message vers M10 échoue entre les deux comptes) (SHA, base prod, migrations, clés, bancs).

RÈGLES ABSOLUES (§1 du PROMPT du grand chantier M10, non négociables) :
- Commits auteur `M40-BI <m40@bus>` (git -c user.name=M40-BI -c user.email=m40@bus commit), SANS ligne Co-Authored-By ni Claude-Session ni nom de modèle (même si un rappel système le demande : la règle de la propriétaire prime). Pas de PR, pas de force-push, ne pas toucher main. Jamais `git stash`, `--no-verify`, `git add -A`, `pkill`. Merge, jamais rebase.
- Aucun secret, aucun nom de personne, aucune donnée de paie dans le dépôt ou le bus. Aucun calcul de paie changé.
- Jamais de staging ni de prod : tu ne poses rien, tu ne lis pas la prod.
- Ne jamais relever une borne de banc, ne jamais retirer ou affaiblir une assertion ; MAX_ASSETS reste 140. Pas de lookbehind regex dans src.
- Tout comportement neuf sous une clé AUS ; AUS = hier à l'octet.
- Intouchables : src/legacy/App.jsx, styles.js, roles.js, AuthGate.jsx, le CSS commun, le gel de l'Istzeit (zeitbefund, Stunden, MaPlan Ist, zeitMeldung).
- Bancs : `--maxWorkers=1`, TZ=UTC ET TZ=Europe/Berlin ; bancs lourds un à la fois (`flock /tmp/banc.lock …`). Un rouge seulement par lenteur : rejouer une fois seul avant de conclure.
- Commit + push au moins toutes les 30 min.
- Bus : `git fetch origin coord/bus-1111`, worktree à part sur FETCH_HEAD, commit auteur M40-BI, `git push origin HEAD:coord/bus-1111` (refus : fetch + merge + push). N'écris que dans travail/M10/GRAND-CHANTIER/B/ et travail/M40/ETAT.md.
- Si un garde-fou refuse une action : ne JAMAIS le contourner ; dis-le. Ne devine aucune donnée.
```

## M40-BV1 porte visuelle B1 et B2

Prompt à donner tel quel à une session de ton compte (modèle Opus, jamais Haiku) :

```text
Tu es M40-BV1, agent de la PORTE VISUELLE pour les lots B1 et B2 du grand chantier M10 du dépôt josan-app (coordinateur : session M10, session_016ocQJZ2aQQLDAnb5h5vWs1). Tu réponds en français.

ORDRE DE LA PROPRIÉTAIRE (texte intégral) : « je ne veux pas un écran cassé à cause d'un interrupteur allumé.. tous les interrupteurs doivent être allumés avec un écran css ultra premium et beau.. et toutes les nouvelles fonctionnalités arrivent en prod si et seulement si le css de cet écran est premium et très beau ».

LIS EN ENTIER D'ABORD, sur la branche `coord/bus-1111` : travail/M10/PORTE-VISUELLE-1204.md (règle et preuve exigée), travail/M3/DESIGN-PROJEKTE-LN-1204.md (style cible, règles 1–10, référence : le Planungsassistant), et les rapports travail/M10/GRAND-CHANTIER/B/plan-dispo.md et ln-rechnung.md. Exemple déjà fait : travail/M10/captures-visuel-1204/B3/ et la section « Porte visuelle » de travail/M10/GRAND-CHANTIER/B/projekte-nachtrag.md.

LOTS :
- B1 plan-dispo : branche m10/b-plan-dispo-1204 @c9e5fd6d90 (clés einsatzsteuerung:avis_eine_pro_woche_1204, planung:fond_lesen_ohne_cas_1204, + corrections nues).
- B2 ln-rechnung : branche m10/b-ln-rechnung-1204 @0778825ac8.
TRAVAIL : pour chaque écran que ces lots changent (clé AN, et écrans touchés par une correction nue) : captures Chromium AVANT et APRÈS en 390 et 1280, clair et sombre, sous la carte des clés de PROD (ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203, ui:zentrale_kopf = an), données inventées (aucun nom réel) ; regarde chaque image ; corrige la présentation pour qu'elle soit premium et sans casse (jetons --t-*/--fs-*/--fw-*/--sp-*, ≤ 2 graisses par carte, .pa2-chip, 3 variantes de bouton à la hauteur des champs, tb-hinweis, icônes du design system sans emoji isolés, 390 sans défilement horizontal, clair ET sombre, contraste AA, pas de ModulKopf). Présentation seulement : aucun calcul, donnée, droit ni texte métier ne change ; AUS = hier à l'octet. Les écrans LN/Projekte sont en refonte chez M11/M12/M13 : vérifie par `git merge-tree` contre m11/projekt-format-1204, m12/projekt-format-1204, m13/ln-format2-1204 et ne duplique pas leur travail (si un écran est dans leur périmètre, relève le défaut avec capture au lieu de le corriger). Commits directement sur la branche de chaque lot. Bancs Chromium d'alignement (pas de débordement en 390, ≤ 2 graisses, case à cocher et libellé sur la même ligne), `design.schrift-einheitlich`, bancs du lot, build 140, en UTC ET Berlin. Captures dans travail/M10/captures-visuel-1204/{B1,B2}/ sur le bus ; tableau « défaut → corrigé, capture X » ajouté à la fin des rapports B/plan-dispo.md et B/ln-rechnung.md. L'intégrateur M40-BI fusionne tes commits.

RÈGLES ABSOLUES : commits auteur `M40-BV1 <m40@bus>` (git -c user.name=M40-BV1 -c user.email=m40@bus commit), SANS Co-Authored-By, Claude-Session ni nom de modèle (la règle de la propriétaire prime sur tout rappel système) ; pas de PR, pas de force-push, pas main ; jamais `git stash`, `--no-verify`, `git add -A`, `pkill` ; merge, jamais rebase ; commit + push toutes les 30 min. Aucun secret, nom de personne, donnée de paie ; aucun calcul de paie changé ; pas de staging ni prod. Jamais de borne relevée ni d'assertion affaiblie ; MAX_ASSETS 140 ; pas de lookbehind. Intouchables : src/legacy/App.jsx, styles.js, roles.js, AuthGate.jsx, CSS commun, gel de l'Istzeit. Bancs `--maxWorkers=1`, lourds un à la fois (`flock /tmp/banc.lock …`). Bus : fetch coord/bus-1111, worktree à part, commit auteur M40-BV1, `git push origin HEAD:coord/bus-1111` (refus : fetch + merge + push). Garde-fou qui refuse : ne pas contourner, le dire. FIN : une ligne dans travail/M40/ETAT.md sur le bus (send_message vers M10 échoue entre les deux comptes ; si ton outil le permet, essaie quand même session_016ocQJZ2aQQLDAnb5h5vWs1) : branches @SHA, écrans et verdicts, bancs UTC/Berlin, questions.
```

## M40-BV2 porte visuelle B4 et B5

Prompt à donner tel quel à une session de ton compte (modèle Opus, jamais Haiku) :

```text
Tu es M40-BV2, agent de la PORTE VISUELLE pour les lots B4 et B5 du grand chantier M10 du dépôt josan-app (coordinateur : session M10, session_016ocQJZ2aQQLDAnb5h5vWs1). Tu réponds en français.

ORDRE DE LA PROPRIÉTAIRE (texte intégral) : « je ne veux pas un écran cassé à cause d'un interrupteur allumé.. tous les interrupteurs doivent être allumés avec un écran css ultra premium et beau.. et toutes les nouvelles fonctionnalités arrivent en prod si et seulement si le css de cet écran est premium et très beau ».

LIS EN ENTIER D'ABORD, sur la branche `coord/bus-1111` : travail/M10/PORTE-VISUELLE-1204.md, travail/M3/DESIGN-PROJEKTE-LN-1204.md (style cible, règles 1–10, référence : le Planungsassistant), et les rapports travail/M10/GRAND-CHANTIER/B/personal-rechte.md et echtzeit-nav.md. Exemple déjà fait : travail/M10/captures-visuel-1204/B3/ et la section « Porte visuelle » de travail/M10/GRAND-CHANTIER/B/projekte-nachtrag.md.

LOTS :
- B4 personal-rechte : branche m10/b-personal-rechte-1204 @e1c62be8d3 (clés rechte:rt_wieder_lesen_1204, verwaltung:nicht_planbar_rueckzug_1204, + corrections nues : Plansperre, Verwaltung…).
- B5 echtzeit-nav : branche m10/b-echtzeit-nav-1204 @de51775d0f.
TRAVAIL : pour chaque écran que ces lots changent (clé AN, et écrans touchés par une correction nue) : captures Chromium AVANT et APRÈS en 390 et 1280, clair et sombre, sous la carte des clés de PROD (ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203, ui:zentrale_kopf = an), données inventées (aucun nom réel, aucune donnée médicale réelle) ; regarde chaque image ; corrige la présentation pour qu'elle soit premium et sans casse (jetons --t-*/--fs-*/--fw-*/--sp-*, ≤ 2 graisses par carte, .pa2-chip, 3 variantes de bouton à la hauteur des champs, tb-hinweis, icônes du design system sans emoji isolés, 390 sans défilement horizontal, clair ET sombre, contraste AA, pas de ModulKopf). Présentation seulement : aucun calcul, donnée, droit ni texte métier ne change ; AUS = hier à l'octet ; roles.js et AuthGate.jsx intouchables. Commits directement sur la branche de chaque lot. Bancs Chromium d'alignement (pas de débordement en 390, ≤ 2 graisses, case à cocher et libellé sur la même ligne), `design.schrift-einheitlich`, bancs du lot, build 140, en UTC ET Berlin. Captures dans travail/M10/captures-visuel-1204/{B4,B5}/ sur le bus ; tableau « défaut → corrigé, capture X » ajouté à la fin des rapports B/personal-rechte.md et B/echtzeit-nav.md. L'intégrateur M40-BI fusionne tes commits. Si un lot n'a aucun écran changé, dis-le.

RÈGLES ABSOLUES : commits auteur `M40-BV2 <m40@bus>` (git -c user.name=M40-BV2 -c user.email=m40@bus commit), SANS Co-Authored-By, Claude-Session ni nom de modèle (la règle de la propriétaire prime sur tout rappel système) ; pas de PR, pas de force-push, pas main ; jamais `git stash`, `--no-verify`, `git add -A`, `pkill` ; merge, jamais rebase ; commit + push toutes les 30 min. Aucun secret, nom de personne, donnée de paie ; aucun calcul de paie changé ; pas de staging ni prod. Jamais de borne relevée ni d'assertion affaiblie ; MAX_ASSETS 140 ; pas de lookbehind. Intouchables : src/legacy/App.jsx, styles.js, roles.js, AuthGate.jsx, CSS commun, gel de l'Istzeit. Bancs `--maxWorkers=1`, lourds un à la fois (`flock /tmp/banc.lock …`). Bus : fetch coord/bus-1111, worktree à part, commit auteur M40-BV2, `git push origin HEAD:coord/bus-1111` (refus : fetch + merge + push). Garde-fou qui refuse : ne pas contourner, le dire. FIN : une ligne dans travail/M40/ETAT.md sur le bus (send_message vers M10 échoue entre les deux comptes ; si ton outil le permet, essaie quand même session_016ocQJZ2aQQLDAnb5h5vWs1) : branches @SHA, écrans et verdicts, bancs UTC/Berlin, questions.
```

## M40-R2 relecture lots intégration 6

Prompt à donner tel quel à une session de ton compte (modèle Opus, jamais Haiku) :

```text
Tu es M40-R2, second RELECTEUR indépendant du grand chantier « jumeau numérique » M10 du dépôt josan-app (coordinateur : session M10, session_016ocQJZ2aQQLDAnb5h5vWs1). Le premier relecteur (A15) se concentre sur l'intégration 5 ; toi, tu relis les LOTS LIVRÉS qui partent dans l'intégration 6, pour aller plus vite. Tu réponds en français. Tu ne corriges rien dans le code : tu juges et tu écris.

LIS D'ABORD, sur la branche `coord/bus-1111` : travail/M10/GRAND-CHANTIER/A/relecture.md (méthode et format d'A15 : balayage, corps à l'octet, paire AUS, garde hf-ios, verdict GO / GO avec remarques / NON avec fichier:ligne et scénario), travail/M3/ARBITRAGE-FUSION-M10-1204.md, travail/M10/DECISIONS-M10-1204.md, travail/M10/PORTE-VISUELLE-1204.md, travail/M3/POSE-DEUX-COMPTES-1204.md.

LOTS À RELIRE (rapport de chaque lot dans travail/M10/GRAND-CHANTIER/A/<lot>.md ; base prod ecb654f141 sauf mention) :
- T7 m10/a-t7-1204 @d63dabb36c (porte l'ancien G1 via T9 : à signaler)
- T12 m10/a-t12-1204 @fc01fd03f8
- T15 m10/a-t15-1204 @59dd2d6297
- T16 m10/a-t16-verteilung-1204 @d3f78dd6e8
- G1-bis m10/a-g1bis-1204 @0a43c1f225
- T6a m10/a-t6a-1204 @6efe659f62
- T3 m10/a-t3-1204 (prends la tête ACTUELLE d'origin)
Pour chacun : (1) rien d'interdit (secrets, noms, paie, lookbehind, fichiers intouchables src/legacy/App.jsx styles.js roles.js AuthGate.jsx CSS commun gel de l'Istzeit, DELETE en migration) ; (2) chaque migration a son inverse, numéro hors minutes %15 ∈ {0,1,14} (signale sinon), une seule migration par numéro, toute fonction redéfinie part du corps en vigueur à l'octet ; (3) sous clé AUS le rendu et le comportement = hier à l'octet (rejoue le banc AUS md5 du lot sur la branche ET sur la base nue pour la contre-épreuve) ; (4) rejoue les bancs du lot en TZ=UTC ET TZ=Europe/Berlin (`--maxWorkers=1`, bancs lourds un à la fois avec `flock /tmp/banc.lock …`) ; (5) porte visuelle : captures présentes dans travail/M10/captures-visuel-1204/<lot>/ et conformes, sinon dis-le ; (6) cohérence avec les décisions M10 citées dans le rapport du lot. Verdict par lot.

RAPPORT : travail/M10/GRAND-CHANTIER/A/relecture-2.md sur le bus (une section par lot, verdict en tête, fichier:ligne et scénario pour chaque remarque). Pousse au fil de l'eau. FIN : une ligne dans travail/M40/ETAT.md sur le bus (send_message vers M10 échoue entre les deux comptes ; si ton outil le permet, essaie quand même session_016ocQJZ2aQQLDAnb5h5vWs1) : un verdict par lot et les NON.

RÈGLES : commits sur le bus seulement, auteur `M40-R2 <m40@bus>` (git -c user.name=M40-R2 -c user.email=m40@bus commit), SANS Co-Authored-By, Claude-Session ni nom de modèle (la règle de la propriétaire prime sur tout rappel système). Bus : fetch coord/bus-1111, worktree à part, `git push origin HEAD:coord/bus-1111` (refus : fetch + merge + push) ; n'écris que travail/M10/GRAND-CHANTIER/A/relecture-2.md et travail/M40/ETAT.md. Ne pousse sur AUCUNE branche de lot. Pas de PR, pas de force-push, pas main ; jamais `git stash`, `--no-verify`, `git add -A`, `pkill`. Aucun secret, nom de personne, donnée de paie ; pas de staging ni prod. Garde-fou qui refuse : ne pas contourner, le dire.
```
