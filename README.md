# ⚠️ NOUVEAU APRÈS « BASCULE FAITE » (06.11, 19:50–20:35) — À LIRE EN PREMIER
1. **HOTFIX PROD, PRIORITÉ 1 :** lots/hotfix-schicht-sichtbarkeit.md.
   - Problème : des Schichten sont visibles, et même bestätigbar dans le passé, sans « Plan senden ».
   - Le Zwilling doit rester actif jusqu'à sa désactivation.
   - La confirmation se fait à la SEMAINE (pas au mois), et seulement l'update après un changement.
2. **AUDIT, priorité 2 :** toutes les fonctions enlevées depuis le changement de présentation (be62c5417, 03.11 → prod 0da52d588). Méthode : coord/kanal ANTWORTEN.md, bloc 20:20.
3. **Chantiers SERVEUR non commencés :** lots/serveur-chantiers.md, et les rapports de l'audit prod dans audit-prod-0611/.
4. **Rouges tolérés à corriger :** lots/rouges-toleres.md.
5. **Inventaire « attend la prod / reste à faire » :** coord/kanal ANTWORTEN.md, bloc 19:55.
7. **Comment je coordonnais (le métier, pas les faits) :** METIER-DE-COORDINATEUR.md.
6. **ma-erreichbarkeit :** rejouer d'ABORD le point 5 (migration 150200, \u) : banc pglite, puis banc de coût seul.
(L'ancien coordinateur ne peut pas écrire dans ta session : autre compte. Tout passe par coord/kanal et coord/uebergabe.)

# Passation LAUF 4 — 06.11.2026

Branche orpheline : uniquement de la documentation de passation, jamais de code.

- `UEBERGABE-KOORDINATOR.md` : le prompt complet du coordinateur (à donner tel quel au nouveau compte).
- `lots/<lot>.md` : la passation de chaque fenêtre de lot, écrite par la fenêtre elle-même.
- `KANAL.md` : comment le nouveau compte joint l'ancien coordinateur.

Règles : pas de secret, pas de jeton, pas de donnée personnelle (noms de MA, e-mails), pas d'identifiant de modèle.
Pour ajouter un fichier : `git fetch origin coord/uebergabe && git rebase origin/coord/uebergabe`, puis push (fichiers distincts → jamais de conflit).
