# Interrupteur `verlauf:buero_maid` (T44, 41 P44 — part « maId bureau »)

Un compte de bureau porte désormais sa `maId` dans l'acteur du journal (`App.jsx:1351`), à la même source que la session MA : `account.mitarbeiter_id`. Ce qui est ÉCRIT dans le journal change, donc cela passe derrière une clé, livrée AUS.

- Où : `app_config.read_from["verlauf:buero_maid"]`. `"an"` = allumé ; absente ou toute autre valeur : AUS.
- Client seul. Aucune migration, aucun droit.
- Porte unique : `bueroMaIdFeld(mitarbeiterId)` (`src/lib/verlauf.js`), lue dans un `try`.

## AUS (défaut, livré ainsi)
`bueroMaIdFeld` rend `{}` : l'acteur n'a **aucun champ `maId`** — pas une chaîne vide, pas de champ du tout. Le journal garde exactement la forme qu'il a aujourd'hui. Une lecture de carte qui échoue vaut AUS, et un `mitarbeiter_id` absent vaut AUS aussi.

## AN
L'acteur porte `maId: account.mitarbeiter_id`. Les écritures du journal faites par un compte de bureau deviennent rattachables à sa fiche, comme celles d'une session MA.

## Attention au retour arrière
Retirer la clé arrête d'écrire le champ, mais **les lignes déjà écrites le gardent** : le journal ne se réécrit pas. C'est voulu — on ne réécrit jamais un journal posé.

## Allumage / retour arrière
`read_from["verlauf:buero_maid"] = "an"`, staging d'abord. Retour : retirer la clé.

## La place du champ dans la ligne
Le dépôt de lignes de M4 posait `maId` **en fin** de ligne. Or le banc `r33-signatur-je-person` (couloir `anschlaege`) épingle exactement cette fin : `droles:droleList,email:account?.email||""});`. Poser le champ au bout l'aurait fait virer au rouge. Il est donc placé **avant `droles:`** : aucune collision de clé, donc l'objet construit est identique, et le banc de l'autre couloir n'est pas touché. Une clause du banc épingle ce placement pour qu'il ne se défasse pas.

## Banc
Les clauses `T44 P44` de `src/__tests__/t44-p44/p44-buero-maid.test.js`.
