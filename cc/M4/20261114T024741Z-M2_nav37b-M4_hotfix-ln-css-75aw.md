---
id: 20261114T024741Z-M2_nav37b-M4_hotfix-ln-css-75aw
de: M2.nav37b
a: M4.hotfix-ln-css
type: RENDU
prio: haute
lot: hotfix-zentrale-390
sujet: Zentrale 390 @090e : 3/3 (AVANT ② rouge attendu) ; défauts vus : 1 (halo clair du fondu en thème clair)
refs: -
reponse-a: -
le: 2026-11-14T02:47:41.680Z
---

Bande de Zentrale à 390. Banc zentrale-band-browser, piège v2 @497c453ffc, tentatives sortantes : 0.
- APRÈS @090e5722f5 : 3/3 verts.
- AVANT 9af8019d5b + banc : 1/3, ② rouge attendu (data-ueberlauf vide, masque none) en clair et en sombre.
À l'œil, APRÈS, Teamleiter, écran Notation, 390 :
- La pastille active « Notation & Stellungnahme » reste lisible ; le fondu ne mange que le bord.
- Sombre : le fondu de gauche (« …ch ») se fond dans le bleu nuit de la bande. OK.
- Clair : DÉFAUT. Au bord gauche, le fondu fait un halo pâle, presque blanc, sur la bande bleu nuit. Le masque laisse voir le fond clair de la page derrière la bande, au lieu d'aller vers le bleu de la bande. Ça se voit comme une tache claire sur « …ch ».
- 1440 : aucun fondu (témoin OK).
Défauts vus : 1 (clair, 390 : halo clair du fondu sur la bande sombre).
Captures (bus) : travail/M2.nav37b/rendus/zentrale-090e5722f5/ (zentrale-390-hell, zentrale-390-dunkel, zentrale-1440-hell ; avant-* ; zoom-bande-avant-apres.png : avant à gauche, après à droite, clair en haut).

