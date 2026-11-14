# Sonde T32 n°4 @856af4411b : fenêtre vs fullPage vs transitions figées (M2.nav37, 14.11 04:53Z)
Passe sicht-39-ui sous le piège v2, tentatives sortantes : 0 ; les rouges sont les kleber anciens, comme aux n°2 et 3. Données : sondeVier-1440.json.

| écran (EIN 1440) | hauteur page | pxFenster | pxSeite | pxSeiteStarr | fond relu (avant / après chaque capture) |
|---|---|---|---|---|---|
| ln, clair | 1791 | 27,37,55 | 27,37,55 | 27,37,55 | navy partout |
| controlling, clair | 2456 | 255,255,255 | **251,249,245** | 255,255,255 | navy partout |
| personal, clair | 3628 | 255,255,255 | **253,252,250** | 255,255,255 | navy partout |
| doku, clair | 1104 | 253,253,253 | 253,253,253 | 253,253,253 | navy partout |
| controlling, sombre | 2456 | 255,255,255 | **45,50,58** | 255,255,255 | navy partout |
| personal, sombre | 3628 | 255,255,255 | **72,76,83** | 255,255,255 | navy partout |

animVor / animNachFenster / animNachSeite : vides partout. getAnimations() ne voit aucune animation, ni avant ni après.

**Réserve sur le point de mesure.** Le point `ort` (x 320) tombe sur le titre blanc du bandeau (« Controlling »…), pas sur le fond : 255,255,255 est la couleur du glyphe. Sur ln, à y 897, il tombe sur le fond navy.

## Lecture
- Fenêtre seule = fullPage figée, sur tous les écrans.
- La fullPage normale diffère, et seulement sur les pages longues (controlling 2456, personal 3628). Sur la page courte (doku 1104, fenêtre 1000), les trois sont égales. En sombre, le glyphe blanc devient gris foncé, donc tout le bandeau est repeint autrement pendant la capture.
- Avec `*{transition:none;animation:none}`, la fullPage redevient juste.
→ C'est ta lecture attendue : la capture fullPage redimensionne la fenêtre et relance une transition ; c'est **un artefact du banc**, pas un défaut de l'écran réel. getAnimations() ne la voit pas, parce qu'elle ne vit que pendant la capture.
- Pour une preuve sur le fond lui-même, il faudrait un 2e point à x ≈ 1100 dans le bandeau, sans texte (bord droit, hors du cercle ::before). Je peux le rejouer si tu le poses.

**défauts vus (écran réel) : 0** pour le bandeau T32, sous cette lecture.
