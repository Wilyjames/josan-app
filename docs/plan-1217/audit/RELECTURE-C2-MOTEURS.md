# RELECTURE-C2-MOTEURS — relecture indépendante des moteurs purs livrés le 18.12 au soir par le compte 2

Fenêtre C2-RELECTURE-C2-MOTEURS (lot interne I25), 19.12.2026.
Branche `reprise/c2-relecture-c2-moteurs-1219`, créée depuis `origin/reprise/c2-integration-1219` @6f5dac7f27.
ziel-haus y était déjà. abwaegung-rang (77bbaba382) et audit-12 (2dec4196a6) y ont été fusionnées.
Aucune migration. Aucun fichier de paie ouvert. Aucune zone §3 modifiée. Aucun moteur aktiviert modifié.

## Fusion

- **abwaegung-rang** : 2 conflits de code. Dans `ansicht/choix/choixWelt.js` (`abwaegungTafel`) et `ansicht/inverse/reelWelt.js` (`zielEcht`), ziel-haus avait ajouté l'option `suche = sucheFuer()` et abwaegung-rang l'option `rang = false`. Les deux sont gardées :
  - la recherche reste `suche(...)` ;
  - la pesée devient `abwaegenMitSchalter(..., rang === true)`.
  Clés AUS : sortie identique à chacune des deux branches.
- **Fichiers générés** (`fichenIndex.json`, `schalterManifest.json`) : régénérés par leur script. `vertretung-pglite.test.js` : version de c2-integration gardée (abwaegung-rang n'ajoute aucune migration).
- Bancs relancés sur les cibles touchées par la fusion, en UTC et en Europe/Berlin :
  - verts : c2-maquette-choix 5, ecran-choix 14, ziel-haus 12, doublon-strategie 11, audit12 15, abwaegung-rang 15, kreuz-8-1 7 ;
  - inverse-reel : 19 verts sur 20. Le seul rouge est la garde d'hôte « StrategieGF.jsx garde son nombre de lignes ». Il est **déjà rouge sur c2-integration @6f5dac7f27** (vérifié), c'est le « inverse-reel ① » transmis à C2-ROUGES-BASE. Il ne vient pas de cette branche.

## Bugs CONFIRMÉS et corrigés (banc rouge `it.fails` lancé, puis correctif, puis `it`)

Banc : `src/modules/v2/audit1820/__tests__/relecture-moteurs-1219.test.js`.
- Commit rouge : ede8720085 (4 rouges pour la bonne raison).
- Commit du correctif : 3e122dca24.
- Clé inchangée : `concept:v2_audit_18_20_1219` (AUS). Aucun fichier hors de `audit1820/` n'importe ces calculs, donc clé AUS = app identique (banc audit-18-20 « aucun importeur »).

| # | Fichier:ligne | Bug | Preuve | Correctif |
|---|---|---|---|---|
| B1 | `v2/audit1820/naechtePreis.js:11-12` (avant), `:33-37` | Montants arrondis à l'euro entier. 3 nuits à 12,34 € s'affichaient « 3 Nächte × 12 € = 37 € » : le calcul affiché est faux. 84 nuits à 0,40 € s'affichaient « 84 Nächte × 0 € = 34 € ». 0,10 € donnait « Teilsumme 0 € ». `summe` valait 37.019999999999996 (reste flottant). | Cas du rapport, puis 600 tirages à graine fixe 1219 : prix au centime, 1 sur 7 sous 1 €, 1 à 120 nuits, 1 à 4 personnes, passage à l'heure d'été compris. Propriété : texte = prix × nuits, au centime. | Calcul en centimes entiers. Texte « 12,34 € », et « 50 € » pour un euro entier (même sortie qu'avant : 90 × 50 € = 4.500 €). |
| B2 | `v2/audit1820/bilanzKontext.js:56-57` (avant) | La variation était arrondie à part des valeurs affichées : « 13 % → 12 % (−0 Prozentpunkte) » ; égalité dite « +0 » ; baisse de 0,25 Std. dite « −0,2 » mais hausse de 0,25 dite « +0,3 » (Math.round asymétrique sur les négatifs), alors que l'affichage montrait « 10,3 → 10 ». | Cas du rapport, puis 900 tirages à graine fixe 618 : demi-unités, égalités forcées une fois sur 5, les 3 dimensions. Propriété : variation affichée = valeur affichée après − valeur affichée avant, signe « + », « − » ou « ±0 ». | Variation calculée sur les valeurs affichées (dixièmes, ou points entiers). Les variations nettes gardent le même texte (cas du banc audit-18-20 inchangés). |

## Pistes ÉCARTÉES (hypothèse non prouvée, ou cas que les données ne produisent pas)

- **ziel/hausregeln.js, ansicht/haus/hausSchalter.js** : `hausZustand` ne complète que `ruheMinuten`. zielSuche, pruefen.js et personal/motor.js ne lisent aucune autre règle (grep `regeln.`). Une valeur non numérique (« 660 ») donne 660 dans les deux sens. Pas d'écart.
- **ziel/angespannt.js** :
  - 2 mondes welt4Wochen, 5 permutations à graine fixe des engagements, des ressources et de `bestehend` : sortie identique, aucune mutation ;
  - nuits du changement d'heure (`kern.nacht` : 11 Std. et 13 Std.) correctes ;
  - `tage` NaN ou négatif donne « Keine Nachtschicht » : entrée que personne ne fournit (défaut 7). Écarté.
- **ziel/abwaegungRang.js** :
  - même départage par signature que `rang` (même `sort()` UTF-16) ;
  - ordre stable sous 5 permutations des variantes ;
  - dans reelWelt, `e[v.key]` existe toujours, car les clés de variantes sont seulement referenz, sparsam et robust (varianten.js:275-286).
- **propagation/audit12.js** :
  - `serverId` met en minuscules, comme le serveur (`lower(...)`, migration 20261213730700:44) ;
  - `was` ne laisse sortir aucun motif (« Schicht ohne Besetzung » pour un dossier de santé) ;
  - clé AUS = `signaleBilden` ;
  - aucune mutation (copies `{...d}`).
  - Remarque non bloquante : pour schicht_verschoben, le porteur tiré de signalPlan est « fahrgemeinschaft » (conforme à la table HANDELN_SIGNAL).
- **v2/kanal/einmal.js** (copie de ereignisEinmal et ereignisMelden) :
  - même clé de dédoublonnage, même oubli après refus, même appel RPC, même forme de refus ;
  - écarts voulus et documentés : sans porte réseau, rien ne part (null, rien de retenu), et la relecture d'état passe par `TOR.nachher`.
  - Les deux ensembles `gemeldet` sont séparés : un même fait signalé par les deux chemins partirait deux fois, mais le serveur est idempotent. Pas un bug.
- **audit104/zielPur.js** : même code que l'original pour `woche` (y compris la semaine ISO 53) et pour `zielStatusInfo`. Seul écart possible : `berlinTag` de lib/dates.js lit une date allemande « 19.12.2026 » quand `VITE_DATUM_STRENG=an`, la copie non. Or `ziele.datum` vient de la base au format ISO, et l'interrupteur est AUS par défaut : cas non atteint, écarté.
- **v2/pilot/population.js, populationTor.js** :
  - fenêtre [von, bis] inclusive ;
  - lundi suivant correct (y compris un dimanche, et le passage à 2027) ;
  - un Mitarbeiter n'entre jamais ;
  - date du jour prise en Europe/Berlin ;
  - remarque de forme : les clés d'un objet jsonb ne sont pas mises en minuscules (« Profile » donne une population vide, donc personne). Plus strict, jamais plus large : écarté.
- **auditreste/reste.js** :
  - `nachPrioritaet` : dans le cas « gemischt », le texte dit « geschützte Zusagen zuerst » alors que l'ordre met d'abord les priorités lues. Cet ordre est voulu et prouvé par le banc audit-reste (`["B","A","D","C"]`). Formulation à revoir par l'auteur, pas un bug de calcul ;
  - le reste sans écart (`fristStandDatiert` en Europe/Berlin, h23).
- **modell/ebenen.js** (liste blanche Personne) : un motif imbriqué dans un champ permis (`verfuegbar: { grund }`) passerait. Mais dans V2, `verfuegbar` est une liste de segments (personenLesen.js:99, realZustand.js:66, l0/regeln.js:28) et aucun lecteur ne produit cette forme. Écarté. À noter pour le jour où un lecteur la remplirait.

## Contrôles

- Bancs créés ou dont la cible a été modifiée, chaque fichier lancé seul, `--maxWorkers=1`, en UTC et en Europe/Berlin :
  - relecture-moteurs-1219 : 6/6 ;
  - audit-18-20 : 7/7 ;
  - keine-paie : 307/307.
  - `grep -E 'failed|skipped|:: *$'` vide sur ces trois fichiers.
- Bancs de la fusion : voir ci-dessus. Le seul rouge (inverse-reel ①) était déjà là avant.
- Build factice (`VITE_SUPABASE_*` = https://faux.supabase.co) : 148 assets, 0 hôte réel.

## BESOIN COMPTE 1

Aucun.
