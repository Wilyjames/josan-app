# plan:material_veraltet

- **Clé** : `plan:material_veraltet` (carte `app_config.read_from`) — valeur allumée : `"an"` (lecteur `schalterAn`, `src/lib/schalterKarte.js`). Absente ou autre valeur : éteinte.
- **Lecteur** : `src/lib/planKopie.js` (`personInhalt`, `inhaltGleich`).
- **État à la livraison** : AUS (clé neuve, 17.11.2026, HF12 — décision M6). Allumage après R9 au staging.

## Ce qu'elle change

« Plan senden » garde, par personne et par Schicht, la copie de ce que l'homme a reçu. Jusqu'ici cette copie ne
portait jamais le matériel : une machine ajoutée, retirée ou changée après l'envoi ne rendait personne
« veraltet », et « Plan senden » ne servait personne.

- **Éteinte** : comme avant.
- **Allumée** : la copie porte le matériel DU JOUR (lignes triées) et la marque `mv`. Si le matériel du jour
  change après l'envoi, chaque homme de cette Schicht redevient « veraltet » : le marqueur « Änderung nicht
  gesendet » revient et « Plan senden » le sert de nouveau.

## Ce qu'elle ne fait pas

- **L'allumage ne périme personne** : une copie posée avant l'allumage (sans `mv`) se compare sans le matériel.
  Le matériel ne compte qu'à partir du premier envoi fait sous AN.
- **Retour arrière propre** : éteinte, une copie posée sous AN se compare sans le matériel.
- Le reste du juge par personne ne bouge pas (la ligne d'un collègue ne périme toujours personne).
- Aucune écriture nouvelle : la copie est écrite par la même porte (`kopieStempeln`), elle porte deux champs de plus.

## Preuve

`src/__tests__/hf12/hf12-plan-material-veraltet.test.js`.

## Retour arrière

Retirer la clé de `read_from` : effet à la relecture de la carte (5 minutes).
