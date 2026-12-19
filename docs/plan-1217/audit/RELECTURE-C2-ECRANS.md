# RELECTURE-C2-ECRANS — relecture indépendante des écrans livrés ce soir par le compte 2

Fenêtre C2-RELECTURE-C2-ECRANS (lot interne I24, COORDINATION 2), 19.12.2026.
Branche `reprise/c2-relecture-c2-ecrans-1219`, créée depuis `origin/reprise/c2-integration-1219` @ 6f5dac7f27.
`c2-bestaetigung-verantwortlich-1219` @ ed3e45d052 (F37 PRÊT 2, pas encore dans l'intégration) y est fusionnée pour
sa relecture ; `fichenIndex.json` a été régénéré par `scripts/zwilling-fichen-index.mjs` (seul conflit).

Règle suivie : un bug est **confirmé** seulement si un banc le montre rouge pour la bonne raison avant la correction
(journal rouge gardé), puis vert après. Le reste est **écarté**. Chaque correction est dans le fichier c2 de l'écran,
sous la clé existante de l'écran ; clé AUS : rien ne change (bancs ① des écrans relancés, verts).
Aucune migration. Paie : aucun fichier ouvert. Aucune zone interdite modifiée, aucun fichier épinglé.

## Bugs confirmés et corrigés (7)

| N° | Écran · clé | Fichier:ligne | Le bug | Banc (rouge avant → vert) |
|---|---|---|---|---|
| B-G1 | Zwilling graphe · `concept:v2_zwilling_graphe_1219` | `ansicht/zwilling/graph.js:41-43` (avant) ; `reel.js:149` (champ ajouté) | Le filtre Tag / Dienst ne réduisait que les Schichten. Le nœud du lieu gardait l'état, la « Nächste Folge » et les personnes de TOUTE la semaine : « Di 15.12. » choisi → « Nächste Folge: Mo 14.12., 22–6 Uhr », et une personne qui ne travaille que le 14.12. montrée. Corrigé : `imFilter` recalcule état, Folge et personnes depuis les Schichten restantes (`personen` par Schicht ajouté à `karteEcht`, que la liste ne lit pas). | `ansicht/zwilling/__tests__/relecture-graphe-1219.test.jsx` (2/4 rouges → 4/4) |
| B-G2 | Zwilling graphe · même clé | `ansicht/zwilling/GraphKarte.jsx:234` (avant) | Accessibilité : Entrée sur un bouton « voisin » le rend central ; ce bouton disparaît de la liste des voisins → focus sur `<body>`. Corrigé : le focus passe au nœud choisi dans le SVG. | `ansicht/zwilling/__tests__/relecture-graphe-fokus-1219-chromium.test.js` (390 sombre + 1280 clair : BODY → nœud) |
| B-P1 | Carte Pilot · `concept:v2_pilot_1218` | `ansicht/pilotbranche/PilotBranche.jsx:91` | La comparaison V1/V2 prenait `heuteIso()` (l'horloge) alors que la population de la même carte prend le jour `heute` de l'écran Pilot ; et le `useMemo` ne dépendait pas du jour (passé minuit sans nouvel état : comparaison de la veille). Même famille que `maxAlterFuer` (QuellenBand). Corrigé : `tag = heute || heuteIso()` et `tag` dans les dépendances. | `ansicht/pilotbranche/__tests__/relecture-pilot-branche-1219.test.jsx` (1/2 rouge → 2/2) |
| B-I1 | Ziel suchen · echter Plan · `concept:v2_inverse_reel_1219` | `ansicht/inverse/reelWelt.js:39` (avant) | Le lundi d'une semaine chargée était lu par `slice(0, 10)` de sa date UTC. L'app range `monday` à minuit de Berlin (`2026-12-13T23:00:00.000Z` en hiver, `…T22:00Z` en été) ou en Date : la semaine du 14.12. était lue comme celle du 07.12. → « nicht gelesen: Wochen ab 14.12.2026 » alors qu'elle est chargée ; une Date donnait « NaN.undefined… ». Corrigé : `montagBerlin` (même lecture que `anschluss/echt.js montagVon`). | `ansicht/inverse/__tests__/relecture-inverse-1219.test.jsx` (5/6 rouges : hiver, été, passage à l'heure d'hiver 26.10., Date, TT.MM.JJJJ → 6/6) |
| B-A1 | Heute zuerst · `concept:v2_audit_10_4_1219` | `audit104/erster.js:55` (`ausV2`, lu ; **non modifié**) → corrigé dans `audit104/HeuteZuerst.jsx` (`mitFristTag`) | `ausV2` lit l'échéance d'une action V2 dans `a.datum`, champ que `mzModell` ne produit pas (l'échéance est `frist`, minute epoch) → toute action V2 non urgente triée « sans échéance », après n'importe quel Schritt/Auftrag daté : l'action la plus proche sortait des trois prioritaires. **Voie prise (consigne COORDINATION 2)** : erster.js, schalter.js et zielPur.js restent à l'octet de f66f78b5fa (banc V2-MZ mz-audit104-1218) ; le relais HeuteZuerst.jsx pose `datum` = jour de Berlin de `frist` avant `ersterSchirm`. Livré sur la branche à part **`reprise/c2-relecture-c2-ecrans-ba1-1219` @ 80dcd56a6f**, partie de `c2-audit-10-4-1219` @ 4ba33dd918 (la fusion de 4ba33dd918 dans cette branche-ci donnait 4 conflits hors de mon lot : fiche reformatée, NACH de vertretung-pglite, fichenIndex, schalterManifest — laissés à C2-INTEGRATION). Ici, erster.js est remis à l'octet de f66f78b5fa. | `audit104/__tests__/relecture-audit104-1219.test.jsx` sur la branche -ba1 (relais neutre : 2/4 rouges → 4/4) ; audit-10-4 25/25, keine-paie 225/225, UTC+Berlin |
| B-S1 | Vom Büro zu erfassen · `concept:v2_stammqualitaet_1219` | `stammqualitaet/stammQualitaet.js:110,115` (avant) | Rien de lu (état de l'app pas chargé) → « 0 Angaben vom Büro zu erfassen · nicht gelesen: … » et `offen = 0` : un zéro inventé (règle « nicht gemessen au lieu de 0 » ; l'en-tête du module dit lui-même « jamais 0 offen quand une famille n'est pas lue »). Corrigé : `offen = null`, phrase « Stammdaten: nicht gelesen (…) ». La lecture partielle garde son nombre. La ligne 82 du banc de l'auteur, qui attendait ce « 0 », est corrigée (cible modifiée). | `stammqualitaet/__tests__/relecture-stammqualitaet-1219.test.jsx` (3/4 rouges → 4/4) |
| B-V1 | Krise · Verantwortlich · `concept:v2_bestaetigung_verantwortlich_1219` | `ansicht/verantwortlich/KriseVerantwortlich.jsx:37` (avant) | Accessibilité : au clavier, choisir une stelle fermait le groupe et retirait du DOM le bouton qui avait le focus → focus sur `<body>`. Corrigé : le focus revient au bouton « Verantwortlich festlegen » de la même confirmation. | `ansicht/verantwortlich/__tests__/relecture-verantwortlich-fokus-1219-chromium.test.js` (390 + 1280 : BODY → bouton) |

Journaux rouges (avant correction) : gardés hors dépôt, cités dans le PRÊT. Les bancs sont écrits en `it` direct (la
version rouge a été lancée avant la correction, puis la même version passe au vert).

## Écartés (non prouvés ou sans effet réel)

- **fristen** (V2Fristen, fristenBild) : données fictives fixes du ch. 09, dates par `berlinMinuten`/`uhrText` (Berlin), marge
  négative dite « abgelaufen », null → « nicht gemessen ». Rien de prouvé.
- **karte** (ListeKarte, modell) : tri stable (rang, compteurs, nom), liste vide → aucune tuile, un Einsatz hors des trois
  états est déjà écarté par `einsatzListe` (même chose que la liste). Hook `useState` appelé avant le test de clé : ordre
  des hooks stable. Rien de prouvé.
- **graph.js barycentre** : `rang` est indexé par nom et `orte` par id — mais `karteEcht` pose `id = ort = name` : sans effet.
- **profilTor `v2SichtbarFuerIch`** : clé « an » → vrai pour tous (comme avant, voulu) ; maître AUS → `schalterAn` ;
  profils `droles`/`drole` lus. Aucun élargissement prouvé pour un compte Mitarbeiter.
- **pilot/branche.js** : dates TT.MM.JJJJ, « nicht gemessen » sans comparaison, comptes jamais nommés. Rien de prouvé.
- **InverseEcht** : `funktionen[0]` = le goulot (trié par spielraum dans `angespannt.js`) : cohérent.
- **audit104** : `tagesziel` (`an === "dispo"` = règle HOTFIX n°3 de koordination), nettoyage du `useEffect` correct
  (`lebt`), ISO-semaine de `zielPur` conforme.
- **stammHost `istBueroKonto`** : « mitarbeiter » seul → nombres sans noms ; pas d'autre rôle terrain trouvé.
- **Mitarbeiter qui voit les autres** : aucun des écrans relus n'est monté pour un compte Mitarbeiter seul ; Stammqualität
  ne montre alors que des nombres. Rien de prouvé.

## Rouges trouvés en route, hors de ces écrans (déjà présents sur l'intégration, non corrigés ici)

- `ansicht/inverse/__tests__/inverse-reel-1219.test.jsx` « hôtes : V2Vergleich.jsx inchangé » et
  `ansicht/__tests__/montages-c2-1219.test.jsx` « même nombre de lignes… V2Vergleich.jsx 5 > 4 » : ROUGES sur
  `c2-integration-1219` @ 6f5dac7f27, avant toute ligne de cette relecture. `V2Vergleich.jsx` y a reçu deux raccords
  (C2-MONTAGES-C2 F33 et C2-INVERSE-REEL) ; chaque banc compare à la base pose-l en supposant être seul. C'est un banc
  à mettre à jour par C2-INTEGRATION (le comportement n'est pas en cause).

## BESOIN COMPTE 1

- `src/modules/v2/ansicht/zwilling/echt.js:97` (`wochenAbdeckung`, fichier du compte 1, REPRISE P Büro/Strategie) : **même
  bug que B-I1** — `slice(0, 10)` du `monday` UTC ; en prod (`monday` = minuit de Berlin) la semaine courante est dite
  « nicht gelesen ». Remplacer par la lecture de `anschluss/echt.js montagVon` (le banc B-I1 donne les 5 cas).

- **V2-MZ (mz/**, compte 1)** : si `mz/audit104.js` appelle `ersterSchirm` avec la sortie brute de `mzModell`, il a le
  même défaut que B-A1 : appliquer la même pose de `datum` (ou importer `mitFristTag`, si la garde R4 l'admet).

## Contrôles

- Bancs : 20 fichiers, chacun seul, `--maxWorkers=1`, UTC puis Europe/Berlin (liste dans le PRÊT) ; `grep -E
  'failed|skipped|:: *$'` vide ; keine-paie et paie-garde-graphe verts.
- Build factice (`VITE_SUPABASE_*` = `https://faux.supabase.co`) : 179 fichiers, 0 hôte réel.
