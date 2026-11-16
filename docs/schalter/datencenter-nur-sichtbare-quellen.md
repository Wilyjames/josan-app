# `datencenter:nur_sichtbare_quellen` — le Datencenter ne charge que les sources des catégories visibles

| | |
|---|---|
| Clé | `read_from["datencenter:nur_sichtbare_quellen"]` |
| Allumé par | la valeur exacte `"an"` (toute autre valeur, et la clé absente : ÉTEINT) |
| État au train 41 | **ÉTEINT** — clé absente, donc rien ne change pour personne |
| Migration | aucune : la clé n'existe pas au dépôt, elle est posée à la main dans `app_config.read_from` le jour de l'allumage |
| Item | B3 (train 41), audit G5 · 22-1, 22-3, 22-4, 22-14 |
| Lu par | `src/modules/datencenter/hooks.js` (`schalterAn`), couloir DATENCENTER |
| Banc | `src/modules/datencenter/__tests__/b3-das-zentrum-liest-nur-was-es-zeigen-darf.test.js` |

## Le défaut

Sans catégorie choisie, le Datencenter lisait **les seize sources** pour tout
profil : la paie, l'AU et la Personalakte comprises. Le voile
(`nurSichtbareKategorien`) les cachait **ensuite, dans le navigateur**. Les
pièces étaient donc descendues chez quelqu'un qui n'avait pas le droit de les
lire. Un voile n'est pas un droit.

## Ce que l'interrupteur change, allumé

1. **Les sources.** Sans catégorie choisie, l'écran ne demande que les sources
   des catégories que le profil peut voir (`sichtbareKategorien`), reclassements
   de la couche d'affichage compris. Pour un profil « material » : plus de
   `state:lohn`, `state:lohnexporte`, `state:antraege`, `state:verwaltung`.
2. **La prudence.** Une catégorie que l'on ne sait pas borner, ou une couche
   d'affichage illisible, font **tout lire**, comme avant : on ne retire jamais
   une pièce que l'on devait montrer.
3. **Le Bearbeitungsstand illisible** (22-3) ne se compte plus « Neu » : les
   quatre tuiles affichent « – », et la ligne du document dit
   « Stand nicht gelesen ». Le Stand n'est **pas** verrouillé (épingles
   S102-7 et r33-qm inchangées).

Éteint, les trois sont inertes : `quellenFuerSicht(..., false)` vaut `null`,
`statusUngelesen` vaut `false`.

## Hors interrupteur

Le protocole de suppression (22-14) passe par un cache de cinq minutes
(`src/modules/datencenter/loeschProtokoll.js`), qu'une écriture à nous relit
aussitôt. C'est une lecture de moins, pas un comportement neuf : aucun
interrupteur.

## Écran à contrôler

Material/Lager › Datencenter (onglet réseau) — avec un profil sans la paie :
la liste et les tuiles sont les mêmes qu'avant ; la couche de suivi coupée
donne « – » et « Stand nicht gelesen », jamais un chiffre faux.

## Retour en arrière

Retirer la clé de `read_from`. Le cache des interrupteurs se relit toutes les
cinq minutes, sans redéploiement.
