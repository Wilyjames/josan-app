# Wortlaut 322 : la ligne d'hôte du veilleur de l'Unterkunft

le propriétaire, mot pour mot : « le prüfung se fait automatiquement et selectionne les canditats.. ensuite un examen se fait humainement..en hintergrund ».

Remise de la fenêtre 2 à la fenêtre intégratrice. `src/legacy/App.jsx` n'est pas à moi ; la ligne est écrite telle quelle, prête à poser.

---

## 1. Ce qui est posé et mesuré (rien à faire)

| Pièce | Fichier |
|---|---|
| La Prüfung pure, hors de tout rendu | `src/modules/unterkunft/pruefung.js` |
| Le veilleur | `src/modules/unterkunft/components/UnterkunftWaechter.jsx` |
| Les deux sortent par la porte du module | `src/modules/unterkunft/index.js` |

Mesure : 66 fichiers, 949 cas verts dans le module, eslint muet.

---

## 2. L'ancre de texte

Dans `src/legacy/App.jsx`, composant `Dispo`, le bloc des sentinelles, qui commence par :

```
        <div className="mainbar-tools no-print">
```

et où se montent déjà `MaterialWaechter`, `FuhrparkWaechter`, `KraftstoffWaechter` et `AbwesenheitWaechter`.

## 3. La ligne à poser

Juste après `<AbwesenheitWaechter … />` :

```jsx
          {/* WORTLAUT 322 — Sentinelle de l'Unterkunft : la Prüfung tournait
              UNIQUEMENT quand quelqu'un ouvrait l'onglet, donc un homme
              pouvait partir cinq jours à quatre cents kilomètres sans que rien
              n'ait été examiné. Elle sélectionne les candidats et NOMME ce
              qu'elle a dû écarter ; elle ne réserve rien, ne crée aucun
              logement et n'enregistre aucune décision. Rend null. */}
          <UnterkunftWaechter weeks={data.weeks} mitarbeiter={data.stammdaten.mitarbeiter}
            baustellenAdr={(data.stammdaten && data.stammdaten.baustellenAdr) || null}/>
```

## 4. L'import

```jsx
import { UnterkunftWaechter } from "../modules/unterkunft/index.js";
```

À placer auprès des autres imports de modules. **Vérifie s'il existe déjà un import depuis `../modules/unterkunft/index.js`** : dans ce cas, ajoute seulement le nom à l'accolade existante, plutôt qu'une seconde ligne d'import du même fichier.

## 5. Ce qu'il faut savoir avant de poser

* **Il lit par les clés du module** (`UNTERKUNFT_QK`, `["unterkunft","zuordnungen"]`, `["kraftstoff","leitstand"]`, etc.). React Query dédoublonne : aucune requête de plus quand l'écran est ouvert en même temps.
* **Il n'écrit que par les portes**, qui gardent leurs refus et écrivent leur Verlauf. L'acteur est `« Automatische Prüfung »` : ni une personne ni un libellé de fonction (Wortlaut 260).
* **Il ne tourne pas en rond** : signature du monde, puis cache de session, puis le refus de doublon de la porte comme dernier mot.
* **`baustellenAdr` vaut `null` quand les Stammdaten ne le portent pas**, et c'est voulu : `praemissenLesen` le compte alors comme non lu, et le tour s'abstient au lieu de conclure sans adresses.

## 6. Ce qui n'est PAS encore prouvé, et que je ne ferai pas passer pour prouvé

Le composant n'est **pas rendu** dans un banc (ses huit lectures demanderaient huit doublures) et il n'est **pas encore monté**. Son contrat est tenu par un banc qui lit son source avec ses témoins : la liste entière des candidats, l'acteur automatique, aucune porte d'engagement, les cloches posées et retirées dans le même tour, la signature sans l'heure, la garde des prémisses avant la première écriture.

**La preuve d'écran reste due** : une fois la ligne posée et la bascule faite, il faut voir les candidats apparaître sans que personne n'ouvre l'onglet, et la cloche du métier Unterkunft arriver. Je la prendrai dès que la mémoire et le staging le permettent.
