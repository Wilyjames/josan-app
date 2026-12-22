# C2-CSS-RESSOURCEN — état (mis à jour et poussé toutes les 10 min)

## 1. Identité
- Nom : C2-CSS-RESSOURCEN, fenêtre fille de COORD2 (session_013TyqLHrk3FbtwnUwvU93ET), compte 2. Ma session : session_013TyqLJCn433xmxD83Lgf1s.
- Mission reçue (texte de COORD2, résumé fidèle) : revoir et aligner le CSS des écrans Kraftstoff et Unterkunft, et des onglets
  Material, Unterkunft et Kraftstoff, sur le style V2 déjà appliqué aux autres pages (même grille, mêmes jetons, cartes,
  typographie, mobile d'abord). Ce qu'ajoute une clé va en bas de page. Chaque paquet derrière une clé `css:<nom>_1222` AUS,
  fiche docs/schalter/<clé>.md avec « Empfehlung: an ». AUS = identique à l'octet. Pas de <select>, pas de px sauf 1px,
  dates TT.MM.JJJJ, « nicht gelesen ». Branches c2/css-ressourcen-pN-1222. Paquet prêt : lot_fini.py → CONTROLE-OK,
  ligne PRÊT dans compte2/PRETS.md, message à COORD2.
- Base de travail : prod h86 = a638160e5ba (reprise/c2-hotfix-h86-1221).

## 2. STATUT
en cours — relevé — 22.12.2026 (début)

## 3. PASSÉ
- Lu EXIGENCES-CHEF-1221.md, 00-COORD2.md, CSS-PAGES-V2-1221.md, REMISE-CSS-V2.md (modèle : src/modules/v2/ansicht/seiten1221.js).

## 4. EN CE MOMENT
- Relevé des fichiers (bureau : views fuel / material / unterkunft ; téléphone : maB3 TankMa, MaterialMa, Unterkunft MA).
- Worktree : /home/user/josan-app (branche reprise/c2-hotfix-h86-1221, propre). Rien de non commité.

## 5. PROCHAINES ÉTAPES
1. Relevé écrit (fichiers, style actuel, écarts V2) : docs/plan-1217/compte2/CSS-RESSOURCEN-1222.md.
2. Paquet 1 (Kraftstoff), paquet 2 (Unterkunft), paquet 3 (Material).

## 6. RESTE
Tout (relevé, P1, P2, P3).

## 7. COMMENT REPRENDRE
- `git fetch origin reprise/c2-hotfix-h86-1221 reprise/plan-1217` ; bus dans `$S/bus`.
- Branches c2/css-ressourcen-pN-1222 (aucune encore).
