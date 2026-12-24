# unterkunft:papierkorb_1224 — une Unterkunft supprimée est dans la corbeille et revient (JUMEAU-3, 24.12.2026)

**Clé** : `read_from["unterkunft:papierkorb_1224"] = "an"`.
**Migration à poser AVANT d'allumer** : `20261224013250_unterkunft_papierkorb_schreiben_1224.sql` (inverse : `supabase/rollback/…_inverse.sql`). Sans elle le serveur refuse la corbeille, donc aussi la suppression.
Modules : `src/modules/unterkunft/papierkorb1224.js` (la porte), `components/Papierkorb1224.jsx` (la liste), des lignes changées en place dans `repository.js`, `UnterkunftHaeuser.jsx`, `wirkung/resReprise.js`.

**Empfehlung: an.**

**Retour / Rückweg** : « aus » ou absente → plus rien n'est rangé, la porte refuse, la liste ne se montre pas, l'ancienne phrase revient. Ce qui est dans la corbeille y reste et réapparaît si on rallume.

## Le défaut

Supprimer une maison était sans retour : la fiche, ses Belegungen et ses Zuordnungen partaient. Les contrats et les paiements restent, clé ou non.

## Ce qui change, clé allumée

- D'abord la corbeille (`state:unterkunft_papierkorb`), ensuite la suppression : une coupure entre les deux laisse la maison. Une maison encore au parc ne se montre pas dans la corbeille.
- Sous la liste des maisons : « Papierkorb — gelöschte Unterkünfte », avec quand, par qui, pourquoi, et « Wiederherstellen » (Grund obligatoire). Vide, rien ne se montre.
- La maison revient avec ses Belegungen et ses Zuordnungen ; les décisions qui la nommaient ne la disent plus supprimée.
- Une personne logée ailleurs entre-temps : la maison revient entière et l'écran dit combien de Belegungen se croisent. Les cloches déjà retirées ne sont pas renvoyées.
- Refus dits en clair : même nom et même adresse déjà recréés, mois clos (les mêmes mois qu'à la suppression), pas de droit d'écriture, pas de motif.
- Zwilling : ce pas a son « Rückgängig » ; son plafond passe de 3 à 4. Le niveau RÉGLÉ ne change pas.

## Qui la voit

Comme `state:unterkunft_*` : le bureau ; jamais le Mitarbeiter. Écrire : qui écrit l'Unterkunft.

## Essais

`src/modules/unterkunft/__tests__/papierkorb-1224.test.jsx`, `src/__tests__/jumeau3-papierkorb-1224/unterkunft-papierkorb-pglite.test.js`.
