# Tagesbericht · C1-d — la file de la GF pour la tuile « Wochenvorrat je Funktion » (clé `tagesbericht:signale` ; patch à poser par M8, porteur du jeton)

**R2 du k97p konzept-a** (T2 §3 fait foi) : la tuile du Cockpit compte, par fonction, les **faits ouverts de la file de la GF** —
la même lecture que la réserve KW (`WochenVorrat.jsx` : `entscheidungenFuer(drole, menueWelt)`, le monde que la coque bâtit
DÉJÀ pour la file des décisions et les pastilles). Aucune requête de plus, aucune migration, aucun droit neuf.
**Pourquoi un patch :** `src/legacy/App.jsx` se prend par jeton ; M3 ne l'édite pas sur `m3/tb-konzept-a`.

Sans le patch, la tuile reste juste : hors démo elle dit « nicht gemessen » (jamais un zéro) ; en démo elle lit le petit monde
de `vorratDemo.js`. Clé `tagesbericht:signale` AUS : les deux props ne sont jamais lues, « Tagesberichte · Team » d'hier aux mêmes
octets (banc `signale-ansicht.test.jsx` ①).

**UN remplacement dans UNE ligne (l. 6127), aucune insertion.** `enteteModell.js`, `AuthGate.jsx`, `roles.js`, `styles.js` : rien.

## Ligne 6127

Avant (extrait, mot pour mot) :

```js
{view==="tagesberichte_team"&&<TagesberichteTeam/>}
```

Après :

```js
{view==="tagesberichte_team"&&<TagesberichteTeam vorratWelt={menueWelt} drole={drole}/>}
```

`menueWelt` et `drole` sont ceux que la même ligne passe déjà à `MeinTagesbericht` (C-APP-PATCH). Le reste de la ligne est mot pour mot.
Contrôle : `TZ=Europe/Berlin npx vitest run --maxWorkers=1 src/modules/tagesbericht/__tests__/signale-ansicht.test.jsx`.
