# Plan · M9 KRANKOFFEN (30.11.2026, C21) — la Krankmeldung non tranchée se voit dans la cellule du plan Dispo (un remplacement dans chacune des lignes 404 et 10845)

**Le trou.** Le plan ne voit une absence qu'ACCORDÉE (`abwesenheitInKraft`, `regeln.js:32` → `buildAbsences`,
`lib/woche.js`) : un Mitarbeiter qui s'est déclaré malade ce matin reste « libre » au plan jusqu'à la décision, et
l'Einsatzleitung peut le planifier sans le savoir.

**Le geste.** Sous l'interrupteur client `plan:krank_offen_hinweis_1130` (fiche
`docs/schalter/plan-krank-offen-hinweis-1130.md`), la cellule du Wochenplan d'un jour couvert par une Krankmeldung
NON tranchée (`typ: "krank"`, `abwesenheitUnentschieden(status)`) porte une marque ambre « Krankmeldung offen »
(`data-anker="plan-krank-offen"`). C'est un AVERTISSEMENT, pas une exclusion : `regeln.js:32` reste tel quel, seul
`genehmigt` exclut (`isAbsent`, `abwesenheitAm`, la porte de planification ne changent pas). Une absence accordée
(déjà marquée en rouge, `a`) n'en reçoit pas une seconde. Seulement le FAIT : ni motif, ni pièce, ni diagnostic.
Toute la règle vit dans `src/modules/abwesenheit/krankOffenHinweis.js` (L5-v2, déjà dans l'arbre) : la cellule ne
fait que l'appeler avec `antraege` (prop de `PlanEdit`), le nom effectif `nmw` et le jour `dd`.
AUS (défaut, clé absente, autre valeur, erreur de lecture) : `krankOffenHinweis` rend `null`, la cellule est celle
d'hier au rendu près.

**Gel Istzeit.** Ni `ma/MaPlan` ni la carte Ist ne sont touchés : la marque vit dans la seule cellule Dispo.

**UN remplacement dans CHACUNE des deux lignes (l. 404, l. 10845), aucune insertion.** Aucune autre couche ne touche
ces lignes : l'« avant » est la ligne de la base d'hier. Le fichier garde ses 22520 lignes (le patch de L5-v2,
écrit avant B6BIS et L1PLAN, ajoutait l'import en fin de fichier : 22521 lignes ; il est remplacé par celui-ci).
`enteteModell.js`, `AuthGate.jsx`, `roles.js`, `styles.js` : rien. Patch : `krankoffen-train53.patch`
(`git apply --check` sur origin/m3/train53 @264be35ca3). Ordre des couches : … HINTORANGE → B6BIS → L1PLAN → KRANKOFFEN.

## Ligne 404

L'import, en fin de l'import EXISTANT de `luSchalter.js` (abwesenheit), AVANT le commentaire `// Audit 18-K4` qui
finit la ligne (un import posé après lui serait commenté). Pas une ligne neuve : les numéros cités par les autres
couches ne bougent pas. L'extrait « après » ne contient pas l'« avant » : la couche se lit sans ambiguïté
(_patchStand.js).

Avant (extrait, mot pour mot) :

```js
luSchalter.js";   // Audit 18-K4
```

Après :

```js
luSchalter.js"; import { krankOffenHinweis } from "../modules/abwesenheit/krankOffenHinweis.js";   // M9 KRANKOFFEN (30.11) : la marque « Krankmeldung offen » de la cellule du plan (l.10845, C21), sous plan:krank_offen_hinweis_1130, AUS = rien (hier : pas d'import, la Krankmeldung non tranchée invisible au plan)   // Audit 18-K4
```

Seuls l'import et son commentaire s'ajoutent ; le reste de la ligne, commentaire `// Audit 18-K4` compris, est mot
pour mot.

## Ligne 10845

La cellule du Wochenplan (`chips` de la case), juste après la marque rouge de l'absence accordée `a`.

Avant (extrait, mot pour mot) :

```js
{a&&<span className="wchip red">{a}!</span>}{/* 02.10.2026
```

Après :

```js
{a&&<span className="wchip red">{a}!</span>}{/* M9 KRANKOFFEN (30.11) · C21 : la Krankmeldung NON tranchée de ce jour, une marque et non une exclusion (regeln.js:32 inchangé) ; sous plan:krank_offen_hinweis_1130, AUS = rien (hier : invisible au plan jusqu'à la décision) */}{(()=>{const ko=krankOffenHinweis(antraege,nmw,dd,{abwesend:a});return ko?<span className="wchip amber" data-anker="plan-krank-offen" title={tt("Krankmeldung noch nicht entschieden — nur ein Hinweis, keine Sperre")}>{tt(ko)}</span>:null;})()}{/* 02.10.2026
```

Seule la marque (et son commentaire JSX) s'insère entre la marque rouge `a` et le commentaire SMART v1 §6 ; les
autres marques, `Ersatz vorbereiten`, `zeileChips` restent mot pour mot.

Contrôle : `npx vitest run --maxWorkers=1 src/__tests__/l5/krank-offen-hinweis.test.js src/__tests__/l5/krank-offen-app-zelle.test.jsx src/modules/tagesbericht/__tests__/app-kopplung.test.js src/modules/tagesbericht/__tests__/erfassungs-stand.test.jsx src/modules/tagesbericht/__tests__/wochen-vorrat.test.jsx src/modules/todo/__tests__/tb-ersatz-bericht-tag.test.jsx` (un fichier à la fois, sous TZ=UTC puis TZ=Europe/Berlin).
