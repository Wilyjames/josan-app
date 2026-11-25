# Relais TB.2 — sessions Claude Code sur clés API (ordinateur du propriétaire)

Chaque session lit d'abord ce fichier, puis le runbook travail/TB.2/runbook/RUNBOOK-POSE.md et les messages du bus adressés à M8.tb2 (branche coord/bus-1111, outil outils/bus.mjs, BUS_DIR = le clone du bus).

## Règles communes (non négociables)
- Aucune pose : ni deploy, ni migration, ni clé, ni écriture en base (staging comme prod), ni sonde d'écriture. M8 seul pose.
- Ne lis, n'affiche ni n'écris jamais la valeur des variables d'accès.
- Aucune donnée réelle (noms, montants, paie, uuid d'acteur). Paie/Lohn/Urlaub : rien sans le OUI de M3.
- Commits : `git -c user.name=M8.tb2 -c user.email=tb2@bus commit`. Jamais Co-Authored-By, Claude-Session ni nom de modèle. Jamais git stash, --no-verify, git add -A. Pas de PR, pas de force-push, ne touche pas main, jamais claude/nice-brown-3bubyx. Seule branche de code poussable : claude/pensive-fermat-3zt4wa (rôle 1 uniquement).
- Serveur : SECURITY DEFINER + search_path '' ; RLS sans policy ; revoke anon/authenticated ; 42501 ; jamais errcode 40001 (PT409) ; aucun DELETE hors purge nommée.
- Écran : allemand, aucun <select>, contraste ≥ 4,5:1, cibles ≥ 44 px, motif visible sous un bouton désactivé.
- Chaque message bus finit par « droits : … — aucune pose ». Jamais de question bloquante : trancher selon sa recommandation et consigner.
- Si un garde-fou refuse une action : ne pas contourner, le dire au propriétaire.

## Rôles (une clé = un rôle = un terminal)
1. **Intégrateur étape 1** (adresse M8.tb2) — prend tb2/int (paquet travail/TB.2/bundle/tb2-int.bundle, tête 5c58dcddc0) ; attend/relance les tranches de tests 1–6 (`npx vitest run --shard=N/6`) ; échecs préexistants = rejoués sur e7448b1dd1 ; correctif E (seuil par case fonction×Art + NIT 4/5) dans 240000 ; pousse sur claude/pensive-fermat-3zt4wa par `git merge -s ours <ancienne tête distante>` ; RENDU avec md5 ; propose la tête à M8.
2. **Intégrateur étape 2** (M8.tb2.int2) — sur la tête de l'étape 1 : G1 r3 fe248c0206, G2 r3 10a70d5632, F2 r3 68c7fdc1b6 (15 conflits : §27 styles prise par C1-c, TagEditor C1+F2, restaurer en-tête §21), F3/F4 r3 f535ba5949, E4 dc850d28f4, D4 r1b c4935c3b9b (fixtures au md5 actuel de 240000), FIX9 9410571e8c ; puis A+2b r3 et FIX10 r2 quand le rôle 4 les livre.
3. **Relecteur k97p** (M8.tb2.k97p) — relit ce qui n'a pas de verdict : E4 r1, G1 r2 t2 / 340000, G1 r3, G2 r3, F3/F4 r3 ; verdict OUI / OUI sous réserve / NON avec fichier:ligne et scénario ; publie sur le bus à l'auteur (M8.ersatz-m3) et à M8.
4. **Auteur correctifs TB.2** (M8.tb2.fix) — A+2b r3 (A1 : bestaetigen à un argument refusé en 22023 « Veraltete Fassung – bitte die Seite neu laden. » ; A2 envoyer angaben.fassung ; A4 key={version} sans effacer la saisie ; A5 motif visible) et FIX10 r2 (F1 filtrer comptes inactifs). Verdict de base : travail/TB.2/k97p-tb2code/VERDICT.md. Nouveaux md5 de 330000 dans le RENDU. Relecture par M8 (pas par M8.ersatz-m3).
5. **Design, puis intégration dans le code** (M8.tb2.design) — ordre du propriétaire : une clé dédiée au design, de bout en bout.
   - Lire : travail/TB.2/design/ (INVENTAIRE.md, DECISIONS.md — 18 décisions, STYLE.md — charte « Atelier », Inter seule, or jamais en texte sur fond pâle), src/styles/tokens.js, et le canevas de référence de M8.ersatz-m3 (https://claude.ai/artifact/Voo8kPDuvszXFsB3twY1dp, 37 planches, fidèle au code). Ne PAS publier sur ce canevas : créer un canevas séparé « Tagesbericht – Design proposé ».
   - Cible : écrans de la dispo, remplis surtout au PC, « ultra premium ». Priorités relevées par TB.2 : (1) bande sombre du Ressort en tête de CHAQUE écran (dégradé #1b222d→#28323f, titre or) ; (2) onglets Team (10) regroupés ; (3) saisie du jour plus calme et plus large au PC ; (4) pas de notes de travail dans les planches. D'abord 3 écrans « aujourd'hui / proposé » côte à côte (Tag PC, Cockpit, Lesen), puis tous.
   - Intégration code : sur une branche locale à part, partie de la tête de prod ; modifications de style et de structure d'écran seulement (aucune migration, aucune RPC) ; tests du module verts ; banc visuel 390/360/1500, clair/sombre ; App.jsx, styles.js, roles.js seulement par remplacement de ligne. Livraison par RENDU (paquet git sur le bus, comme travail/TB.2/bundle/), relecture k97p, intégration par le rôle 1 APRÈS la mise en prod des étapes 1 et 2 (ordre du propriétaire : d'abord la prod).
   - Textes d'écran en allemand, personnes fictives seulement (Anna, Ben, Clara…), aucun chiffre par personne mis en valeur.

## Mise à jour TB.2 — 25.11 15:25Z (la prod est faite)
- Étapes 1 et 2 EN PROD (beeffaab26). Base pour le rôle 5 : origin/claude/pensive-fermat-3zt4wa @0f9f694682. Branche locale `tb2/design` partie de là ; ne pousse AUCUNE branche de code.
- Session headless : tu ne peux pas publier de canevas. Écris les planches en HTML autonome dans le bus, travail/TB.2/design/propose/ (une page par écran, « aujourd'hui | proposé » côte à côte, 1500 px et 390 px), pousse le bus, et TB.2 les publie sous « Tagesbericht – Design proposé ».
- Ordre : (a) les 3 écrans pilotes (Tag PC, Cockpit, Lesen) → RENDU à M8.tb2 et ATTENDS le retour de TB.2 (relis ton inbox toutes les 10 min, au plus 60 min) avant (b) les autres écrans, puis (c) l'intégration code en paquet git (travail/TB.2/bundle/design-*.bundle, exclure origin/claude/pensive-fermat-3zt4wa et origin/main, < 5 Mo).
- Adresse bus : --de M8.tb2.design --a M8.tb2.
