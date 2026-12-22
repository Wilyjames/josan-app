# fix:krise_reserve_echt_1222 — « Krise durchspielen » : la réserve compte les vraies personnes

**Clé** : `read_from["fix:krise_reserve_echt_1222"] = "an"` — **livrée AUS** (absente). Lue par le client :
`src/modules/v2/ansicht/inverse/kriseReserve1222.js` (`kriseReserveAn`).

**Base** : h93 9be12620e6b.

**Retour / Rückweg** : « aus » ou absente → le calcul d'hier. Aucune donnée à reprendre.

**Pourquoi** : recette des 60 cas du 22.12, défauts D3 et D9 (R01, R38). La Krise ne recevait ni les Abwesenheiten ni les
Qualifikationen déjà lues par l'app : une personne malade comptait comme réserve et portait un plan ; une personne libre et
qualifiée n'y était pas.

## Ce que fait la clé AN
- Absent (malade, congé, formation) cette nuit-là : pas une réserve.
- Le titre décide : registre des Qualifikationen, ou pièce contrôlée du dossier. Sans titre valable : pas une réserve.
- Avoir déjà tenu la fonction dans le plan, sans titre saisi : réserve « à confirmer », jamais « bereit ». Titre périmé : non.
- Une personne qui sait deux fonctions compte une seule fois, d'abord là où un poste est ouvert.
- Une source absente reste « nicht gelesen ». Aucun nom, aucun montant nouveau.

**Écrans** : Planspiel › Krise durchspielen, Planspiel › Ziel suchen, Zwilling-Steuerung › Ziel suchen · echter Plan, Strategie.

**Limite** : les blocages du dossier (Mitarbeiter-Dokumente) ne sont pas jugés ici ; l'écran les cite sous « nicht gelesen ».
Un plan sans numéro de Mitarbeiter sur la ligne n'est pas rapproché de la fiche (signalé à C2-SIM-KERN).

**Empfehlung: an**
