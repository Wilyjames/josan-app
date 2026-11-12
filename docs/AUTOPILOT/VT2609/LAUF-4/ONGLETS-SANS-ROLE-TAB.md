# Trois ancres nommées « onglet », sans le rôle ARIA d'un onglet

12.10.2026. Relevé pour la décision groupée « écrans et portes à construire » (demande d'Adjointe 2), vérifié à la main, source ouverte, sur la tête `cb9901ea5` de `origin/v2-socle`.

## Le constat

Trois ancres portent un nom d'onglet (« reiter »/« seg » = onglet/segment) sans porter `role="tab"`, alors que deux familles comparables du même dépôt le portent.

| Ancre | Élément réel | Rôle ARIA | Preuve (fichier:ligne) |
|---|---|---|---|
| `assistent.reiter-heute` (et ses 4 voisins : `gespraech`, `auftraege`, `favoriten`, `verlauf`) | `<button aria-pressed>`, dans un `<nav>` | Aucun (`aria-pressed`, pas `aria-selected`) ; le `<nav>` ne porte pas `role="tablist"` | `src/modules/assistent/components/AssistentFrage.jsx:600-603` |
| `unterkunft.seg-uebersicht` | `<button>` | Aucun | `src/modules/unterkunft/components/UnterkunftBereich.jsx:298` |
| `unterkunft.seg-haeuser` | `<button>` | Aucun | `src/modules/unterkunft/components/UnterkunftBereich.jsx:299` |

## La comparaison (ce qui fait un constat, pas une opinion)

Deux familles d'onglets du même dépôt portent le rôle complet (`role="tablist"` sur le conteneur, `role="tab"` + `aria-selected` sur chaque bouton) :

| Famille | Preuve (fichier:ligne) |
|---|---|
| `BlickTab`, Datencenter | `src/modules/datencenter/components/DatencenterView.jsx:66` et `:400` (`role="tablist"` sur `data-anker="datencenter.blicke"`) |
| `kraftstoff.reiter-*`, réglet carburant | `src/modules/kraftstoff/components/KraftstoffLeitstand.jsx:94-106` (`role="tablist"` sur le conteneur, `role="tab"` sur chaque bouton) |

D'autres familles du dépôt suivent la même forme correcte (relevé en passant, pas exhaustif) : `df-volet`/`abw-volet` (`src/legacy/App.jsx:5724-5817`), `buero-erfassungsart` (`BueroTab.jsx:533-540`), `ln-postfach.sichten` (`LnPostfach.jsx:787-794`), `lage.horizonte` (`Lage.jsx:94-96`), `dossiers.reiter` (`DossierListe.jsx:77-79`), `w4-assistent-sektionen` (`AssistentPanel.jsx:290-299`).

## Ce que ça veut dire

Pas une ancre manquante (le data-anker existe, le clic fonctionne) : une inégalité de forme — un onglet qui ne se dit pas onglet au lecteur d'écran, dans deux écrans sur un total où la forme correcte est la norme majoritaire mesurée. Décision de correction (ajouter `role="tablist"`/`role="tab"`/`aria-selected`) hors du périmètre de ce relevé — elle revient, comme les 33 « sans ancre », à la décision groupée de le propriétaire.

## Ce qui n'a pas été vérifié

Ce relevé n'est pas un balayage exhaustif de tous les onglets du dépôt — seules les trois ancres nommées par la mesure d'écran ont été vérifiées à la main, contre les deux familles nommées en comparaison. D'autres écarts du même genre peuvent exister ailleurs.
