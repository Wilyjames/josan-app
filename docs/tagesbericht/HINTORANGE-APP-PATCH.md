# Tagesbericht · M9 hint-orange — les bandeaux « Konnte nicht gelesen werden » en `hint orange` (un remplacement dans chacune des lignes 12201 et 15039)

**`.hint.warn` n'existe pas.** Ni `src/styles.js` ni la refonte (`src/styles/refonte/*`) n'ont de règle `.hint.warn` :
`warn` n'existe que sur d'autres blocs (`.toast.warn`, `.drow.warn`, …). Les deux bandeaux de lecture tombée
d'App.jsx s'affichent donc comme une note grise pointillée (`.hint` seule) : sous `.rf-kraft`, rgb(95,102,114),
fond transparent, cadre 1px dashed.

**Un avertissement de lecture, pas une erreur de saisie.** Les deux bandeaux disent qu'une lecture (`useQuery` en
`isError`) est tombée et que l'affichage est incomplet. Rien n'a été saisi de travers : ce n'est pas `.hint.rot`
(l'erreur), c'est l'avertissement de la maison, `.hint.orange` (`styles.js` l.5241-5242 : `C.amberSoft` / `C.amber` ;
refonte `material.js` l.132 : `--rfm-warn-fl` / `--rfm-warn` sous `.rf-kraft`), déjà écrit `hint orange` sur 33 sites,
dont des échecs de lecture du même genre.

**Aucune couleur nouvelle** : la classe existe, avec son mode sombre ; `styles.js` n'est pas touché. Le texte,
`role="alert"` et les `data-anker` restent mot pour mot.

**Hors paie.** Les sites `hint warn` du domaine paie (`AbwesenheitenView`, `UrlaubArbeitHinweis`,
`LohnabzuegeTab`) ne sont pas touchés : ils restent à la coordination.

**UN remplacement dans CHACUNE des deux lignes (l. 12201, l. 15039), aucune insertion.** Aucune autre couche ne touche
ces lignes : l'« avant » est la ligne de la base d'hier. Le fichier garde ses 22520 lignes.
`enteteModell.js`, `AuthGate.jsx`, `roles.js`, `styles.js` : rien.

## Ligne 12201

Le bandeau du plan (`.dispo-plan`, `data-anker="plan.lesefehler"`).

Avant (extrait, mot pour mot) :

```js
<div className="hint warn" role="alert" data-anker="plan.lesefehler">
```

Après :

```js
<div className="hint orange" role="alert" data-anker="plan.lesefehler">
```

Seul `hint warn` devient `hint orange`. Le reste de la ligne est mot pour mot.

## Ligne 15039

Le bandeau du Kraftstoff (`.rf-kraft`, `data-anker="fuel.lesefehler"`).

Avant (extrait, mot pour mot) :

```js
<div className="hint warn" role="alert" data-anker="fuel.lesefehler">
```

Après :

```js
<div className="hint orange" role="alert" data-anker="fuel.lesefehler">
```

Seul `hint warn` devient `hint orange`. Le reste de la ligne est mot pour mot.

Contrôle : `TZ=Europe/Berlin npx vitest run --maxWorkers=1 src/__tests__/hint-orange-lesefehler.test.js src/modules/tagesbericht/__tests__/app-kopplung.test.js src/modules/tagesbericht/__tests__/erfassungs-stand.test.jsx src/modules/tagesbericht/__tests__/wochen-vorrat.test.jsx src/modules/todo/__tests__/tb-ersatz-bericht-tag.test.jsx`.
