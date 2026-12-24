# Interrupteur `kraftstoff:nicht_durchgefuehrt_lesen_1224` : le Leitstand lit vraiment « nicht durchgeführt »

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume. Lue par `src/modules/kraftstoff/nichtDurchgefuehrt1224.js`, nulle part ailleurs.

## Pour le Chef
Quelqu'un reçoit de l'argent pour le carburant, puis sa Schicht est constatée « nicht durchgeführt ». Le Leitstand du Kraftstoff devait proposer la Rückzahlung. Il ne la proposait jamais, parce qu'il cherchait le constat sous un autre nom de champ et une autre écriture du nom.

## Ce que fait la clé
- Le Leitstand et la question à Josan « Wer schuldet noch … » lisent le constat comme l'écran Durchführung.
- Le constat repris (« durchgeführt ») : le cas disparaît.
- Deux personnes du même nom dans le même Kasten : seulement la ligne constatée.
- Durchführung pas lue : l'écran et la réponse disent « nicht gelesen », plus « alles sauber ».

## Ce qui ne change pas
Une personne du bureau confirme chaque Rückzahlung, comme aujourd'hui. Rien ne part tout seul, aucun montant payé ne change, aucun droit ne change.

## À savoir avant d'allumer
Des constats anciens peuvent faire paraître plusieurs cas d'un coup. Les compter d'abord en lecture seule.

## Rückweg
« aus » ou absente : la lecture d'aujourd'hui.

**Empfehlung : an**, après le lot 2.

**Banc** : `src/modules/kraftstoff/__tests__/nicht-durchgefuehrt-lesen-1224.test.jsx`.
