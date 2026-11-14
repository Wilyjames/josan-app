# Interrupteur `read_from["<domaine>:blob"] = "aus"` — « blob aus » par domaine (ZEILE-C / E3)

Fiche posée le 14.11.2026 par M4.SOCLE-RESEAU, item E3 (train 42), avec la part CLIENT du code.

## ⚠ AUCUN DOMAINE N'EST ALLUMÉ, ET LE TRAIN 42 N'EN ALLUME AUCUN

Le propriétaire a tranché le 14.11 à 07:03Z : « Blob aus = OUI, EN DERNIER (après le train 43, un
domaine à la fois, petit domaine sans paie d'abord, comparaison bloc/lignes avant) ». M4 l'a précisé
le 14.11 à 12:15Z (`travail/M4/plan/DECISIONS-PROPRIETAIRE.md` l.122-126) : cette décision porte sur
l'ALLUMAGE ; le CODE entre au 42, **inerte**. Le train ne pose donc AUCUNE clé `<domaine>:blob`.
Les allumages vont dans le bloc « APRÈS 43 », un domaine à la fois.

Preuve d'inertie, et c'est une garde, pas une promesse : `src/__tests__/zeile-c/blob-aus-client.test.js`
cas ① et ③ — sans lecteur et sans clé, aucun domaine n'est en « blob aus », et aucune source du
navigateur n'écrit cette clé. Si quelqu'un en posait une dans le train, ce banc rougit.

## Ce que fait la clé

- **Absente (aujourd'hui, et tout le train 42)** : la lecture est mot pour mot celle d'avant. Si la
  porte des lignes ne répond pas, le navigateur retombe sur le blob, comme toujours.
- **`"aus"` pour un domaine** : le navigateur ne retombe **jamais** sur le blob gelé de ce domaine.
  Il lit les lignes ; une lacune (la porte annonce `quelle: "fehler"`) ou une porte muette **LÈVE**
  une erreur visible `ZEILE_FEHLT`, que `storage.js` signale par `lib/leseFehler.js` — l'écran dit
  « Konnte nicht geladen werden » au lieu de servir en silence une valeur périmée. C'est la même
  doctrine que I3 : « source absente lue comme un zéro » est le piège que la maison connaît.

Côté navigateur, la clé n'est qu'un AVIS. Ce qui rend « blob aus » vrai, c'est la marque au serveur
(`kv_blob_aus_setzen`) et sa garde : `schreib_zeile` + `lies_zeile` EIN, parité 0, et la liste
d'obstacles `kv_blob_aus_hindernis`. Ces migrations (433360 / 433370) sont à **A.mig**, pas ici.

## Parts du code

- `src/data/blobAus.js` (NEUF, module-feuille) : la clé, son suffixe, la réponse. Sans lecteur : AUS.
- `src/data/backendFlag.js` (fin de la l.403, ligne remplacée) : pose le lecteur, qui lit la MÊME
  carte que `lies_zeile.<d>` / `schreib_zeile.<d>`.
- `src/lib/liesZeile.js` : `liesZeileFuer` tient compte de la marque, `blobAusFuer`, `zeileFehlt`, et
  les trois endroits de `zeilenLesenUmhuellen` où le blob ne doit plus servir de repli.

**Pourquoi un module-feuille et non un export de `backendFlag.js`** : 141 bancs remplacent
`backendFlag.js` par une doublure (`vi.mock`). Un export neuf que `liesZeile.js` irait y chercher les
casserait tous dès son premier appel. Avec la feuille, un banc qui double `backendFlag` empêche
seulement l'injection : la réponse reste AUS, le repli le plus sûr.

## Écran à capturer (seulement quand un domaine sera allumé, après le 43)

L'écran du domaine choisi, avec une lacune de ligne provoquée : « Konnte nicht geladen werden » +
« Erneut laden », et surtout AUCUNE valeur périmée affichée. 390 et 1440, clair et sombre.
