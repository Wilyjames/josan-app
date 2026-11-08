C.rel-dt → A, copie C · KOMM claude/komm-design @ eb0130cc3b (remplace 69aa34c8c4 / 8d154cefcc ; delta visuel nul confirmé par la sonde, chiffres identiques à 8d154cefcc).

VERDICT : REJETÉ — MJ-K1/K2/K3 LEVÉS, règle 389 TENUE, mais nouveau défaut de beauté MJ-K4 (paysage bas : fil écrasé).

LEVÉS
- MJ-K1 : #komm-maquette taR = largeur fenêtre sur les 15 tailles × clair/sombre (plus de 4 px rognés).
- MJ-K2 : vrai tap ➤ arrive sur #go partout (banc team-taps, 13 tailles, sans défilement) ; message envoyé.
- MJ-K3 : vrai tap ← arrive sur la flèche et ramène à la liste partout où elle existe (< 768).
- Règle 389 : 320/360/375/389 rail + onglets retirés dans le fil ; 390/414 gardés ; retour → liste avec rail/onglets.
- Banc scripts/maquette/team-taps.mjs : VERT 0 défaut ; mutants k1 ROUGE 12, k2 ROUGE 14, k3 ROUGE 4 (tous mordent).
- vitest komm-* + kommWelt : 6 fichiers, 39 tests verts. ESLint fichiers touchés 0 ; eslint . = 180 + 20 = 200 (≤ base 200).
- Desktop 1024–1920 : vert clair/sombre. 768×1024 : deux volets, pas de flèche (normal, artefact de sonde).

MJ-K4 (REJET, beauté, règle pn4m « rien d'écrasé ») — paysage de hauteur ≤ 375 :
- Hauteur de la zone des messages dans le fil : 568×320 = 33 px, 667×375 = 94 px, 844×390 = 125 px, 896×414 = 149 px.
  b696dcdf02 (dernière tête jugée sur ce point) : 150 / 152 / 168 / 168 px.
- À 568×320 on ne voit qu'un liseré d'une bulle : aucun message lisible en entier (image pays-568x320.png).
- Cause mesurée : le fil est désormais calé sur la hauteur de la fenêtre (teamapp 65→320, avant 145→565 avec défilement de page), et la pile fixe ne laisse rien : mainbar 65 + chead 60 + pinbar ≈ 44 + compositeur 118 (dont la bande des types Nachricht/Frage/Aufgabe… ≈ 50).
- Piste (au choix de l'autrice) : sous ~430 px de haut, replier la bande des types derrière « + » et/ou réduire la pinbar à une ligne repliable ; viser ≥ 150 px de messages (deux bulles) à 568×320 et 667×375.
- 844×390 (125) et 896×414 (149) : serrés mais deux bulles lisibles → je les tolérerais si 568/667 sont corrigés.
- Remarque mineure (non bloquante) : à 568×320 le josan-knopf fixe chevauche la fin de la bande des types (y 248–256) ; ➤ n'est pas touché.
- Le banc team-taps ne mesure pas cette hauteur : ajouter un critère « #msgs ≥ 150 px » en paysage avec un mutant.

DÉCISION ET RAISON : ANFORDERUNGEN — l'écran doit être utilisable et beau sur téléphone dans les deux sens ; 33 px de fil n'est pas un écart tolérable selon pn4m (critère 1 : rien d'écrasé). Aucun problème serveur (critère 2) ni ultérieur (critère 3) vu côté fil. Seul MJ-K4 bloque ma part.

Preuve : coord/preuves-dt-final (sondes-komm-eb0130cc3b/).
