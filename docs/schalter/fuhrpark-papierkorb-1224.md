# fuhrpark:papierkorb_1224 — was im Fuhrpark gelöscht wird, liegt im Papierkorb und kommt zurück (JUMEAU-3, 24.12.2026)

**Clé** : `read_from["fuhrpark:papierkorb_1224"] = "an"`.
**Deux migrations à poser AVANT d'allumer** : `20261224013000_fuhrpark_papierkorb_sicht_1224.sql`, puis `20261224013100_fuhrpark_papierkorb_server_1224.sql` (inverses : `supabase/rollback/…_inverse.sql`). Sans la seconde, une suppression faite par qui ne voit pas la corbeille la remplacerait tout entière.
Modules : `src/modules/fuhrpark/papierkorb1224.js` (la porte), `components/Papierkorb1224.jsx` (la liste), quatre lignes de `repository.js`, `hooks.js`, `FuhrparkBereich.jsx`, `wirkung/resReprise.js`.

**Empfehlung: an.**

**Retour / Rückweg** : « aus » ou absente → plus rien n'est rangé, la porte refuse, la liste ne se montre pas, les phrases « Dieser Schritt ist unwiderruflich. » reviennent. Ce qui est déjà dans la corbeille y reste et réapparaît si on rallume.

## Le défaut

Quatre suppressions du Fuhrpark étaient sans retour : une voiture (avec ses Zuordnungen, ses Ereignisse sans coût, ses documents, ses protocoles), une police d'assurance, une ligne de Kfz-Kosten, une pièce du Fahrzeugpostfach. La Fahrgemeinschaft a sa corbeille depuis le 04.09.

## Ce qui change, clé allumée

- Supprimer range la chose dans `state:fuhrpark.papierkorb`, dans la même écriture : quand, par qui, pourquoi.
- Sous l'écran concerné (Fahrzeugliste, Versicherung, Kfz-Kosten, Fahrzeugpostfach, ADAC) : « Papierkorb — gelöschte … » avec « gelöscht am … von … · Grund » et « Wiederherstellen » (Grund obligatoire, écrit au Verlauf). Vide, la liste ne se montre pas.
- La voiture revient avec tout ce qu'elle avait emporté et quitte `fahrzeugeArchiv`. Si son conducteur a entre-temps une autre voiture, ou n'est plus dans les Stammdaten, elle revient sans conducteur et sa période finit au jour de la suppression ; l'écran le dit. Les demandes fermées à la suppression restent fermées : la personne a déjà reçu la réponse.
- Refus dits en clair : Kennzeichen redonné, mois clos (coûts et polices, comme à la suppression), pièce dont la voiture est encore dans la corbeille, pas de droit d'écriture.
- Zwilling : ces quatre pas ont leur « Rückgängig » ; leur plafond passe de 3 à 4 quand la clé est allumée. Le niveau RÉGLÉ ne change pas.

## Qui la voit

La corbeille porte des coûts. La part « dispo » de `state:fuhrpark` retire des champs nommés : sans la migration, la corbeille serait lue par tout le bureau. Avec elle, seul `fuhrpark.voll_lesen` la lit ; la part du Mitarbeiter est une liste blanche, rien à y faire.
Qui écrit au Fuhrpark sans le lire en entier (Einsatzleitung) supprime aussi vers la corbeille : le serveur y range la vraie ligne, coûts compris, et n'accepte de cet envoi ni de la vider, ni de la changer, ni d'y inventer une ligne. Cette personne ne voit pas la corbeille ; la restauration se fait par qui lit tout le Fuhrpark.

## Essais

`src/modules/fuhrpark/__tests__/papierkorb-1224.test.js` (vrai module), `src/__tests__/jumeau3-papierkorb-1224/fuhrpark-papierkorb-sicht-pglite.test.js` (migration, inverse, qui voit), `fuhrpark-papierkorb-server-pglite.test.js` (le serveur remplit), `src/__tests__/w4/r35-feld-waechter.test.js`.
