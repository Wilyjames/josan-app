# A54 — BESOIN COMPTE 1 (patchs prouvés dans un arbre jetable)

Le lot A54 ferme 5.3, A06-5, A06-6 et 7.5 n° 2 dans `src/modules/v2/modell/audit54.js`, derrière la porte
`modell/audit54Tor.js` et la clé `concept:v2_audit54_1219` (AUS), par ajout seulement. Les moteurs aktiviert
`zeit/zahlen.js`, `zeit/vertraege.js`, `dossier/beziehung.js` et `kern/vertrag.js` rendent la même sortie
(banc `modell/__tests__/audit54.test.js`). Les moteurs purs ne lisent aucune clé : seules les portes et les écrans
appellent `audit54Tor`.

## Branché côté compte 2 (sur la branche, pas de patch)
- **7.5 n° 2** — `szenario/anfrageTor.js` (porte c2 de la demande) : étape 3 « Bedarfe entwickeln » + `prioritaet`.
  Banc `szenario/__tests__/audit54-appelants.test.js` : AUS = empreinte de la base c4adee9a59 (`1c0d9ea2d2d3837d`).

## Patchs pour le compte 1 (base : `reprise/c2-seul-a54-appelants-1219`, à appliquer dans l'ordre, `git apply`)
| Patch | Point | Fichier (propriétaire) | Banc ajouté | Rouge avant | Vert après (UTC et Berlin) |
|---|---|---|---|---|---|
| `01-a06-5-lage.patch` | A06-5 | `v2/ansicht/lage/V2LageVoll.jsx` (REPRISE, V2-TERRAIN lot 3) | `lage/__tests__/lage-a54-1219.test.jsx` | 3/3 rouges | 3/3 |
| `02-5-3-audit16.patch` | 5.3 | `v2/anschluss/audit16.js` (zone interdite) | `anschluss/__tests__/audit16-a54-1219.test.js` | 1/2 rouge | 2/2 |
| `03-audit54-liste-appelants.patch` | — | `v2/modell/__tests__/audit54.test.js` (c2) : la liste des appelants permis gagne audit16 et V2LageVoll | — | — | 17/17 |

Dans l'arbre patché, toujours verts en UTC et à Berlin : `lage-voll-1218` 17/17, `lage-null-1218` 5/5,
`audit16-1218` 11/11, `sicht-ohne-lookbehind-1218` 2/2. Rouges préexistants seulement : `architektur-16-1-2`
(propagation/zyklus.js → ausfuehrung) et `keine-paie` (zweiterStand.js, audit104/HeuteZuerst.jsx).

- **A06-5** : la marque « überfällig » de la liste « noch zu klären » devient le composant `UeberfaelligMarke`. À clé AUS,
  il rend `<b>überfällig</b>`, à l'octet comme avant. À clé AN, il rend « überfällig seit 14.12.2026 · zuständig unbekannt »
  (`data-ton="warnung"`) : la Lage ne lit pas de responsable, donc jamais de rouge (6.5). Le jour vient de Berlin.
  L'écran ne change ni de mise en page ni de CSS : à 390 comme à 1280, seul le texte de la marque change, et seulement à
  clé AN, liste ouverte.
- **5.3** : `vertragPruefen("relation")`. À clé AN, un mot du vocabulaire unique (`alternativ`, `fakultativ`,
  `provisorisch`) passe le contrôle comme son équivalent de `zeit/vertraege.js`. À clé AUS, on garde l'objet d'origine
  et le même résultat.

## A06-6 — branché côté compte 2 (lot I121, branche reprise/c2-seul-a06-6-1219)
Le tableau de bord `ansicht/tafel/V2Tafel.jsx` (c2) affiche les pourcentages « ensemble » (6.4). À clé AN, sous
« Prozentwerte zusammen », Bedarfsdeckung et Einsatzbereitschaft sont recalculées sur le même périmètre (dates, sites,
annulations, Stand lu, maillon « Geplant ») ; sinon on lit « nicht vergleichbar: <Grund> », jamais 0. À clé AUS, données
et HTML ont l'empreinte de la base. `zeit/zahlen.js#angleichen` reste sans appelant (compte 1). Le patch 03 couvre aussi
ces deux importeurs.

## Plus tard (unification complète, sort de la clé)
Remplacer `RELATION_ARTEN` de `zeit/vertraege.js` par `BINDUNGEN`, et ajouter `prioritaet` au contrat `Bedarf` de
`kern/vertrag.js` (docs/v2-1216/CONTRAT.md §2). Les deux changent la sortie d'un moteur aktiviert : sous clé, avec banc.
