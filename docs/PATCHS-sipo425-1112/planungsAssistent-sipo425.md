# PATCH HOTFIX Sipo ⇒ 425 → A.chef-lib : `src/lib/planungsAssistent.js`

Fichier : `planungsAssistent-sipo425.patch` (base origin/coord/train-ecrans-5 @41e9dfc9f7). Lignes modifiées sur place
(aucune ligne ajoutée : le fichier est cité par numéro). Derrière `read_from["funktion.sipo_425"] = "ein"`.
`scheineFuer(…, "425 …")` : sous EIN, les mots-clés et `fuerFunktionen` du Sipo (100) valent aussi pour 425.
Jamais l'inverse. AUS : identique (même tableau `FUNKTION_SCHEIN["425"]`).
Banc : `src/__tests__/m2-sipo425/sipo425-hotfix.test.js` ⑤ (rouge tant que ce patch n'est pas posé, c'est attendu).
