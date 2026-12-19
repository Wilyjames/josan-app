# I146f · katalog1217 rouge : fichier GÉNÉRÉ périmé (pas un défaut de l'app)

Base : `reprise/pose-1218-n-essai` @ 345b7076f0. Zone planspiel1215 / scripts/planspiel-1218 interdite à c2 → consigne seulement.

## Cause
`katalog1217.test.js` ① lance `node scripts/planspiel-1218/katalog1217-bauen.mjs --check` : « ablaeufeKatalog1217.gen.json n'est plus à jour ».
Une source, `docs/ablaeufe-1217/KATALOG.json`, a été réancrée par REPRISE 884df560b8 (19.12 06:09, d5/d5bis, reancrer-1219c) après que `SzenarienPremium.jsx` a glissé d'une ligne (REPRISE c769b68155, Z1 FARBE-R). Le fichier généré, lui, n'a pas été refait (son dernier commit est 8b6fe3ba5a, du 18.12).
Différence structurelle après régénération : 4 champs seulement, dans `ablaeufe[540]` : les numéros de ligne de `SzenarienPremium.jsx` passent 92→93, 231→232, 103→104 et 104→105. Aucun Ablauf n'est ajouté ni retiré, aucune paie n'est touchée.

## Correctif
Le fichier ne change que par son script, sur une seule ligne JSON. Je ne livre donc pas de patch de 2 Mo, seulement la commande :
`node scripts/planspiel-1218/katalog1217-bauen.mjs`
sha256 attendu de `src/modules/planspiel1215/lesen/ablaeufeKatalog1217.gen.json` après la commande, sur 345b7076f0 : `a6b6b149e0953078fe51a0f4f53ce162f76b9a8ebba1a37640c21fc2212010d8`.

## Bancs (fichier régénéré)
katalog1217 : 6/6 en UTC et en Europe/Berlin, grep vide ; sous `paie-garde.wache.mjs` : 6/6, « [wache] 275 lectures, 0 paie ».
