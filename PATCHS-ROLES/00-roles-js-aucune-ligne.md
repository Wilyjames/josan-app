# PATCH 00 — `src/lib/roles.js` : AUCUNE ligne (1901 avant, 1901 après)

Préparé par A.q-dette (branche `a/q-dette-1111`), base : candidate du train 30 @2a8b95bc09 — les lignes AVANT sont identiques, octet pour octet, sur la tête du lot J @7dec30073c.

**Porteur** : A.u-roles. **Rien à appliquer dans roles.js.**

## Pourquoi

- Le registre des droits (clé, groupe, libellé, phrase, rôles par défaut) n'est pas dans roles.js : c'est `SONDERRECHTE` de `src/lib/rechteKatalog.js` (lignes 91–161). roles.js ne porte que les listes historiques que le catalogue importe (`SCHREIB_BEREICHE`, `DISPO_ALLOW`, `LOHN_JE_PERSON`…).
- Le lot J lit ses deux droits par `rechtOderStandard(<droit>, drole, <liste>)`. Les listes de repli vivent hors de roles.js : `MIETE_GELD_ROLLEN` (`src/modules/material/miete.js:330`) et `VORSCHUSS_BETRAG_STANDARD` (`src/lib/geldSicht.js`, fichier neuf du lot J). Le banc `src/lib/__tests__/w4-rechte-listen-gleich-katalog.test.js` tient l'égalité liste = standard du catalogue : aucune copie dans roles.js n'est nécessaire.
- `geldSicht.js` n'importe de roles.js que `DISPO_ALLOW` et `siehtLohnJePerson`, qui existent.
- Même constat, fait séparément, par A.u-roles (`RAPPORT-a-u-roles-1111.md` §2, tête dca57502d).

## Ce qui remplace ce patch

Les lignes demandées (clé, libellé, groupe, rôles par défaut) sont dans **PATCH 01** (`rechteKatalog.js`, deux remplacements). Proposition à A.chef-lib / A.chef-uniques : A.u-roles l'applique (le registre des droits va avec les rôles), sauf si `rechteKatalog.js` a déjà une fenêtre A.l-*.

## Écarté, avec raison

- `src/lib/rechteModulKarte.js` `KOPPLUNG_NIE_LISTE` (suggestion de A.u-roles) : **pas de changement**. Cette liste n'agit que sur les droits qu'une vue LIT (`MODUL_KARTE.<vue>.liest`) ; aucune vue ne lit les deux droits neufs, donc aucun menu ne peut les donner par couplage. Les y écrire sans les écrire aussi côté serveur créerait un écart code/serveur pour un effet nul.

## Banc

`src/__tests__/rechte/dette-lot-j-geldsicht-registre.test.js` — ne dépend d'aucune ligne de roles.js.
