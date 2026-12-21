# L13 P-FICHE-VERTRAG — résultat par partie (compte 3, 21.12.2026, ordre n°138)

Branche `c3/planspiel-fiche-vertrag-1221` (depuis la prod 173df27d63). Clé `planspiel:fiche_vertrag_1221`, livrée AUS. Fiche : `docs/schalter/planspiel-fiche-vertrag-1221.md`.
Chemin commun : **Planspiel › un élément de la ville › sa fiche › « Was ist das? » › juste sous « Stand »** (tous les profils du Planspiel ; chaque fiche).
Montage par l'hôte : `host/leser.js#ficheLeser` enveloppe le lecteur de fiches (adaptateur `host/ficheVertrag1221.js`, `ficheVertragSpaet`) ; aucun fichier épinglé touché ; la ville (planspiel.gen.js) n'est pas touchée.

| § | Partie | Résultat | Chemin dans le Planspiel / cause | Capture |
|---|---|---|---|---|
| 16.3 | Contrats de données | **FAISABLE** | Fiche › « Vertragsprüfung der Woche » : par ensemble (Einsätze, Quellen, Zuordnungen, Material-Slots, Szenarien, Entscheidungen, Messungen) « vollständig », « unvollständig (es fehlt: …) », « keine Einträge » ou « nicht gelesen » — moteur `vertragEcht.js#lageVertragAlle` (jusqu'ici sans appelant) sur le calcul réel de la semaine (`echt.js#lauf`, état du relais). Lecture : concept:v2_vertrag_alle_1220. | [apres-fiche-zeit](captures-planspiel-fiche-vertrag-1221/apres-fiche-zeit.jpg), [apres-fiche-g4](captures-planspiel-fiche-vertrag-1221/apres-fiche-g4.jpg) |
| 16.3 (priorité) | Priorité contractuelle | **BLOQUÉ (Projekte)** | Le contrat client (priorité, échéance) vit dans Projekte, refusé. La fiche le dit : « Vertragspriorität · steht im Kundenvertrag (Projekte): nicht gelesen ». | idem |
| 16.4 | Calcul et performance | **FAISABLE** | Fiche › « Rechenzeit der Woche » : temps du calcul de la semaine MESURÉ à la lecture de l'hôte (« unter einer Sekunde » / « einige Sekunden » / « länger als zehn Sekunden » ; « aus dem Zwischenspeicher » ; sinon « nicht gemessen ») ; « Neu gerechnet » : domaines refaits / repris (concept:v2_teil_neuberechnung_1220 ; AUS → « nicht gelesen · Lesung aus »). | [apres-fiche-teil](captures-planspiel-fiche-vertrag-1221/apres-fiche-teil.jpg) |

Avant : [avant-fiche-zeit](captures-planspiel-fiche-vertrag-1221/avant-fiche-zeit.jpg), [avant-fiche-g4](captures-planspiel-fiche-vertrag-1221/avant-fiche-g4.jpg). Texte visible : `captures-planspiel-fiche-vertrag-1221/texte.json`.
Refaire : `node scripts/planspiel-carte-1221/carte-390.mjs --vues=vues-fiche-vertrag-1221.mjs --sortie=docs/plan-1217/compte3/captures-planspiel-fiche-vertrag-1221`.

## Banc

- `src/modules/planspiel1215/host/__tests__/fiche-vertrag-1221.test.js` : 12/12 en UTC et en Europe/Berlin (données inventées : les mots de chaque ensemble, temps mesuré par horloge injectée, cache, Teil-Neuberechnung, aucun chiffre).
- AUS = octet : `ficheLeser` rend la même fonction, rien n'est chargé (banc ①) ; capture « avant » = texte de la fiche d'hier.
- Voisins (src/modules/planspiel1215, v2/anschluss, v2/pilot, src/__tests__/schalter), comparés à la prod 173df27d63 dans les mêmes conditions : UTC 23 contre 22 — le seul en plus, perf-lauf-worker-1218 « gross », passe seul 2 fois sur 2 (instable sous charge) ; Europe/Berlin 22 contre 23 (registre-1217 rouge sur la prod, vert ici). 0 nouveau rouge.
- Générés : fichenIndex.json et schalterManifest.json régénérés par leurs scripts ; `--pruefen` 0.

## Écarts déclarés

1. Dans la scène de capture, il n'y a pas d'état du relais du Wochenplan : les captures AN montrent la forme (« nicht gelesen », « nicht gemessen ») ; les mots avec données sont prouvés au banc. En production, les lignes sont lues si l'app a déjà déposé l'état du Wochenplan dans la session (même source que les Quartiere E5) ; sinon « nicht gelesen ».
2. Le résultat est celui de la SEMAINE (le contrôle porte sur la Lage entière), répété sous « Stand » de chaque fiche ; aucun contrôle par élément n'existe dans le moteur.
3. Pas de ligne dans `src/modules/v2/pilot/plan.js` (banc pilot-173-174 « liste exacte », règle repli), comme L3.
4. Branchement dans `host/leser.js` et non `host/appDaten.jsx` : deux bancs (einstellen-erhalten-1219-browser, einstellen-lesbar-1219) figent le nombre et le contenu des lignes d'appDaten.jsx ; règle repli.
5. Mots seulement : la ville remplace tout chiffre des « fakten » par « nicht gelesen » ; d'où des seuils en mots pour le temps de calcul.
