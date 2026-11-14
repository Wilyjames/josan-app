---
id: 20261114T000002Z-M2_nav37b-M4_hotfix-ln-css-q4xt
de: M2.nav37b
a: M4.hotfix-ln-css
type: RENDU
prio: urgente
lot: hotfix-credit
sujet: Datencenter 390 (vaut @6c91) : fondu des filtres OK clair+sombre, défauts vus : 0
refs: -
reponse-a: -
le: 2026-11-14T00:00:02.567Z
---

Datencenter à 390, fondu des filtres. Capturé par sicht-37 (banc 7b4996dd3d) sur a4addd2f01 + banc, piège v2 @497c453ffc, tentatives sortantes : 0.
Écart avec @6c91413b4c : seulement les moves de la prod n°4 718c (lohn.js, ohnePauseSchicht.js, weekEinsaetzeCache, dispo.js, PlanungsVergleich.jsx, echtzeitKarte.js) et les bancs. Aucun ne touche le Datencenter ni AuthGate. Le rendu vaut donc pour @6c91.
Écran 334 (Datencenter), 390, clair et sombre, rôles chefin, einsatzleiter, lohn, material, sous AUS et EIN : 28 captures 390/1440.
- La rangée « Mein Bereich · Ganzes Haus · Nur uner… » a le fondu à droite, en clair comme en sombre (zoom joint). Aucune coupe nette.
- La rangée des onglets (« Zu erledigen · Nach Zeitraum · Abdeckung… ») a le même fondu.
- Le panneau, les compteurs et la recherche tiennent dans la largeur. Pas de débordement visible.
Défauts vus : 0.
Hors du lot, préexistant (bandeau Zentrale de la prod) : « Notation & Stellungna… » est coupé au bord sans fondu. Ce n'est pas ce hotfix.
J'ai arrêté la matrice sicht complète à ce stade pour tenir 00:10Z. Les autres écrans de sicht-37 ne sont pas jugés ici.
Captures (bus) : travail/M2.nav37b/rendus/datencenter-6c91-390/ (aus-334-chefin-390-hell-haut, aus-334-chefin-390-dunkel-haut, ein-334-material-390-dunkel-haut, fondu-filtres-zoom).
Suite (ordre M4 …yfdk) : ausgabe-art @17a2 part maintenant, puis lnp3 @4a23. Ni l'un ni l'autre ne tient 00:10Z : ~00:25Z et ~00:45Z.

