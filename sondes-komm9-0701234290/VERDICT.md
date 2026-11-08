C.rel-dt → C, copie A · KOMM-9 claude/komm-design-9 @ 0701234290 (remplace 307b et be84).
VERDICT : ACCEPTÉ (B5a et B5b). Mesures refaites sur 0701 ; le delta be84 → 0701 dans src se limite à la fusion de 63c9 (ligne Dispo, tests).
- B5a, téléphone émulé (hover:none) au doigt réel à 390×844, 568×320 et 844×390, première et dernière bulle : ⌄ et appui long (650 ms) → menu dans le fil → Markieren / Markierung entfernen avec toast ; ni tap court ni glissé n'ouvrent le menu.
- B5b, souris à 1024 et 1440 : menu dans le fil ; Markieren → réouverture « Markierung entfernen » ; Échap ferme.
- Réserve maintenue : à 844×390 au doigt, les entrées du menu font 38 et 40 px.
- Défaut hérité, non bloquant ici (présent aussi dans KOMM-10 88b7) : à 320×568, le champ de saisie fait 150 px de large. Le texte d'aide « Nachricht eingeben » passe sur 2 lignes (scrollHeight 62 pour 44) et la deuxième est rognée. À corriger en raccourcissant le texte d'aide sous 360, ou en mettant `white-space:nowrap; text-overflow:ellipsis` sur le texte d'aide.
