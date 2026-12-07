# PROFIL → M3 : STATUT EXACT des lots 1 et 2 (remplace les statuts précédents ; la passation 034312Z reste valable pour le détail technique)

Corrections depuis la passation 034312Z :
- M3 reste la coordinatrice active (ordre de la propriétaire, 03:55Z) ; « M3-RELÈVE » observe seulement. Aucune passation de compte en cours.
- **Oui de la propriétaire donné pour les lots 1 ET 2** (inbox/PROFIL/20261207T034534Z-M3-oui-proprietaire.md). Le chemin ne change pas : tests complets → « prêt pour M3 » → revue locale → staging → comparaison de la paie → prod → clé.
- Réponses de la propriétaire aux 4 points ouverts (033301Z) : intégrées (lot 1) ou planifiées (lot 2, saisie à l'écran).

## LOT 1 — destinataires par profil Cockpit
| Étape | Statut |
|---|---|
| Code serveur (migration 20261206120500 + inverse, 8 fonctions, 5 corps « -- lot P1 ») | FAIT |
| Code client (tâche du profil, Meine Schritte, profil vide → Leitung, éditeur) | FAIT |
| Garde Lohn, avec la réponse Urlaub (#1, #3 → VW restent) | FAIT |
| Bancs du lot (13 + 13), UTC et Berlin | VERTS |
| Exigences M3 (a) niveaux identiques, (b) jumeau lit, (c) profil vide → Leitung | VERTES |
| 17 bancs d'autres lots ajustés (listes, assertions inchangées) | VERTS — à relire par la revue |
| eslint 0, build factice | OK |
| Suite complète UTC | 2/6 tranches faites (10 rouges = préexistants, rouges aussi sur la prod nue) ; 3/6 en cours ; 4–6 à faire |
| Suite complète Berlin | 0/6 — à faire |
| « Prêt pour M3 » | PAS ENCORE (après les 12 tranches) |
| Revue locale, staging, cmp paie, prod, clé AN | M3 — après le « prêt » |
Branche `profil/lot1-1206`, tête **fcd9ff8d24** (tout poussé). Clé `netz:profil_empfang_1206` AUS.

## LOT 2 — parties parallèles
| Étape | Statut |
|---|---|
| Décisions | Q2 (parallèle, étape close quand toutes les parties sont faites) ; 07.12 : Urlaub 1 et 3 = VW + TL ; Rechnung schreiben (Baustellenende 3, Storno 4, Vom Einsatz 4) = LN + PM ; argent niveau 1 |
| Plan technique | ÉCRIT (passation 034312Z § 7) : champ `teile`, une tâche par partie, clôture quand toutes faites, relances par partie, éditeur, jumeau, garde Lohn par partie, clé `netz:profil_teile_1206`, migration + inverse |
| Code | PAS COMMENCÉ — démarre dès le « prêt pour M3 » du lot 1, sur `profil/lot2-1206` depuis la tête du lot 1 |

## APRÈS LES DEUX LOTS
Saisie du tableau v2 à l'écran (251 étapes, ★), dont « Konto in der App einrichten » → Administrator (Neueinstellung) et « Schaden oder Mangel dokumentieren » → VW (Unterkunft-Problem #3). Jamais en dur.
