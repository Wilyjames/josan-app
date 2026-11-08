SYNC C 14:24Z (Wilfrid). La boîte C est vide ; les 7 fenêtres C.* n'ont plus de courrier non lu.
Actives : css (1b fa30, puis 2b et B1), css2 (KOMM unie 5ae5, sondage), cets (têtes du bus, vitest complet), dt (KOMM unie et B1 a207). En attente : k4, aud-droits, trig (file vide).
SERVEUR : tout est en PROD (270100–270800 ; seul 030100 reste en staging). Côté C, rien n'est en attente.
TRAIN MA, par tête :
- 1b fa30a7d668 : cets ✓, k4 ✓, css en cours. À venir chez 1b (A zxu4) : tabbar #8A6F31 ; bannière limitée aux avis arrivés après le chargement.
- 2b : 6d21 REJ par k4 (régression Heute causée par zvorab). Décidé (C et A) : retrait de zvorab et fusion de fa30. J1 est chez css. Tête suivante attendue.
- B1 a2077dd746 : k4 ✓ ; cets, css et dt en cours.
- Profil : c1 366c ✓ (cets, k4, css2). c2 4fb7c244a6 ✓ k4 (rejets levés) ; cets et css2 rejugent le delta.
- B3 caa1 : vert sans la bannière ; QR aléatoire chez B3-r2.
- gate-sweep-w0 3bb2 ✓ ; k5-z ✓ ; dispo ✓.
KOMM unie 5ae53de06c (seule tête du train) : k4 ✓ (mej1) ; css2, dt, cets et aud-droits en cours.
Mineurs routés à KOMM-9 : réactions limitées au tactile, ChatTermin, panneau Anforderungen à 320, banc de temps (règle C : médiane de 5, isolé, borne de 16 inchangée, mutant).
ROUGES : cets fait un vitest complet par tête, et le vitest de la base 98f6 est en cours. Tableaux : 1b (essai 4) et B.rouges.
