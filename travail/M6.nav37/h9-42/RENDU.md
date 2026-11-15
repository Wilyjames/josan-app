# RENDU — H9 sous EIN sur le candidat 42 (EN LOCAL)

**M6.nav37 · 2026-11-15T21:58Z** — consigne PERF `8end`, relayée par M6.

- Arbre : **`037b1441bed716ea61fc9bb866d3e9870e837992`** (`m4/train42-cand-v2-1114`).
- Build LOCAL par le harnais (clés `VITE_SUPABASE_*` factices). Rien posé, rien déployé, rien allumé.

## LE PRÉALABLE EXIGÉ : VERT

```
git grep -c perfStartLeserSetzen 037b1441be -- src/data/backendFlag.js
→ 037b1441be:src/data/backendFlag.js:1
```

**= 1.** La clé peut donc s'allumer sur cet arbre. La cause de la mesure contraire du 14.11 (`travail/M6.perf/H9-42-VERDICT-maKatalog.md`) n'est pas là.

Chaîne vérifiée dans la source, à la main :
- `src/data/backendFlag.js` l.20 — `perfStartLeserSetzen((d) => schalterAn(d) === true)` ; `schalterAn` n'est vrai que pour la valeur **`"an"`**.
- `src/lib/maStartPlan.js` l.138 — `MA_HEUTE_SCHALTER = "perf:ma_heute_wartet"`.
- `src/lib/maStartVorladen.js` l.51 — `if (aufPlan && perfSchalterAn(MA_HEUTE_SCHALTER)) wennMaSteht(los); else los();` — c'est la porte.
- `src/lib/maStartPlan.js` l.72 — `maSteht(doc)` vaut `doc.querySelector('[data-anker="ma-tabbar"]')`. **La condition que le code attend est exactement le repère que la consigne me donne à mesurer.**

## CE QUE J'AI MESURÉ, ET COMMENT

Démarrage **à froid** (contexte neuf, cache vide) d'un compte `mitarbeiter` du monde de démo local, **390×844**, arrivée sur **`/ma/plan`**, aucun clic, aucun lien profond.

Une seule horloge, `performance.now()` de la page :
- **apparition de la barre d'onglets** : un `MutationObserver` posé **avant la navigation** (script d'init), qui note l'instant où `[data-anker="ma-tabbar"]` paraît ;
- **départ du catalogue** : `performance.getEntriesByType("resource")`, `startTime` de `maKatalog-*.js`.

`delta = départ du catalogue − apparition de la barre`. **Critère : > 0 sous EIN.**

**6 démarrages à froid par état**, AUS et EIN alternés dans la même fenêtre de temps.

## RÉSULTAT : LE CRITÈRE EST TENU, 6 FOIS SUR 6

| état | n | delta min | delta médian | delta max | signe |
|---|---|---|---|---|---|
| **AUS** (clé absente) | 6 | −609,8 ms | −504,65 ms | −15,4 ms | **négatif 6/6** |
| **EIN** (`perf:ma_heute_wartet = "an"`) | 6 | **+0,9 ms** | **+4,55 ms** | **+27,9 ms** | **positif 6/6** |

**Les deux états ne se recouvrent pas** : `max(delta AUS) = −15,4 ms` < `min(delta EIN) = +0,9 ms`. Le signe sépare parfaitement les douze démarrages.

Sous **AUS**, `maKatalog-BNX_e2IM.js` (4 270 octets) part **avant** la barre d'onglets, d'une demi-seconde en médiane. Sous **EIN**, il part **après**, de quelques millisecondes — ce qui est attendu : `wennMaSteht` rend la main par `setTimeout(fn, 0)` dès que la barre paraît.

### Une tendance que je ne surévalue pas

La barre d'onglets elle-même paraît plus tôt sous EIN : médiane **537,0 ms** contre **1 195,1 ms** sous AUS. Mais **les étendues se recouvrent** (EIN va jusqu'à 1 077,7 ms, AUS descend à 648,7 ms). Avec 6 démarrages par état je peux affirmer le **sens**, pas un chiffre de gain. Il faudrait plus de répétitions pour le chiffrer, et ce n'est pas ce que la consigne demande.

## UN ÉCART AVEC LA CONSIGNE, QUE JE SIGNALE

La consigne dit « arrivée sur /ma/plan (**onglet Heute**) ». Le chemin est bien `/ma/plan` sur les 12 démarrages, mais l'onglet actif mesuré est **`plan`**, jamais `heute`. La porte, elle, ne dépend pas de l'onglet : elle dépend de `aufPlan = maStartPlan(role)` et de la clé. La mesure porte donc bien sur le cas visé — mais si « onglet Heute » désignait un autre état d'écran, dites-le et je le refais.

## FICHIERS

- `mesures/h9-6-demarrages.txt` — les 12 démarrages, un par ligne : instant de la barre, instant du catalogue, delta, `domInteractive`, `loadEventEnd`, nombre de scripts ; les minima, maxima, médianes et la séparation des deux états.

Aucune vignette : la mesure est une durée, et l'écran MA du monde de démo porte des prénoms (E78).
