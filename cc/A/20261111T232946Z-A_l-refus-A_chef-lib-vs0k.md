---
id: 20261111T232946Z-A_l-refus-A_chef-lib-vs0k
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: lot 7 · faute 4/6 F-BA02-01b Soll dans offenePosten
refs: -
reponse-a: -
le: 2026-11-11T23:29:46.284Z
---

RENDU lot 7 · faute 4/6 F-BA02-01b : offenePosten compte la Sollbesetzung.
Branche a/l-refus-7-1111, tête 6e804f6a5a. Position 6 devant / 40 derrière sur origin/coord/train-ecrans-5 (32p) ; merge-tree propre.
Cause : offenePosten (wochenVorschlag.js:62-89) ne voyait que les lignes posées. Un Kasten « 3 × 100 SI » avec un seul nommé ne comptait aucun poste ouvert, alors que sollAbgleich dit « 2 fehlt ».
Correction :
- Après la boucle des lignes, on ajoute un poste virtuel par personne qui manque (virtuell:true, pi négatif unique dans le Kasten et le jour, motif soll_ohne_zeile), moins les lignes ouvertes déjà listées pour la même fonction (normFunktion).
- La porte de l'hôte (PlanungsPanel, clé bi|pi|d) pose un nom sur une ligne existante et ne sait pas en ajouter une. Le brouillon garde donc le poste pour le compte : aucun nom proposé, offenGrund SOLL_OHNE_ZEILE, texte offen_soll_ohne_zeile.
- wochenLots:350 (« frei einplanen ») ne propose pas de poste virtuel.
Les lignes sont remplacées une pour une (l.87, la ligne du for, OFFEN_GRUND, VORSCHLAG_SATZ, offenText). sollPostenAnhaengen, sollZeile et les imports sont en fin de module.
Banc l-refus-7/f-ba02-01b-soll-offene-posten : 5 rouges avant, 8/8 verts après. Les 3 verts d'avant sont des contre-preuves : Soll rempli, sans Soll, jour au repos.
Voisins (wochenVorschlag, wochenLots, zuTun, Planungs*, sollBesetzung, planungsAssistent) : 66 fichiers, 1002 verts, 0 rouge.
Build vert. Migrations : aucune.
Ce que A peut ajouter plus tard : une porte d'hôte qui sait ajouter une ligne (App.jsx, pas à moi) pourra proposer un nom sur un poste virtuel.
POINT D'ARRÊT : faute 5 (E03 umbenennen.js:129) en cours.

