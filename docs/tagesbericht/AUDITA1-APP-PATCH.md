# Audit A1 · homonymes — les Schichten du formulaire d'Antrag lues par le maId (un remplacement dans chacune des lignes 332 et 20067)

**Deux fiches au même nom : chacun voyait la Schicht de l'autre.** Le formulaire d'Antrag du Mitarbeiter
(`AntragModal`, Tausch / Urlaub / …) recevait `shifts={nextShifts(data,name).slice(0,15)}` : la liste des prochaines
Schichten lue par le NOM. La clé `ma:homonym_rest_maid_1121` est « an » en production, et Smart (« Deine Lage ») comme
la Sakra-Mappe lisent déjà la personne par son maId (`lib/homonymRestMaId.js`, `naechsteSchichtenVon`). Le formulaire
proposait donc, à l'un des deux homonymes, la Schicht de l'autre.

**La même porte que Smart et la Mappe.** `naechsteSchichtenVon(data, name, maId)` rend, sous la clé et quand la
session porte un maId, les Schichten de LA personne (règle du Plan du Mitarbeiter, `istMeineSchicht`) ; clé AUS ou
sans maId : `nextShifts(data, name)` tel quel, octet pour octet. `me` est la fiche du Mitarbeiter connecté, déjà
lue dans `MA` (même composant, `meId={me&&me.id}` plus haut). Aucun droit, aucune écriture, aucune requête de plus.

**UN remplacement dans CHACUNE des deux lignes (l. 332, l. 20067), aucune insertion.** Aucune autre couche ne touche
ces lignes : l'« avant » est la ligne de la base d'hier. Le fichier garde ses 22520 lignes.
`enteteModell.js`, `AuthGate.jsx`, `roles.js`, `styles.js` : rien.

## Ligne 332

L'import de la porte (`lib/homonymRestMaId.js`), posé sur la ligne d'import de `lib/woche.js`, avant son commentaire.

Avant (extrait, mot pour mot) :

```js
UNVOLLSTAENDIG_TEXT } from "../lib/woche.js";   // r35
```

Après :

```js
UNVOLLSTAENDIG_TEXT } from "../lib/woche.js"; import { naechsteSchichtenVon } from "../lib/homonymRestMaId.js";   // r35
```

Seul l'import s'ajoute, avant le commentaire « r35 B3 ». Le reste de la ligne est mot pour mot.

## Ligne 20067

Les Schichten proposées par le formulaire d'Antrag (`AntragModal`).

Avant (extrait, mot pour mot) :

```js
shifts={nextShifts(data,name).slice(0,15)}/>}
```

Après :

```js
shifts={naechsteSchichtenVon(data,name,me&&me.id).slice(0,15)}/>}
```

Seul `nextShifts(data,name)` devient `naechsteSchichtenVon(data,name,me&&me.id)`. Le reste de la ligne est mot pour mot.

Contrôle : `TZ=Europe/Berlin npx vitest run --maxWorkers=2 src/__tests__/audit-a1-homonym-naechste-schicht.test.js src/modules/tagesbericht/__tests__/app-kopplung.test.js src/modules/tagesbericht/__tests__/erfassungs-stand.test.jsx src/modules/tagesbericht/__tests__/wochen-vorrat.test.jsx src/modules/todo/__tests__/tb-ersatz-bericht-tag.test.jsx`.
