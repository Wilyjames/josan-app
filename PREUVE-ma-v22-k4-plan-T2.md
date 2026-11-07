# PREUVE — ma-v22-k4 Plan, delta (C.rel-cets, 08.11.2026)

Tête : 1f32b8dd49. Prod 52cdafb160 fusionnée (ancêtre).
Seul le delta Plan est jugé : maPlanV22Karte.js, banc p2, scripts/v10/ma-plan-karte-messen.mjs. Tausch (g8ur) et Gesendet (qxph) sont relus ailleurs.

## patch-id
- delta Plan, de 2bbbc4ad4b à la tête : fc3510cdfe05 ;
- diff complet depuis la prod : abea2a14ba96 ;
- le RENDU annonce b86519994bb3 : de nouveau non reproduit (Mineur).

## Portes
- ESLint des 3 fichiers : 0.
- plan-p1 + p2 : 15/15.
- App.jsx : 22520 lignes (après fusion locale de la démo).

## M-1 levé — offene ouverte avec pastille, VUE EN VRAI (sondes/karte2.cjs)
Montage : tête + fusion locale de la démo 22bccdd696 + state:wa de Fabian.
- Dorian, semaine suivante : 1 carte offene, ouverte par P3, pastille « Nicht bestätigt ».
- Fabian, semaine courante : 9 cartes, dont la bleue « Uhrzeit geändert ».

Sur 15 tailles × 2 comptes = 30 mesures, **0 faute** :
- débordement horizontal 0 ;
- 0 descendant hors de sa carte ;
- 0 pastille dehors.

Largeur minimale du titre, carte offene :

| 320 | 390 | 414 | 430 | 1024 | 1440 |
|---|---|---|---|---|---|
| 137 px | 207 px | 119 px | 135 px | 645 px | 626 px |

Avant le correctif : 0 px à 320, 23 px à 390.

Le bandeau bleu est présent à toutes les tailles, y compris ≥ 1100 (mineur d corrigé).

## Mineurs
- (b) corrigé seulement sur la carte REPLIÉE. Ouverte, « Fahrer: Du · mit Auto: Bertil Bornemann » se casse toujours en 3 colonnes à 320 (capture k4-v2-jour-320.png).
- patch-id annoncé non reproductible.

## (c) Ordre de focus — avis
- WCAG 2.4.3 (niveau A) demande un ordre qui préserve le sens et l'utilisabilité.
- Ici, chaque bloc reste complet et utilisable, et le CTA vient avant la liste dans le DOM comme à l'écran. Seule la bande des 7 jours, déplacée visuellement en bas, prend le focus en premier.
- C'est un écart d'ordre, pas une perte de sens : NON BLOQUANT.
- Recommandation : option (3), réordonner le JSX de MaPlan dans App.jsx, avec un jeton de A, dans un lot suivant.
- Rejeter (2) : déplacer des nœuds React en JS est fragile.
- (1) contredit la décision viw8 (la maquette fait foi).
