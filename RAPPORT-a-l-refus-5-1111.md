# RAPPORT — a/l-refus-5-1111 (A.l-refus, lot 5, express)

Faute : P100-10 × 050-F8. La loupe envoyait un profil qui ne lit pas le Papierkorb (le Teamleiter) sur Personal, où il ne trouve aucun Papierkorb.

Branche partie de la prod 32g, coord/train-ecrans-5 @1627764b56.

## Correction (src/lib/globalSuche.js)
- Nouvelle fonction `schirmStichworte(view, quellen)`, ajoutée en fin de module. Les mots de `dokumente` (« Papierkorb », « gelöscht », « wiederherstellen ») ne s'ajoutent que si `quellen.papierkorbLesbar !== false`. Par défaut, rien ne change.
- La ligne 172 est remplacée une pour une : elle l'appelle. Aucune ligne du haut n'est décalée.

## Bancs
- `src/__tests__/l-refus-5/p050-papierkorb-nur-mit-recht.test.js` (banc lib) : 1 rouge avant (② le Teamleiter), 4/4 verts après.
- `parcours-100-1111/p100-suche-findet-papierkorb-und-konto` : ① reste vert.
- Tous les bancs qui citent globalSuche : 20 fichiers, 170 tests verts.
- Témoin `preuves-1111/p050-lupe-findet-papierkorb-nicht` (sur a/u-app1-*) : il passe par l'expression `schirme` d'App.jsx et appelle `sucheAlles` SANS `papierkorbLesbar`. Il ne verdira donc qu'avec l'appel posé dans App.jsx, qui n'est pas à moi.
  - Appel à poser : `papierkorbLesbar: darfPapierkorbLesen(drole)` dans les quellen de GlobalSearch, ou bien l'entrée « Papierkorb » de sa recommandation.
- Règle liens ⑦ : globalSuche.js n'y produit aucun écart. ⑦ est déjà rouge sur 32g sans ce changement : ses 20 écarts portent tous sur src/lib/rechte.js:133 et :177. Le registre est à relancer (`node scripts/v10/lauf4/liens.mjs`) par son propriétaire, au train.

## Build et migrations
Build 0. Aucune migration.

## POINT D'ARRÊT
Lot 5 vert, RENDU envoyé.
