# ORGANISATION « ZÉRO OUBLI » — ordre du Chef 19.12 03:05Z

> « Tous les lots depuis 1 semaine réintégrés en prod, rien de ce qui se fait aujourd'hui oublié, tout en prod avec les clés allumées, sauf ce que le Chef a interdit. »

## 1. Périmètre
- **Branches** : TOUTE branche origin/* (reprise/, z1/, m3/, dok/, ultra/, coord/, c2-…) poussée depuis le **2026-12-12**, des deux comptes.
- **Clés** : toute clé lue par le code de prod et encore AUS en prod.

## 2. Registre unique (rien ailleurs ne compte)
- `LIVRAISON-COMPLETE.md` §A = une ligne par branche, verdict obligatoire : **LIVRER (n° POSE-N)** / **DÉJÀ DEDANS** (git cherry = 0 commit nouveau) / **REMPLACÉE par n°** / **DOCS-BANC (n°)** / **ABANDONNÉE (raison)** / **EN COURS (fenêtre)**.
- `LIVRAISON-COMPLETE.md` §B = une ligne par clé : **ALLUMER** (verdict CSS vert) / **CORRIGER (branche)** / **INTERDIT CHEF** / **ALLUMÉE (date)**.
- `POSE-N-LISTE.md` = file d'intégration, un n° par lot PRÊT, posé par B dans l'essai.

## 3. Règles strictes
1. **Tout PRÊT** reçu par COORD → n° POSE-N **dans la même sync** → B le pose dans la vague suivante.
2. **À chaque sync (15 min)** COORD lance `docs/plan-1217/outils/oublis.sh` (PROD=<sha prod>) : **SANS-VERDICT doit tendre vers 0**. Chaque branche SANS-VERDICT a un propriétaire nommé ci-dessous ; la fenêtre écrit son verdict en §A avant la sync suivante.
3. Une branche qu'une fenêtre pousse doit être annoncée par PRÊT (ou WIP dans sa SYNC) : sinon elle apparaît SANS-VERDICT et la fenêtre est relancée.
4. **Chemin vers la prod** : essai B (série complète UTC+Berlin, skipped = rouge, build factice 0 hôte) → staging → prod → smoke 8/8 + logs. Les correctifs urgents sur base prod partent en hotfix (pose-1219-hotfixN) sans attendre la pose n.
5. **Clés** : après la pose n en prod, toutes les clés §B ALLUMER passent par paquets de ~10 : staging → vérif CSS (360/390/414/1280, clair/sombre, 5 bureau + 1 MA) → prod → smoke + logs. Une clé n'est jamais allumée sans verdict CSS.
6. Aucun verdict « ABANDONNÉE » sans raison écrite (paie, doublon nommé, remplacée par sha).

## 4. INTERDIT CHEF (ne va jamais en prod / ne s'allume jamais)
- Toute la **paie** (lohn*, autopilot:lohn/paie, vernetzung:wirkung_lohn, branches lohn-*, c8-k5-tb-lohn) ; **Projekte** non automatisés.
- autopilot_terrain_1214:meldung_gf ; autopilot:geld_1214 (argent : seulement si le Chef le demande) ; clés de banc ; clés verrouillées (tagesbericht:datenschutz, aufbewahrung_loeschen, netz:testmodus_1201, netz:qe_saisie_1202).
- Comptes Ali Busmaa et Mohamed Zakhnini : non touchés.
- Pas de Planspiel pour le Mitarbeiter (sa Liste seulement).

## 5. Relevé du 19.12 03:05Z (`outils/oublis-1219-0305.txt` : nb de commits non présents dans l'essai, branche, sha, date)
- 230 branches non fusionnées depuis le 12.12 : **144 avec verdict**, **86 SANS-VERDICT**.

| Propriétaire | Branches SANS-VERDICT à classer |
|---|---|
| ROUGES | z1/* (40) |
| RECETTE | reprise/* du 12–16.12 (16) + m3/* (3) + dok/* (2) + ultra/* (1) + coord/bus-1111 (1, bus : DOCS) |
| COMPTE 2 | reprise/c2-* SANS-VERDICT (15) |
| COORD | lots du jour en cours : pose-1219-hotfix2, v2-visuel, planspiel-vorladen-2, terrain-a4, recette-pose-n, dossier-a61-analyse, rollen-inventar-ps3 (EN COURS) |
