# Anträge · M9 GESPRAECH2 (30.11.2026, C24-2) — le décideur voit et tient le Gesprächstermin sous le Gespräch accordé (un remplacement dans chacune des lignes 403 et 13540)

**Le trou.** C24-2 (`antraege:gespraech_termin_2_1201`, migration 20261130235100) donne au décideur deux portes
(`gespraech_termin_verschieben`, `gespraech_termin_absagen`) et montre l'état du Termin (verschoben / bestätigt /
abgesagt). Le composant existe (`src/modules/abwesenheit/components/GespraechTerminEntscheiderZeile.jsx`), mais la
liste des Anträge du décideur (`function Antraege`) n'est écrite que dans App.jsx : aucun point de montage de module
pour un Gespräch accordé (`UrlaubVorschauZeile` est réservée à `urlaub`, `NachfassMarke` aux demandes ouvertes).

**Le geste.** Sous un Antrag `gespraech` au statut `genehmigt`, la ligne du décideur : « 📅 Gesprächstermin: 15.12.2026,
23:30 · Büro · mit Anna Arndt · verschoben · bestätigt », avec « Verschieben » (la boîte pré-remplie en heure de Berlin,
version lue, PT409) et « Absagen » (en deux temps). La porte de lecture `gespraech_termine_lesen_2` montre le Termin à
TOUT décideur (règle c15_e21 pour gespraech). AUS (défaut, clé absente, autre valeur, C24 éteint, erreur de lecture) :
le composant rend `null` et ne lit rien — la ligne de l'Antrag est celle d'hier au rendu près.

**UN remplacement dans CHACUNE des deux lignes (l. 403, l. 13540), aucune insertion.** Aucune autre couche ne touche
ces lignes : l'« avant » est la ligne de la base d'hier. Le fichier garde ses 22520 lignes. Chaque extrait « avant »
ENJAMBE le point d'insertion (texte avant ET après lui) : l'extrait « après » ne contient donc pas l'« avant », et la
couche se lit sans ambiguïté de préfixe (_patchStand.js, comme KRANKOFFEN). Import statique d'un module du même
dossier qu'un import existant (abwesenheit/components) : aucun chunk neuf (`npx vite build` : 140 assets, patch posé).
`enteteModell.js`, `AuthGate.jsx`, `roles.js`, `styles.js` : rien. Patch : `gespraech2-app.patch`.
Ordre des couches : … KRANKOFFEN → G2MSGS → GESPRAECH2.

## Ligne 403

L'import, DANS l'import existant du module abwesenheit (la ligne des imports `abwesenheitTor` … `urlaubGenehmigung.js`),
entre `useUrlaubVorschau.js` et `genehmigungDetails` : la ligne n'a pas de commentaire de fin, l'import et son
commentaire (`/* … */`, en bloc pour que l'import qui suit reste du code) s'y glissent. Pas une ligne neuve.

Avant (extrait, mot pour mot) :

```js
"../modules/abwesenheit/useUrlaubVorschau.js"; import { genehmigungDetails
```

Après :

```js
"../modules/abwesenheit/useUrlaubVorschau.js"; import GespraechTerminEntscheiderZeile from "../modules/abwesenheit/components/GespraechTerminEntscheiderZeile.jsx"; /* M9 C24-2 (30.11) : la ligne du décideur sous un Gespräch accordé (l.13540), import STATIQUE, aucun chunk neuf ; sous antraege:gespraech_termin_2_1201, AUS = null (hier : pas d'import) */ import { genehmigungDetails
```

Seuls l'import et son commentaire s'ajoutent ; le reste de la ligne est mot pour mot.

## Ligne 13540

La ligne de l'Antrag dans la liste du décideur : juste après le `</div>` du détail (`antrag-d`) et avant la ligne de
l'aperçu Urlaub (`UrlaubVorschauZeile`, réservée à `urlaub`).

Avant (extrait, mot pour mot) :

```js
})()}</div>{a.typ==="urlaub"&&((st===
```

Après :

```js
})()}</div>{a.typ==="gespraech"&&st==="genehmigt"&&<GespraechTerminEntscheiderZeile antrag={a}/>}{/* M9 C24-2 (30.11) : le Gesprächstermin du décideur — état (verschoben / bestätigt / abgesagt), Verschieben, Absagen ; sous antraege:gespraech_termin_2_1201, AUS = null (hier : rien sous un Gespräch accordé) */}{a.typ==="urlaub"&&((st===
```

Seule la ligne du Gesprächstermin (et son commentaire JSX) s'insère ; `UrlaubVorschauZeile` et le reste de la ligne
restent mot pour mot.

Contrôle : `npx vitest run --maxWorkers=1 src/__tests__/l5/gespraech-termin-2-client.test.jsx src/modules/tagesbericht/__tests__/app-kopplung.test.js src/modules/tagesbericht/__tests__/erfassungs-stand.test.jsx src/modules/todo/__tests__/tb-ersatz-bericht-tag.test.jsx` (sous TZ=UTC puis TZ=Europe/Berlin), « offen » (base reconstruite) et « gesetzt » (toutes les couches, GESPRAECH2 comprise).
