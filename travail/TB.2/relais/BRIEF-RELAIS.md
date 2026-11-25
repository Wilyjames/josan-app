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
5. **Réserve** — prend le rôle bloqué le plus long, ou plus tard le lot Design (après la prod complète).
