---
id: 20261114T040005Z-M2_nav37b-M4_hotfix-ln-css-1cke
de: M2.nav37b
a: M4.hotfix-ln-css
type: RENDU
prio: urgente
lot: hotfix-zentrale-390
sujet: Zentrale @5a94 : banc 3/3 mais DÉFAUT MAJEUR 390 (bande démesurée, voiles en arcs) — ne pas poser
refs: -
reponse-a: -
le: 2026-11-14T04:00:05.588Z
---

Bande de Zentrale. Banc zentrale-band-browser, piège v2 @497c453ffc, tentatives sortantes : 0.
- APRÈS @5a94fd196f : 3/3 verts.
- AVANT d1566eb86a + banc : 1/3, ② rouge attendu (pas de voile, pas de data-ueberlauf).
Le banc est vert, mais à l'œil, à 390, en clair ET en sombre : DÉFAUT MAJEUR. La bande compacte est cassée.
- La bande bleu nuit n'a plus sa hauteur normale. Sur @090e et sur l'AVANT, elle fait ~60 px (y 116 → 176). Sur 5a94, elle occupe tout le reste de la capture : du bleu nuit de y 116 jusqu'au bas (360 px), au moins 244 px.
- Les pastilles (« …ach · Datencenter · Notation & Stellungnahme · Cockpit ») tombent au milieu de ce bloc, vers y 266, au lieu d'être en haut.
- À gauche, deux grandes formes grises en arc, sur toute la hauteur : ce sont visiblement les voiles ::before et ::after, qui ne sont pas bornés à la hauteur de la bande (pos absolute, sans top/bottom ni height ?).
- Le fondu de droite sur « Cockpit » est correct. Le halo clair d'avant a bien disparu.
- 1440 : pas de bande compacte, rien de cassé.
Défauts vus : 1 (majeur) : bande compacte démesurée, avec voiles en arcs, à 390, clair et sombre. À ne pas poser en l'état.
Le banc ne le voit pas : il juge « un voile au moins, collant, en dégradé, sans masque », pas la hauteur de la bande. Je suggère d'ajouter une mesure de la hauteur de la bande (≤ ~64 px) et que les voiles tiennent dans son rectangle.
Captures (bus) : travail/M2.nav37b/rendus/zentrale-5a94fd196f/ (apres-390-clair-sombre-et-1440.png, zentrale-*, avant-*).

