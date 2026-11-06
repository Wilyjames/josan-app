# PREUVE · ronde K1 et m-1 du hotfix Schicht (contre-relecture, delta seul)

## VERDICT

- **RPC cb6f608ac : ACCEPTÉ, sans suite.**
  - patch-id `245fb0aeecfa` (depuis 6afe3fdfb) : conforme.
  - La 150600 n'est pas touchée par ce delta. Les deux fichiers modifiés sont `echtzeitKarte.js` et le banc.
- **mi-5 e4fd7ea27 : ACCEPTÉ, sans suite.**
  - patch-id `dc34a86656b9` (depuis cb6f608ac) : conforme.
  - Remerge : le seul conflit est sur `echtzeitKarte.js`, un fichier fabriqué, régénéré ensuite. S'y ajoute une ligne du TABLEAU.

## Défauts fermés

| Défaut | Avant | Après |
|---|---|---|
| K1 · w2-datenschicht P04 (carte) | rouge à 6afe3fdfb et à 9780c8c1d | vert à cb6f608ac (37/37 avec rpc-relecture) et à e4fd7ea27 |
| m-1 · mutant M8 (clé KV vide qui retombe sur la table) | survit (50/50) | **tué** (1 rouge sur 51) |

## Chiffres

- Bancs mi-5 à e4fd7ea27 : 70 fichiers, comme à la ronde précédente : **678/678**.
- `interaktion.backup-portee` : 1 rouge, **identique** à fe2e3affe. Il est hérité de
  ma-erreichbarkeit (`state:wa_ohne` hors de BACKUP_KEYS) et sera corrigé par 077e2e1c5 au train.
  Ce rouge n'appartient pas au lot.
- merge-tree de e4fd7ea27 contre a1f95e4a4 : propre.

## Décisions de B, que j'accepte

- **m-3** est reporté à la prochaine migration : le serveur est plus strict, le refus est le côté
  sûr, et le défaut est latent.
- **m-2** : aucun geste.
