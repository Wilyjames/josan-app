# `arbeitsunfall:foto` — la photo de la déclaration d'accident

**État livré : AUS.** T44, lot 41 P65. Décision M6 du 16.11.2026
(message bus `20261116T153350Z-M6-M3_ma-b-yczm`).

## Ce que la clé commande

| | Écran du Mitarbeiter (`ArbeitsunfallMelden`) | Ce qui part |
|---|---|---|
| **AUS** (absente, autre valeur, carte illisible) | aucun sélecteur de photo | `p_foto_datei: null` |
| **AN** | un sélecteur `au-foto` (`accept="image/*"`) | l'**id** du fichier déposé |

AUS, c'est l'écran du 12.11 **octet pour octet** : le repli décidé par M1 après
l'audit FAUTE-ARBEITSUNFALL-01 reste en vigueur tant que la clé est éteinte.

## Pourquoi elle existe

L'audit du 12.11 avait raison : un `file:*` du magasin commun que rien ne
référence se lit par les 15 profils Dispo. M1 avait donc posé `fotoDatei: null`
en dur. **La porte serveur a été posée depuis** — migration
`20261113432250_fix_arbeitsunfall_01_foto_nur_verbandbuch.sql`, fonction
`arbeitsunfall_foto_urteil` : sous sa propre clé
`arbeitsunfall:foto_nur_verbandbuch`, la photo d'une déclaration se lit par son
auteur et par `lesen.verbandbuch` seulement. On ne jette pas une fonction prête.

Les deux clés ne se confondent pas :

- `arbeitsunfall:foto_nur_verbandbuch` — **serveur** : qui a le droit de LIRE
  une photo déjà posée. Banc : `src/modules/arbeitsunfall/__tests__/fix-au01-foto-nur-verbandbuch-pglite.test.js`.
- `arbeitsunfall:foto` — **client** : si l'écran peut en JOINDRE une.

Allumer celle-ci sans celle-là remettrait la faute du 12.11.

## La règle hors ligne

Celle du Fuhrpark (`modules/fuhrpark/fotoAnhang.js`), elle-même celle de la
Krankmeldung (`lib/files.js`, K1-OFFLINE) : **le binaire n'entre jamais dans la
file** (n°416). Il part au magasin avant l'envoi ; la déclaration n'emporte que
son id, qui est le seul champ que `warteschlange.js` garde. Sans réseau, le
magasin refuse : la déclaration part **sans** photo — elle n'est pas perdue,
elle attend dans la file comme toute saisie — et l'écran dit
`FOTO_SPAETER_TEXT`. Un refus qui n'est pas un défaut de réseau (taille, type,
droit) lève comme avant.

## Fichiers

- `src/modules/arbeitsunfall/fotoSchalter.js` — la clé et sa garde.
- `src/modules/arbeitsunfall/foto.js` — `unfallFotoAblegen`, sans écran.
- `src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx` — le sélecteur.

## Bancs

- `src/modules/arbeitsunfall/__tests__/t01-arbeitsunfall-client.test.jsx` —
  cas ② (témoin AUS : aucun champ, aucun `file:*`, `p_foto_datei` null),
  ⑦ (AN : l'id part, jamais les octets), ⑧ (AN sans réseau : sans photo,
  le texte le dit), ⑨ (sans clé posée, la garde est fermée).
- `src/modules/arbeitsunfall/__tests__/fix-au01-foto-nur-verbandbuch-pglite.test.js` —
  la porte serveur.

## Allumage

La clé change un **envoi** : son allumage passe par un essai de geste (R9), et
seulement après `arbeitsunfall:foto_nur_verbandbuch`.

## Retour arrière

Retirer la clé de `app_config.read_from`, ou la mettre à autre chose que `an`.
Aucune migration à défaire, aucune donnée à reprendre.
