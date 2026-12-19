# VSK-RESTE (I163g, compte 2) — les lignes VERT-SUR-KOPIE qui restent

Base : tête `reprise/pose-1218-n-essai` @ 345b7076f0 (contient ed033a29a9).
Branche : `reprise/c2-seul-vsk-reste-1219`. 0 ligne d'app, 0 CSS, 0 clé nouvelle, 0 fichier épinglé, 0 zone interdite touchée.

## 1. Le tri des 22 lignes VERT-SUR-KOPIE du BILAN-2

| Lignes | Qui | Ici |
|---|---|---|
| §1.1 §1.2 §1.4 §2.3 §4.2 §6.2 §6.3 §6.4 §6.6 §6.7 §7.1 §9.1 (12) | I150k, vsk-a 9c786ef9f6 | retirées |
| §12.2 §14.1 §14.2 §14.4 §14.6 R05 R34 (7) | I167b, vsk-b 6250b803a7 | retirées |
| R45, R58 (2) | fenêtre I167c | non touchées |
| **R59** (1) | vsk-b : moitié seulement (Assistent réel, Lexoffice > 72 Std., geste de paie) | **moitié restante : niveaux 1–5** |

Contrôle `PRETS.md` (origin/reprise/plan-1217) : aucune autre fenêtre n'a pris la moitié « niveaux 1–5 » de R59.
BILAN-3 (c2-bilan-3-1219 @ 9dce49aadc) la classe BESOIN C1 : « brancher `gesteZulaessig` ou le déclarer sans objet ».

## 2. R59, moitié restante — niveaux 1–5 sur le chemin réel

**Verdict : GETESTET-PRÊT.** Aucun défaut c2, donc aucune clé ni correctif.

**Le constat.** `autonomie/zulaessigkeit.js gesteZulaessig` n'a pas de lecteur dans l'app. Mais le niveau d'un geste est bien lu et appliqué ailleurs, par la Vernetzung :
- le lecteur unique : `lib/vernetzung/leser.js` (`ablaufStufenLaden`, puis `vernetzungQuellen`) ;
- l'exécuteur : `stufeHandeln` ;
- l'écran qui l'appelle : « Entscheidung anlegen », par `speicher.entscheiden`.

C'est ce chemin qu'on a prouvé.

**Le banc.** `src/__tests__/c2-vsk-reste-1219/r59-stufen-echt-1219.test.jsx`, 10 tests. Ce qui est réel :
- l'état de l'app arrive par le vrai relais `appStandMelden(echtStand())` et est lu par le vrai lecteur `ECHTE_DIENSTE.lesung` (`echtLesen`) ;
- les clés `concept:v2_echte_daten_1217` et `fix:v2_sans_kopie_1219` sont « an » ;
- les droits passent par `setRechteZeilen` ;
- le niveau est lu par le **vrai** lecteur (`ablaufStufenLaden`). Le banc ne passe aucun niveau à la main ; il vérifie `vernetzungQuellen().ablauf`.

Seul le serveur est simulé.

| Niveau lu | L'écran réel fait | Ordre | Texte affiché |
|---|---|---|---|
| 1 | signal | aucun | « Entschieden. Als Signal gemeldet. » |
| 2 | Vorschlag | 1, Stufe 2 | « … Als Vorschlag angelegt. » |
| 3 | attend un Ja | 1, Stufe 3 | « … Der Auftrag wartet auf Ja. » |
| 4 | allein, Einspruchsfrist | 1, Stufe 4 | « … Die Einspruchsfrist läuft. » |
| 5 | plafonné à 4, jamais forcé | 1, Stufe 4 | « … Die Einspruchsfrist läuft. » |
| 4, geste sans Rückweg | plafonné à 3 | 1, Stufe 3 | « … wartet auf Ja. » |

À chaque niveau, le dossier porte la version réelle du Wochenplan (`fp-…`). L'écran montre 0 `[data-v2-kopie]` et 0 « € / Lohn / Abwesenheitsgrund ».

**Concordance.** `gesteZulaessig.vertragsModus(n)` donne le même contrat que l'app pour chaque niveau : 1–2 Vorschlag, 3 nach Ja, 4–5 allein.

**Contre-épreuves.**
- Les niveaux ne sont pas lus : jamais « allein », aucun ordre au niveau 4.
- La lecture est forcée sur une copie : le dossier n'a plus la version réelle, le juge rougit.
- Un geste de paie enregistré n'est jamais proposé par l'écran.

**Paie.** Elle n'est ni lue ni chargée. Le fichier `_ohnePaie.js` est une copie de vsk-a avec un seul écart, marqué I163g : `lohnarten` rend une liste `ABZUG_LOHNARTEN` vide, parce que `sentinelle.js` fait un `new Set` au chargement. Toute fonction de paie appelée lève toujours.

**Résultats.** Sous surveillant, `--maxWorkers=1` :

| Fuseau | Tests | Surveillant |
|---|---|---|
| UTC | 10/10 | `[wache] 1126 lectures, 0 paie` |
| Europe/Berlin | 10/10 | `[wache] 1126 lectures, 0 paie` |

## 3. BESOIN C1

1. **R59 / §14.6, `gesteZulaessig`.** Recommandation : le **déclarer « sans objet » comme garde d'exécution**. La garde réelle des niveaux est la Vernetzung, prouvée ici, et elle dit la même chose (banc de concordance). L'autre voie serait de brancher `anwendungPruefen` dans l'Assistent réel (`v2/anschluss/assistent.js`). C'est une zone interdite à c2, donc un patch à commander, et cela ferait un doublon de garde. Aucun patch n'est livré tant que C1 n'a pas choisi.
2. Le volet « geste de paie » de R59 reste **manuel**, sur demande du chef. Il n'a pas été touché.
3. R59 passe en entier à GETESTET-PRÊT après la pose de cette branche et de vsk-b 6250b803a7. Ensuite : allumage C1 (`concept:vernetzung_1217`, `vernetzung:ausfuehrer_1217`, `vernetzung:kette_1217`, `concept:v2_entscheidung_anlegen_1219`, `concept:v2_dossier_1218`).
