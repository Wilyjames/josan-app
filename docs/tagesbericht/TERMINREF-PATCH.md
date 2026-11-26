# Tagesbericht · Zielgespräch — le `termin_ref` du Termin (patch à poser par M9 à la fusion de c2c4)

**Concept v7 §4 « B » et « E »** ; audit TB.2 (26.11) n° 4 ; R5 du verdict C2C4T. Quand « Termin vorschlagen » (clé
`tagesbericht:zielgespraech_termin`, `ZielgespraechTermin.jsx` de `origin/m3/tb-c2c4` @977ab621b3) a posé le Termin dans le fil
à deux, l'entretien doit garder sa **référence** : la colonne `tagesbericht_zielgespraeche.termin_ref` (20261125300000, format
`^[A-Za-z0-9_:.-]{1,80}$`, op `verschieben` qui l'accepte). Aucun écran ne la remplissait.

**Pourquoi un patch :** le code du Termin n'est pas dans la base de `m3/tb-konzept-a` (`m9/tb-integration` @6b10f739f6). Ce lot
pose seulement, dans `src/modules/tagesbericht/zielgespraechRepository.js` :
- `terminRefSetzen(g, terminId)` — **pure** : l'op `{ art: "verschieben", id, version, termin_ref }` (SANS `datum` : le serveur
  garde la date, aucune cloche ne part), ou `null` (entretien absent ou plus « geplant », version manquante, id hors format, déjà posée) ;
- `zielgespraechRepository.terminRefSchreiben(g, terminId)` — le branchement : clé `tagesbericht:zielgespraech_termin` AUS (ou
  la chaîne du Zielgespräch AUS) ou rien à poser → `null`, **aucun appel** ; sinon `schreiben(op)` (l'entretien, ou `{ fehler, code }`).
Banc : `src/modules/tagesbericht/__tests__/terminref.test.js`.

## La ligne d'appel (à poser par M9 dans `src/modules/tagesbericht/components/ZielgespraechTermin.jsx` de c2c4)

Imports à ajouter en tête du fichier :

```js
import { zielgespraechRepository } from "../zielgespraechRepository.js";
import { zielgespraechNeuLaden } from "../zielgespraechHooks.js";
```

Dans `senden`, la ligne de c2c4 :

```js
    if (r && r.ok) { setM({ text: tt("Termin im Chat vorgeschlagen"), fehler: false }); setOffen(false); setId(terminId()); }
```

devient :

```js
    if (r && r.ok) { await zielgespraechRepository.terminRefSchreiben(g, r.id); zielgespraechNeuLaden(); setM({ text: tt("Termin im Chat vorgeschlagen"), fehler: false }); setOffen(false); setId(terminId()); }
```

Le reste du fichier est mot pour mot. Notes pour la pose :
- l'entretien relu porte une version + 1 : la carte (`key = g.id + ":" + g.version` dans `ZielgespraecheTeam.jsx`) se remonte, et la
  ligne « Termin im Chat vorgeschlagen » disparaît avec elle — attendu ; le Termin se voit dans le fil à deux (R5, KommTeam) ;
- un refus de l'op (conflit PT409, entretien plus « geplant ») ne retire pas le Termin envoyé : `terminRefSchreiben` ne lève jamais ;
- aucune migration, aucun droit neuf, aucun lien avec la paie.
