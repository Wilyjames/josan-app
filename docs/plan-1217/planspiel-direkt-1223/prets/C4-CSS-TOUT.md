# C4-CSS-TOUT : tous les défauts de CSS de l'app (ordre du Chef, 23.12., 17:55)

Branche `c4/css-tout-1223`. Contient `c4/app-gesamt-1223` et h98 @ 81700f278a8. Aucune clé, aucune migration, rien posé.

## PRÊT À RELIRE, lot 1 : @ a973c70b076
Mesuré à 360, 390, 768 et 1440 avec des noms et des Baustellen très longs (inventés) ; 72 écrans du bureau regardés à l'image à 360.
Image, avant à gauche, après à droite : `inventaire/css-1223/css-tout-lot-1.jpg`.

| Où | Défaut | État |
|---|---|---|
| Material-QR | le nom de la Baustelle passait sous la pastille | FAIT |
| Toute l'app au téléphone | pastilles hautes de 44 alors qu'on ne les touche pas ; texte long dans un ovale | FAIT |
| Toute l'app au téléphone | double cadre autour des listes de choix, texte de deux lignes contre le bord | FAIT |
| Wochen-Übersicht | la colonne des noms cachait toutes les semaines | FAIT |
| Projekte | heures hors de leur case, flèche seule sur sa ligne | FAIT |
| Zahlen-Cockpit | le « € » seul à la ligne | FAIT |
| Kosten & Erlöse, Monat, Projektierung | barres épaisses entre les chiffres ; phrase écrasée par son bouton | FAIT |
| Anträge, Abwesenheiten, Durchführung | titre contre le bord de la carte, icône décrochée | FAIT |
| Lohn (automatisch) | flèche et numéro décrochés du titre | FAIT |
| Audit-Mappe | rangées du tableau très hautes | MIEUX : trois fois moins hautes, le tableau glisse encore |
| Showroom, WhatsApp, Tagesübersicht, Postfach, Assistent | noms coupés par « … » | FAIT |
| Mitarbeiter : Chat, Heute, Plan | Baustelle coupée à 768 ; prénom coupé à 390 | FAIT |
| Mitarbeiter : Stunden | Baustelle coupée | MIEUX : trois lignes au lieu de deux, le reste au toucher |
| Schulungen, Alle Aufgaben, Übergabe-Protokolle, PSA, Wochenplan | pastille décalée ou étirée, texte sans marge, mot cassé, croix seule | FAIT |
| Wochenplan, Digitaler Zwilling | gris trop pâles (2,89 et 3,17) | FAIT, à remesurer sur le Zwilling |

**Navigation** : ordre du Chef de 19:20 suivi. Le menu en deux colonnes est retiré ; sur `.side`, la barre du bas et l'ordre des entrées, aucune différence avec h98. Banc `navigation-1223` vert.

**Tests** : 334 fichiers, 2162 verts, 3 rouges, dans deux fichiers que ce lot ne touche pas : `css-start-schirme-1222` (une règle d'`auditmappe.laedt` absente de la feuille critique) et `hint-err-warn-paie` (2, compare des JSX). La suite entière n'a pas tourné ; aucun vrai téléphone.

## Reste
- 768 et 1440 : mesurés, pas encore regardés écran par écran.
- Pages qui sautent au chargement (carte du Zwilling), 43 écrans mesurés au-dessus de 0,1.
- Fenêtres ouvertes avec des textes longs.
