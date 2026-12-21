# AUDIT-RESTE-C2 · les écarts restés ouverts dans les audits du compte 2

Fenêtre **C2-AUDIT-RESTE** (lot interne I8, COORDINATION 2), 19.12.2026. Branche `reprise/c2-audit-reste-1219`, créée depuis
`origin/reprise/c2-integration-1219` @ 9f927aafe1.
Rapports relus : `docs/plan-1217/audit/AUDIT-{00-01,02-03,04-05,06,07,11,13,14-15}.md` (dans c2-integration) et `AUDIT-08.md`
(branche `reprise/c2-audit-08-1219` @ 494af229ab, pas encore dans c2-integration ; lu seulement, non fusionné).
Méthode : chaque écart **non corrigé** d'un rapport est repris ; il est classé **compte 2** (fichier c2 ou fichier V2 nouveau hors
zone §3, ajout seulement sur un moteur aktiviert) ou **compte 1** (zone interdite §3, épingle, moteur aktiviert hors ajout, lot gardé,
paie, migration/porte de droits). Les lots en cours ne sont pas touchés : **I7** C2-FRISTEN-FRAGIL (8.3/8.4, banc croisé 8.1),
**I9** C2-INVERSE-REEL (8.1 nuit la plus tendue, 8.1/8.5 sur données réelles), **F33** MONTAGES-C2, **I2/I3** RELECTURE.
Aucune donnée inventée : une source absente est dite « nicht gelesen ». Aucun fichier de paie ouvert. Aucune migration.

## Bilan

| | relevés | compte 2 | dont corrigés ici | levé par lecture | lot en cours (I2/I7/I9) | compte 1 |
|---|---:|---:|---:|---:|---:|---:|
| OUBLI | 6 | 0 | 0 | 0 | 2 | 4 |
| ERREUR | 6 | 3 | 3 | 0 | 1 | 2 |
| MANQUE | 44 | 8 | 6 | 1 | 4 | 32 |
| LANGUE | 5 | 0 | 0 | 0 | 0 | 5 |
| **Total** | **61** | **11** | **9** | **1** | **7** | **43** |

Compte 2 non corrigé : 1 seul, B-2 (1.4a/b, aucune donnée au bon format sur le Vergleich) ; B-1 (4.2 T08) est levé : déjà prouvé.

Corrections (clé nouvelle **`concept:v2_audit_reste_1219`**, AUS, **Empfehlung: an**, fiche `docs/schalter/concept-v2-audit-reste-1219.md`) :
moteur pur `src/modules/v2/auditreste/reste.js`, porte `auditreste/schalter.js`, ligne « Neu berechnet » `ansicht/berichtZeile.jsx`
montée dans `ansicht/V2Vergleich.jsx` (2 appels complétés, 1 import ajouté sur une ligne existante). Sous la clé du chapitre
`concept:v2_audit_04_05_1219` : `ArbeitsstandMarke` posée sur `ansicht/terrain/V2TerrainLeitung.jsx:51` et `V2TerrainMa.jsx:61`.
Commentaire corrigé : `ressourcen/kalender.js:11`.
Banc : `src/modules/v2/auditreste/__tests__/audit-reste-1219.test.jsx` (21 tests ; écart montré sur le moteur existant puis corrigé ;
clé AUS = même sortie). `fichenIndex.json` régénéré par `scripts/zwilling-fichen-index.mjs` (seule la clé nouvelle ajoutée).

## A · Corrigés par le compte 2 (cette branche)

| # | Écart | Chapitre | Décision | Preuve fichier:ligne |
|---|---|---|---|---|
| R-1 | MANQUE A06-5 : rouge « avec une date et un responsable », la date n'est pas écrite | 6.5 (AUDIT-06) | **corrigé (ajout)** `fristStandDatiert` : « überfällig seit 14.12. 22:00 · zuständig: … » (Berlin) ; hors « überfällig » = `fristStand` ; `zeit/zahlen.js` (aktiviert) inchangé | `src/modules/v2/auditreste/reste.js:38` ; banc `audit-reste-1219.test.jsx:45` |
| R-2 | MANQUE A06-6 : « même périmètre » ne recoupe ni sites, ni annulations, ni version, ni dernier maillon | 6.6 (AUDIT-06) | **corrigé (ajout)** `umfangAbgleich` : différences dites, source absente « nicht gelesen » ; les trois gestes d'`angleichen` identiques | `reste.js:68` ; banc `:62` |
| R-3 | ERREUR latente 2.3b : « gemeinsame Besetzung noch offen » même si le contrôle commun a tourné | 2.3 (AUDIT-02-03) | **corrigé (ajout)** `machbarkeitMitPaar` (« Ergebnis der gemeinsamen Prüfung nicht gelesen ») ; `zeit/lage.js:72` (aktiviert) inchangé, `paar=false` = même sortie ; aligner le moteur lui-même = compte 1 avec banc « même sortie » | `reste.js:87` ; banc `:87` |
| R-4 | MANQUE 7.6 n° 2 : priorité contractuelle par poste | 7.6 (AUDIT-07) | **corrigé (voisin)** `nachPrioritaet` : `prioritaet` lu s'il existe, sinon « nicht gelesen » + ordre d'entrée, protégés d'abord ; `kern/vertrag.js` (contrat R-A) inchangé | `reste.js:102` ; banc `:100` |
| R-5 | MANQUE 7.3 n° 9 : préférences véhicule, matériel, projet, bureau | 7.3 (AUDIT-07) | **corrigé** `praeferenzenStand` : aucune source dans l'app → les sept « nicht gelesen », rangées en dernier, rien d'inventé | `reste.js:128` ; banc `:115` |
| R-6 | ERREUR 5.3 : deux vocabulaires de relation (`dossier/beziehung.js:17` ≠ `zeit/vertraege.js:19`) | 5.3 (AUDIT-04-05) | **corrigé (ajout)** `bindungEinheitlich` → pflicht · alternativ · fakultativ · provisorisch ; deux moteurs aktiviert inchangés | `reste.js:148` ; banc `:129` |
| R-7 | MANQUE 2.4c : `vergleichBericht` sans appelant ; le Vergleich ne dit pas ce qu'il a recalculé | 2.4 (AUDIT-02-03) | **corrigé** ligne « Neu berechnet » (« 2 neu berechnet · 1 unverändert · nicht gelesen: Material ») sur la copie ; clé AUS = mêmes lignes, même HTML | `reste.js:161`, `src/modules/v2/ansicht/berichtZeile.jsx:19`, `ansicht/V2Vergleich.jsx:49,56` ; banc `:139` |
| R-8 | MANQUE 5.5 : marque d'état de travail absente des écrans terrain | 5.5 (AUDIT-04-05) | **corrigé** sous `concept:v2_audit_04_05_1219` : copie → « kopie », réel → « real » ; clé AUS → rien | `ansicht/terrain/V2TerrainLeitung.jsx:51`, `V2TerrainMa.jsx:61` ; banc `:162` |
| R-9 | ERREUR 7.8 n° 6 (commentaire) : fiche citée inexistante | 7.8 (AUDIT-07) | **corrigé** → `concept-v2-ressourcen-1219.md` (commentaire, aucun effet) | `src/modules/v2/ressourcen/kalender.js:11` |

## B · Compte 2, non corrigés ici

| # | Écart | Chapitre | Décision | Preuve |
|---|---|---|---|---|
| B-1 | MANQUE 4.2 T08 : banc de largeur de la bande premium | 4.2 (AUDIT-04-05) | **levé par lecture** : déjà prouvé, non relancé (§0bis) | `src/modules/zwillingRegler/premium/__tests__/browser/band-premium-reste-1214-browser.test.js:55` (390 et 1440, clair et sombre, défilement latéral mesuré `:51`) |
| B-2 | MANQUE 1.4a/b : afficher `belegteEntlastung` à côté de chaque gain | 1.4 (AUDIT-00-01) | **reporté** : le Vergleich calcule au format `szenario` (`ansicht/kriseWelt.js`), `belegteEntlastung` demande `mandat/zustand` de `ziel` ; aucun gain ziel n'est affiché sur un écran c2 aujourd'hui. À brancher avec I9 C2-INVERSE-REEL (écrans ziel sur données réelles) | `src/modules/v2/versprechen/versprechen.js:105` ; `ansicht/vergleich.js:20` |

## C · Lots en cours (non touchés)

| Écart | Chapitre | Lot |
|---|---|---|
| MANQUE banc croisé direct ↔ inversé | 8.1 | I7 C2-FRISTEN-FRAGIL |
| OUBLI écran des mesures de fragilité (`einzelpunkte`, `reserve`) | 8.3 | I7 |
| OUBLI « Entscheidung bis » ≠ « Losgehen » à l'écran | 8.4 | I7 |
| MANQUE nuit la plus tendue trouvée automatiquement | 8.1 | I9 C2-INVERSE-REEL |
| MANQUE mandat saisi sur données réelles (`ziel/lesen/realZustand.js:86`) | 8.1 | I9 |
| MANQUE Strategie sur l'état réel | 8.5 | I9 |
| ERREUR `ziel/abwaegung.js:41-42` ordre ≠ `rang` | 8.2 | I2 (corrigé, `reprise/c2-relecture-1219` @ 59c59b496a) |

## D · Compte 1 (BESOIN COMPTE 1, consolidé)

| # | Écart | Chapitre | Raison | Fichier |
|---|---|---|---|---|
| 1 | OUBLI 1.1d : `fuenfFragen` au premier écran | 1.1 | lot gardé V2-TERRAIN (Lage) | `ansicht/lage/**`, `V2LageKopf` |
| 2 | ERREUR+MANQUE 1.2b : `zu_bestaetigen` rangé sous « fragil » → 4 groupes `dienstStand` | 1.2 | lot gardé V2-TERRAIN | `ansicht/lage/modell.js:22-25` |
| 3 | OUBLI 1.3e : `verbessertOderVerlagert` à l'écran | 1.3 | lot 9 compte 1 | `ansicht/ergebnis/**` |
| 4 | OUBLI 2.1c : `ablaeufeNachDossier` à l'écran Abläufe | 2.1 | lecture des étapes = zone B | `src/lib/vernetzung/**`, hôte Abläufe |
| 5 | MANQUE 2.1d : `dreiListen` dans Mein Zwilling | 2.1 | zone V2-MZ | `ansicht/mz/**` |
| 6 | MANQUE 2.2d/e/f : annulations, date d'effet, travaillé sans confirmation | 2.2 | lot gardé V2-TERRAIN | `ansicht/lage/modell.js:95-110`, `V2LageVoll.jsx` |
| 7 | LANGUE 2.2g : « … » français dans une phrase allemande | 2.2 | lot gardé V2-TERRAIN (texte affiché clé AUS) | `ansicht/lage/V2LageVoll.jsx:84` |
| 8 | MANQUE 2.4c sur données réelles : `vergleichBericht` dans `EchtVergleich` | 2.4 | zone V2-RACCORD | `anschluss/EchtAnsicht.jsx` (R-7 = la copie seulement) |
| 9 | MANQUE 2.4d : `prognoseGegenIst` à l'écran | 2.4 | exécution documentée non lue (lecture anschluss) | `zwillingRegler/q2rest/PrognoseIstKarte.jsx` |
| 10 | MANQUE 4.1 « Argent » : phrase des 72 h | 4.1 | module V1 figé par le banc d'un autre lot ; sortie change clé AUS | `src/modules/kraftstoff/geldAutopilot1214.js:50` |
| 11 | MANQUE 4.1 « LN » : échéance + retour attendu dans `fallLink` | 4.1 | zone `ansicht/warum` | `ansicht/warum/modell.js:91` |
| 12 | MANQUE 4.2 T12 : alertes LV d'une même cause → dossier d'incident | 4.2 | zone B, projets manuels | `projekte/components/LvWaechter.jsx` |
| 13 | MANQUE 4.4 : tuiles cockpit/réseau/vue perso (dossier + période + retour) | 4.4 | épinglés | NetzCockpit.jsx, MeinZwilling.jsx, LeitstandPremium.jsx |
| 14 | MANQUE 5.5 : `ArbeitsstandMarke` dans ergebnis et mz | 5.5 | lot 9 / V2-MZ | `ansicht/ergebnis/**`, `ansicht/mz/**` |
| 15 | MANQUE A06-8 : détail « au clic », mêmes identifiants pour deux services | 6.7 | zone `ansicht/warum` | `ansicht/warum/**` |
| 16 | MANQUE 7.3 n° 7 : `bueroPruefen` dans `gesamtPruefen` | 7.3 | Vertretungsplan = fichier de paie | `tagesbericht/vertretungQuelle.js` (jamais ouvert) |
| 17 | MANQUE 7.4 : texte « Bei Zusage / Bei Absage » dans la relance | 7.4 | zone V2-RACCORD | `signale1216/signalPlan.js` |
| 18 | MANQUE 11 #8/#10 : tableau des 15 profils et `pilotSicht` montés | 11 | hôte V2 bureau gardé | `v2/arbeit`, `szenario/arbeit11.js` |
| 19 | MANQUE 11 #22/#25 : quatre listes sur lecture réelle | 11.2 | zone V2-RACCORD | `anschluss/echt.js`, `gesamtEcht.js` |
| 20 | MANQUE 11 #28/#30 : protocole réel au retour, fin réelle de suppléance | 11.3 | zone V2-MZ | `ansicht/mz/modell.js:193-196` |
| 21 | MANQUE 11 #29 : lecture déléguée par `zugriff` (lien, assistant) | 11.3 | V2-RACCORD + épingle | `anschluss/sicht.js`, `src/lib/assistent/**` |
| 22 | MANQUE 13.1 : verdict global de fraîcheur | 13.1 | zone V2-RACCORD | `anschluss/QuellenBand.jsx` / `quellenZeit.js` |
| 23 | MANQUE 13.1 : états de plan (publié/projet) — source non lue | 13.1 | lecture anschluss ; « nicht gelesen » d'ici là | `ansicht/zeit/V2ZeitBand.jsx:62` |
| 24 | MANQUE 13.1 : fourchettes à 90 j | 13.1 | dépend §17/§8 compte 1 | `zeit/zeitachse.js:31` |
| 25 | MANQUE 13.1 : curseur sur la liste réelle (`zeitSchnitt`) | 13.1 | zone V2-RACCORD | `anschluss/EchtAnsicht.jsx` |
| 26 | MANQUE 13.1 : `ausfuehrungsBasis` sans appelant | 13.1 | moteur ausfuehrung aktiviert (appelants à changer) | `zeit/zeitachse.js:43-45` |
| 27 | MANQUE 13.2 : date d'effet et de déclaration non stockées | 13.2 | migration + porte de droits | `zwilling_fakten`, `zwilling_ereignis_melden` |
| 28 | MANQUE 13.3 : part couverte des autres sources | 13.3 | zone V2-RACCORD | `anschluss/quellenZeit.js:74` |
| 29 | MANQUE 13.3 : détecteur de contradiction + attribution | 13.3 | zone V2-RACCORD | `anschluss/quellenZeit.js:13` |
| 30 | MANQUE 13.4 : prévisions V2 enregistrées (version de règle, cible Ist) | 13.4 | migration + appelant | `20261213660000_n3_prognose_ist.sql:25` |
| 31 | MANQUE 13.4 : prévisions déterministes enregistrées/évaluées | 13.4 | même lot que 30 | `src/lib/vorschauAblauf.js:239` (zone V2-TERRAIN) |
| 32 | MANQUE 13.6 : `naechsteWoche` + `voreinstellung.js` montés | 13.6 | zone V2-RACCORD | `anschluss/EchtAnsicht.jsx` |
| 33 | ERREUR E-14.5 : Projekte déplacé par « für alle Bereiche » | 14.5 | porte serveur / autonomie, projets manuels | `autonomie/zulaessigkeit.js:38-40`, `zwilling_selbst_stufe_mit` |
| 34 | MANQUE E-14.7 : `ausfuehrung/nachweis.js` à l'écran | 14.7 | zone V2-SELBST | `ansicht/selbst/**`, `ansicht/ueberwachung/**` |
| 35 | MANQUE E-15.2 : `gedaechtnis/voreinstellung.js` branché | 15.2 | lot 9 compte 1 | `ansicht/ergebnis/**` |
| 36 | MANQUE E-15.3a : raccord `mitRahmen` | 15.3 | zone V2-RACCORD | `anschluss/assistent.js` |
| 37 | MANQUE E-15.3b : calcul propre pour 5 types de question | 15.3 | zone V2-RACCORD | `anschluss/assistent.js:61-80` |
| 38 | OUBLI E-15.3c : `kontextBehalten` appelé | 15.3 | épingle | `AssistentFrage.jsx` |
| 39 | MANQUE E-15.3d : `folgewochen` réel | 15.3 | zone V2-RACCORD | `anschluss/assistent.js:88` |
| 40 | LANGUE E-L1…E-L4 : « Tür », « Geste » (×3) | 14 | moteurs aktiviert, texte affiché clé AUS | `ausfuehrung/ausfuehren.js:72`, `tore.js:104,129`, `autonomie/zulaessigkeit.js:49` |

(Les LANGUE E-L1…E-L4 comptent pour 4 au bilan, la ligne 7 pour 1.)

## Constat en passant (hors périmètre, non corrigé)
`src/modules/v2/architektur/__tests__/architektur-16-1-2.test.js` : **2 rouges déjà sur la base c2-integration @ 9f927aafe1**
(vérifié dans un arbre propre à cette base) — arête `propagation/zyklus.js → ausfuehrung/wirkung.js` (règle 4 et règle 5 du §1b).
Fichier d'un autre lot (C2-EVENTS-FACTURES / zyklus) : à traiter par I2 RELECTURE ou par le lot propriétaire.

Lohn/Projekte : manuell, auf Wunsch des Chefs — aucun fichier de paie ouvert, aucun projet automatisé.
