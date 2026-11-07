# Comment les trois paquets de S1/S2/S3 ont été mesurés (CET, 14.10.2026)

La chaîne, dans l'ordre où elle a tourné, depuis la racine du dépôt. Rien n'est repris d'un rapport :
chaque chiffre sort d'un instrument exécuté sur la tête du jour.

1. `node _outils/portes.mjs --json <S>/portes.json` — exécute le juge : 560 portes, 136 écrites,
   20 par dessein, **359 à combler**, rangées en groupes V > IV > II > III > I > VI.
2. filtrer les 359 dans `<S>/a-combler-359.json` (`{tor, groupe, fautes, cause}`).
3. `node _outils/fakten-manque.mjs <S>/a-combler-359.json --md <S>/fakten.md` — ce qui manque
   exactement côté FAKTEN, porte par porte : valeurs de remplacement, clefs absentes d'une variante ok.
4. `node _outils/paquets/levee.mjs <S>` — joint le registre (recette, relevé), `fakten.md` et l'arbre
   `src/`. **Premier jet, et il était trop généreux : 121 portes « libres »**, parce qu'il acceptait
   `[data-id=` dès que le NOM de l'attribut existait quelque part. Gardé pour la jointure, pas pour le
   verdict.
5. `node _outils/paquets/levee2.mjs <S>` — la règle durcie, NÉGATIVE, cause par cause : (iii), (iv),
   (v) et (vi) bloquent toujours ; (i) et (ii) ne lèvent que si aucune valeur interpolée par la recette
   n'est une valeur de remplacement. **22 levées.**
6. `node _outils/paquets/classes.mjs <S>` — la classe B : la recette bute sur un remplacement, mais
   l'eingabe porte aujourd'hui une clef VISIBLE à l'écran. **48 candidates**, 289 bloquées.
7. `node _outils/paquets/paquets.mjs <S>` — le partage en trois paquets de MODULES ENTIERS, équilibré
   sur le travail (A+B) d'abord, sur le nombre ensuite.

`clefs.mjs` est l'instrument d'appoint : les clefs réelles de l'eingabe d'une porte, geste par geste.
C'est lui qui a confirmé que `mitarbeiterName` est bien dans les six gestes de
`verwaltungRepository.dokumentWiederherstellen` — la vérification que le passage de main annonçait.
