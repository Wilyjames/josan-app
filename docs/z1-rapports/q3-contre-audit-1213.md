# Q3 — contre-audit du concept, chapitres 7 et 8 (organes, raccordements, Josan) — 13.12.2026

Base : `z1/rouge-t3-1213`, après merge de `z1/zwilling-fusion-1213` (baad2c3900). Le concept lu est `docs/ZWILLING-1213/KONZEPT-ZWILLING-1213.md` (branche `m3/zwilling-konzept-1213`) ; l'AUFTRAG fait foi.

**Méthode.** Chaque ligne a une preuve **exécutée** : un banc lancé ici en UTC puis en Europe/Berlin, ou une capture relue. Le statut se lit dans ce que les bancs prouvent, pas dans le code seul.

- **OK** : la ligne est tenue.
- **PARTIEL** : une partie est tenue, le reste est nommé.
- **MANQUE** : la ligne n'est pas construite.
- **CORRIGÉ Q3** : comblé ici, sous la clé du lot, avec son banc.
- **SIGNALÉ** : la ligne ne peut pas être faite sans enfreindre une règle (paie), ou elle est en cours chez J3.

**Bancs exécutés** (35 fichiers de preuve, plus les 13 qui citent le Planungs-Assistent et 10 sur la protection des Schichten confirmées) : tous verts en UTC et en Berlin. Compteurs en bas.

Abréviations : ZR = `src/modules/zwillingRegler`, ZZ = `src/modules/zwillingZustand`, LA = `src/lib/assistent`.

## Chapitre 7 — les organes

| # | Ligne du concept | Preuve exécutée | Statut |
|---|---|---|---|
| O1 | Les sens mesurent l'Ist et écrivent dans la file | `ZZ/__tests__/alle-sinne-1213.test.jsx`, `alle-sinne-1213-pglite.test.js`, `ein-zustand-1213(.test.jsx, -pglite)` | **PARTIEL**. Kompass, LN-Prüfscore, Postfach-Radar, Plausibilität, Fahrgemeinschaft, Unterkunft, Material, Statistik, Notation et Projektierung publient. Manquent le Lohn-Prüfassistent (voir A3) et des émetteurs propres au LV-Wächter et à la Pflichten-Deckung. |
| O2 | La prévision donne l'Ist des semaines à venir | `ZR/etape6/__tests__/vorausblick-karte-1213.test.jsx`, `etape6-1213.test.jsx`, `alle-sinne-1213.test.jsx` ⑤ | **PARTIEL**. Bedarfsprognose, Vorschau et LV sont dans le Vorausblick. La Wochenprognose Kraftstoff et la Machbarkeit n'y sont pas. |
| O3 | Les propositions calculent les options du régulateur | `ZR/__tests__/raccord-36-1213.test.jsx` ③④, `impakt-1213.test.jsx` | **PARTIEL**. Les candidats du Planungsassistent sont classés par effet (logement, trajet, matériel, LV) et les postes vides sont comptés en heures. Les propositions de Fahrgemeinschaft, Material, Netz et Notation ne sont pas dans ce classement. |
| O4 | La simulation teste une option avant de l'exécuter | `ZR/__tests__/q2-konzept-1213.test.jsx`, `etape7/__tests__/regler-1213-pglite.test.js` ⑥, `leitstand/__tests__/leitstand-voll-1213-schirm.test.jsx` | **PARTIEL**. Un seul simulateur (frist, vertretung, ausfall, plan_baustelle, ablauf, fahrgemeinschaft). « Einstellung testen », la Machbarkeit et l'Übungswelt restent à part. |
| O5 | Les mains exécutent, avec trace et retour possible | `alle-sinne-1213.test.jsx` ④, `alle-sinne-1213-pglite.test.js`, `LA/wissen/__tests__/voll-handeln-1213.test.js` | **OK** pour l'échelle commune : les quatre exécutants lisent le niveau du catalogue. Le retour est prouvé pour Josan. Pour les Ketten et le Netz, il n'est pas prouvé par un banc ici, donc à suivre. |
| O6 | La mémoire ressort au bon moment | `raccord-36-1213.test.jsx` ⑤⑥⑦, `concept-reste-1213-pglite.test.js` ④, `concept-reste-1213-rest.test.jsx` | **PARTIEL → CORRIGÉ Q3** pour le Planungsassistent (voir R6). Reste : la Bilanz ne compte pas encore d'heures sauvées mesurées (cas comptés, et dits comme tels). |
| O7 | La voix et le visage | `ZR/__tests__/raccord7-1213.test.jsx`, `modul-band-1213.test.jsx`, `LA/wissen/__tests__/gruppe-zwilling-1213.test.js` | **OK** |

## Chapitre 7 — ce qui n'était pas relié

| # | Constat du concept | Preuve exécutée | Statut |
|---|---|---|---|
| N1 | Deux mondes : file du navigateur et Netz du serveur | `ein-zustand-1213.test.jsx`, `ein-zustand-1213-pglite.test.js`, `ein-zustand-1213-2b.test.jsx` | **PARTIEL**. La file `zwilling_fakten` est sur le serveur et le Netz y est recopié, mais le navigateur calcule encore sa file locale et la fusionne avec celle du serveur. |
| N2 | Assistants isolés | `alle-sinne-1213.test.jsx` ②③ | **PARTIEL**. 6 des 7 assistants cités sont reliés. Le 7ᵉ, le Lohn-Prüfassistent, est SIGNALÉ (paie). |
| N3 | Mémoires non lues | `raccord-36-1213.test.jsx` ⑤⑦ | **OK** (CORRIGÉ Q3 pour le Planungsassistent). Machbarkeit, Ketten et Planungsassistent lisent les leçons ; le Radar est dans la Lage. |
| N4 | Plusieurs simulateurs et plusieurs échelles | `leitstand-voll-1213.test.js`, `leitstand-voll-1213-schirm.test.jsx`, `alle-sinne-1213.test.jsx` | **PARTIEL**. Il n'y a plus qu'une échelle d'autonomie. Les simulateurs ne sont unis qu'en partie (voir O4). |

## Chapitre 7 — les sept raccordements

| # | Raccordement | Preuve exécutée | Statut |
|---|---|---|---|
| R1 | Un seul état, tous les écrans lisent la même file | `ein-zustand-1213-pglite.test.js`, `ein-zustand-1213.test.jsx`, `katalog-ueberall-1213(.test.js, -pglite)` | **PARTIEL**. Mein Zwilling et le Netz-Cockpit lisent encore aussi leurs propres sources. |
| R2 | Tous les sens écrivent, avec titulaire, Frist et heures | `alle-sinne-1213(.test.jsx, -pglite)`, `concept-reste-1213.test.js` ② | **PARTIEL**. Titulaire et Frist sont toujours là. Les heures viennent des Schichten touchées ; pour Material, Statistik et Notation elles ne sont pas comptées (dites « nicht gemessen », jamais 0 inventé). Le Prüfassistent est absent (A3). |
| R3 | Un seul classement, Unterkunft et Fahrgemeinschaft connaissent le plan proposé | `raccord-36-1213.test.jsx` ③④⑦ | **PARTIEL**. Le côté Planungsassistent est fait. Unterkunft et Fahrgemeinschaft ne voient pas encore le plan proposé avant qu'il soit écrit (voir G5). |
| R4 | Un seul simulateur ; un scénario mêle plan, logement, trajets et Fristen | `q2-konzept-1213.test.jsx`, `regler-1213-pglite.test.js` ⑥, `voll-handeln-1213.test.js` | **PARTIEL**. Un scénario porte une seule sorte ; pas encore de scénario mixte. |
| R5 | Une seule main, une seule échelle, le 0–3 du Netz repris | `alle-sinne-1213.test.jsx` ④, `alle-sinne-1213-pglite.test.js`, `voll-handeln-1213.test.js` ①② | **OK** |
| R6 | Une seule mémoire : leçons lues par Machbarkeit, Ketten **et Planungsassistent** ; Bilanz en heures ; Radar dans la Lage | `raccord-36-1213.test.jsx` ①⑤⑥⑦ (dont le cas Q3 neuf) ; captures `captures-q3-1213/assistent-*` | **CORRIGÉ Q3** pour le Planungsassistent : « Aus der Erfahrung » sous le rang de l'onglet « Wirkung ». Reste : la Bilanz compte des cas et non des heures mesurées, et le dit. |
| R7 | Une seule voix : Josan avec la chaîne, les prévisions et les scénarios ; un seul accueil ; le Josan-Knopf porte la bande | `raccord7-1213.test.jsx`, `gruppe-zwilling-1213.test.js`, `voll-handeln-1213.test.js` | **OK**. Mein Zwilling est intégré dans la Lage. Josan : travail de J3, non recodé ici. |

## Chapitre 7 — chaque assistant

| # | Assistant | Preuve exécutée | Statut |
|---|---|---|---|
| A1 | Planungsassistent : Soll de couverture, classe par effet, postes vides en heures | `raccord-36-1213.test.jsx` ③④⑦, `leitstand-voll-1213.test.js` | **PARTIEL → en partie CORRIGÉ Q3** (il lit les leçons). Reste : il ne reçoit pas le Soll de couverture de la boucle en entrée. |
| A2 | Josan-Assistent : toute la boucle, lance un scénario, Aufträge = actions du catalogue | `voll-handeln-1213.test.js`, `gruppe-zwilling-1213.test.js`, `wissen-alle-1213.test.js` | **OK** (J3) |
| A3 | Lohn-Prüfassistent : seuls le type d'anomalie et le rôle entrent dans la file, jamais un montant | `alle-sinne-1213.test.jsx` ③ (la forme `{code, rôle}` est prouvée), `gruppe-kaufmaennisch-1213.test.js` | **SIGNALÉ**. `lohnPruefKonstate` (`ZZ/assistenten.js:306`) est prêt et sans montant, mais il n'est appelé nulle part. Le brancher exige de toucher `src/modules/lohn/**`, ce qui est interdit. La prévision du blocage du Monatsabschluss manque donc aussi. |
| A4 | Smart : Lage avec poids du profil, Verbunden comme fil de l'objet, Dossier des décisions | `raccord7-1213.test.jsx`, `concept-reste-1213.test.js` ④, `concept-reste-1213-pglite.test.js` ④, `concept-reste-1213-rest.test.jsx` | **OK**. Le Dossier garde les décisions du Regler et du Soll. |
| A5 | Ketten : lancées par les événements, simulées sur la copie commune, comparées à leur modèle | `etape6/__tests__/ablauf-kontrolle-1213-pglite.test.js`, `alle-sinne-1213-pglite.test.js` | **PARTIEL**. La comparaison au modèle est faite. Le lancement par événement et la simulation sur la copie commune manquent. |
| A6 | Netz : moteur du régulateur, distribution par le catalogue, réglages par le Regler | `katalog-verteilung-1213-pglite.test.js`, `katalog-ueberall-1213-pglite.test.js`, `alle-sinne-1213-pglite.test.js` | **PARTIEL**. L'escalade du Netz et le Relais restent hors du catalogue. |
| A7 | LN-Prüfscore et Postfach-Radar alimentent le maillon « Prouvée » en heures | `ein-zustand-1213.test.jsx`, `stundenkette-1213.test.js`, `concept-reste-1213.test.js` | **PARTIEL**. Les deux publient dans la file, mais le maillon 5 se calcule depuis le plan et l'état LN, pas depuis leurs faits. |
| A8 | Fahrgemeinschaft, Unterkunft, Material, Kraftstoff : constats = conditions, propositions qui suivent le plan | `alle-sinne-1213.test.jsx`, `ausfall-1213.test.js`, `ausfall-1213-pglite.test.js` | **PARTIEL**. Les constats deviennent des conditions. Un changement de plan prévient les profils mais ne recalcule rien. |
| A9 | Erfahrung, Statistik, Notation : mémoire commune, bilan du maillon 7, faits pour classer les candidats | `leitstand-voll-1213.test.js` ①, `raccord-36-1213.test.jsx`, `alle-sinne-1213.test.jsx` | **PARTIEL**. Les faits de la Notation ne nourrissent pas le classement des candidats. |
| IA | L'IA reformule seulement une question pseudonymisée ; elle ne répond pas, n'écrit rien | `src/modules/assistent/__tests__/ki-umschreiben.test.js`, `j2-kette-formulierung.test.js`, `voll-handeln-1213.test.js` ⑥ | **OK** : la réponse vient de l'espace de faits local. |

## Chapitre 8 — ce que Josan reprend des grands groupes

| # | Principe repris | Preuve exécutée | Statut |
|---|---|---|---|
| G1 | Gartner : bâti sur le catalogue des décisions réelles | `katalog-verteilung-1213.test.js`, `katalog-verteilung-1213-pglite.test.js` | **OK** |
| G2 | Palantir : simuler et exécuter par le même mécanisme | `regler-1213-pglite.test.js` ⑥, `voll-handeln-1213.test.js` | **PARTIEL**. `zwilling_szenario_annehmen` applique exactement le simulé, pour trois sortes seulement : frist, vertretung, et baustelle_stopp (ajoutée par J3, migration 153000). Les autres sortes se simulent en lecture seule. |
| G3 | Celonis : une Schicht relie personne, chantier, position LV, LN, heures | `concept-reste-1213.test.js` ④, `concept-reste-1213-pglite.test.js` ⑥ | **PARTIEL**. La position LV n'est reliée que par les alarmes LV (décision notée dans `c-reste-1213.md`, R7). |
| G4 | Siemens : l'observateur (estimer ce qu'on ne mesure pas encore) | `concept-reste-1213.test.js` ⑤, `etape6-1213.test.jsx` | **PARTIEL**. Le temps mort est marqué et une prévision est dite « geschätzt ». Il n'y a pas de vrai estimateur de l'Ist non mesuré. |
| G5 | Kinaxis : un changement de planning met à jour Unterkunft, Material, Fahrgemeinschaft, Fuhrpark, projets | `ausfall-1213.test.js`, `ausfall-1213-pglite.test.js` | **MANQUE (recalcul)**. L'événement « Planänderung » prévient les profils, mais il n'y a pas de recalcul conjoint. Le recalcul de la Fahrgemeinschaft est noté EN COURS ailleurs (Q2, 6.R2). |
| G6 | Centres de contrôle : 2–3 options par incident ; les Schichten confirmées ne bougent pas | `leitstand-voll-1213.test.js` ④, `-schirm.test.jsx` ; 10 bancs `planung:bestaetigte_schicht_schutz_1119` (par exemple `hf-r9-reserven-1119/r9-reserven.test.jsx`, `hf-entzogen-karte-*`) | **OK sous condition**. Deux ou trois options sont prouvées. Les options mènent au plan, où la garde demande confirmation avant de retirer une personne qui a confirmé. Cette garde dépend de la clé `planung:bestaetigte_schicht_schutz_1119`, qui doit être AN. |
| G7 | o9 : « Frage an Josan » répond avec les données de l'app | `wissen-alle-1213.test.js`, `wissen-kern-1213.test.js`, `gruppe-zwilling-1213.test.js`, `gruppe-kaufmaennisch-1213.test.js` | **OK** (J3) |
| G8 | Autonomie par type d'action, cinq niveaux réglés par la propriétaire | `regler-1213-pglite.test.js` ⑤, `regler-1213-schirm.test.jsx`, `leitstand-voll-1213-pglite.test.js` | **PARTIEL, voulu**. Les cinq niveaux existent par ligne du catalogue, Geschäftsführung seule. Le niveau 5 est refusé par sécurité (`docs/schalter/zwilling-regler-1213.md`), et aucun exécuteur ne monte seul au-dessus de 2 sans historique mesuré. Je n'y ai pas touché. |

## Correction faite ici

- **R6 / A1 / N3 — le Planungsassistent lit les leçons d'Erfahrung** (commit f49eb6ea06, fiche mise à jour).
  - Changement : `src/modules/einsatzsteuerung/components/AssistentPanel.jsx:45,524`. La carte « Aus der Erfahrung » (`r36/LehrenNebenan.jsx`, même lecture et même juge que Machbarkeit et Ketten) s'affiche sous le rang de l'onglet « Wirkung », pour le chantier, le client et la fonction du Kasten.
  - Clé : celle du lot, `zwilling:raccord_36_1213`. AUS : ni onglet, ni carte, ni lecture.
  - Lignes : aucune ligne ajoutée dans l'hôte (ajouts sur des lignes existantes).
  - Banc : `raccord-36-1213.test.jsx` ⑦, cas neuf. Il prouve : leçon du même client montrée, autre client non, magasin muet dit « nicht gelesen », AUS vide. Le contrôle ① de la forme des hôtes est étendu.
  - Scène : `ZR/__tests__/browser/raccord36.jsx`, désormais sous un QueryClient.
  - **16 captures relues** (`docs/z1-rapports/captures-q3-1213/`) : 2560×1080, 1920×1080, 1440×900, 390×844, clair et sombre, écran d'hier et premium. Débordement horizontal 0 partout, aucune erreur de console. Texte allemand, pas de `<select>`, pas de champ date.
  - Remarque sur une capture : en non-premium sombre à 390 px, le libellé de l'onglet actif « Wirkung (4) » est peu lisible. Ce style d'onglet existait avant ce lot ; je n'y ai pas touché et je le signale.

## Ce qui n'est pas corrigé ici, et pourquoi

- **A3 Lohn-Prüfassistent** : le brancher demande de toucher `src/modules/lohn/**`, interdit. La forme sans montant est déjà prête et prouvée.
- **J3** : Josan, l'autonomie et les scénarios Josan (A2, R7, G2 baustelle_stopp, G7) ne sont pas recodés ici.
- **Gros manques de construction**, chacun un lot à part et pas un trou de quelques lignes :
  - G5 et R3 : recalcul conjoint au changement de plan ;
  - R4 : scénario mixte ;
  - G4 : estimateur de l'Ist non mesuré ;
  - A5 : Ketten lancées par événement ;
  - O4 et N4 : « Einstellung testen », Machbarkeit et Übungswelt sur la copie commune ;
  - A6 : escalade du Netz dans le catalogue ;
  - A7 : maillon 5 depuis les faits LN ;
  - R1 et N1 : une file uniquement serveur.
- **G8 niveau 5** : refus voulu (sécurité) ; c'est à la propriétaire de décider.

## Compteurs des preuves (code final, après f49eb6ea06)

57 fichiers de bancs (les 35 de preuve, les 13 qui citent AssistentPanel / LehrenNebenan / la scène r36, et les 10 de la protection des Schichten confirmées ; un fichier figure dans deux listes) :

| Fuseau | Fichiers | Tests | Réussis | Échoués | Sautés |
|---|---|---|---|---|---|
| UTC | 57 | 776 | 776 | 0 | 0 |
| Europe/Berlin | 57 | 776 | 776 | 0 | 0 |
