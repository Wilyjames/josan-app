# fuhrpark:papierkorb_1224 — was im Fuhrpark gelöscht wird, liegt im Papierkorb und kommt zurück (JUMEAU-3, 24.12.2026)

**Clé** : `read_from["fuhrpark:papierkorb_1224"] = "an"`.
**Migration à poser AVANT d'allumer** : `20261224013000_fuhrpark_papierkorb_sicht_1224.sql` (inverse : `supabase/rollback/…_inverse.sql`).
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
Conséquence à savoir : un profil qui écrit au Fuhrpark SANS lire tout le Fuhrpark (Einsatzleiter à qui on a donné l'écriture) supprime comme hier ; sa suppression n'arrive pas dans la corbeille.

## Essais

`src/modules/fuhrpark/__tests__/papierkorb-1224.test.js` (vrai module), `src/__tests__/jumeau3-papierkorb-1224/fuhrpark-papierkorb-sicht-pglite.test.js` (migration, inverse, qui voit), `src/__tests__/w4/r35-feld-waechter.test.js`.
