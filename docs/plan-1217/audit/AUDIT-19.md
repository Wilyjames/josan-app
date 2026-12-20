# AUDIT PROFOND — concept V2 §19 (arbitrages, glossaire, décision de lancement) · fenêtre DOSSIER · 18.12.2026

Concept : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` de `origin/reprise/pose-1217-l` (lignes citées : l. NNN, §19 = l. 1474-1525).
Code : pose l (`80b7e6fb5a`) + mes branches non encore posées (pose m) : R6 `reprise/dossier-r6-1218` (1598970a7a), Lot E
`reprise/ausfuehrung-e-1218`, R4 `reprise/signal-dossier-1218` (c6faa938ca). Lu ligne par ligne ; chaque phrase du concept →
son code, ou l'écart.

Classes (même grille que AUDIT-10-5-12, V2-TERRAIN) : **OUBLI** = le concept le demande, le code l'a presque, un détail manque ·
**ERREUR** = le code dit ou fait autre chose que ce qu'il annonce · **MANQUE** = rien dans le code. **Couvert** = trouvé, avec la
preuve. Corrigé ici = clé `concept:v2_audit_19_1218` (AUS), banc `src/modules/v2/ansicht/ausfuehrung/__tests__/audit-19.test.jsx`
(4/4 UTC + Berlin), plus une correction de commentaire (aucun résultat ne change).

## §19.1 Les dix arbitrages (l. 1476-1491)

**Instruits par le compte 2, lot F7** : `docs/v2-1216/arbitrages/ARBITRAGES-19-1.md` (branche `reprise/c2-arbitrages-1219`
@95ceab5b66). Je les cite, je ne les refais pas : code d'aujourd'hui, options, proposition et BESOIN pour chacun. Ce tableau ne
dit que ce que l'audit AJOUTE (livraisons R6 / Lot E / R4 postérieures à F7, et un écart transversal).

| Concept | F7 | Constat de l'audit (en plus de F7) | Classe | Où |
|---|---|---|---|---|
| l. 1480 tout le tableau — « décisions … des constantes » | §0 : « Les décisions sont des constantes : `glossar.js:38-49` (`ARBITRAGE`) » | Aucun code ne lit `ARBITRAGE` (seuls les bancs) : chaque décision est appliquée par la constante de son moteur (`kern/vertrag.js:10` `teilbar`, `zeit/zahlen.js:82` `quelleUnabhaengig`…). L'en-tête de `glossar.js` disait « constantes utilisées par le code V2 ». **Corrigé** (commentaire). La constante reste une référence ; la relier au code changerait des moteurs aktiviert → lot G1. | ERREUR (doc) → corrigé | `src/modules/v2/zeit/glossar.js:4-6` |
| l. 1482 commande ferme | A1 | Rien de neuf : la Lage pose toujours `basis: "Basis Plan"` en dur. | (F7) | `ansicht/lage/modell.js:116`, `zeit/zahlen.js:82-84` |
| l. 1483 indivisible | A2 | Rien de neuf. | (F7) | `kern/vertrag.js:10` |
| l. 1484 vacation confirmée : « toute exception documentée conserve la version antérieure et son autorisation » | A3 (« L'autorisation passe par le dossier de décision unique ») | **Couvert depuis R6** : le dossier stocké garde le diagnostic (versions des sources) sans le réécrire, le choix, QUI (auth.uid) et QUAND (now) posés par le serveur, et l'ordre de la Vernetzung. Reste : rien ne force une variante « verworfen » (heures fermes perdues) à passer par un dossier avant d'être reprise — c'est un geste humain hors V2 aujourd'hui. | Couvert (R6) · OUBLI | `supabase/migrations/20261218490000_v2_entscheidungsdossier.sql:33-49,163-186` |
| l. 1485 réserve | A4 | Rien de neuf. | (F7) | `resilienz/fragilitaet.js:110,127` |
| l. 1486 coût / résistance | A5 | Rien de neuf. | (F7) | `resilienz/kosten.js:25,44` |
| l. 1487 prix | A6 | Rien de neuf ; R6 refuse en plus toute clé de paie dans un dossier (pas de « détail individuel de paie » stocké). | (F7) · Couvert (R6) | `20261218490000…sql` `v2_dossier_verbotene_schluessel` |
| l. 1488 âge d'une donnée | A7 (table = lot F6) | Rien de neuf. | (F7) | `zeit/glossar.js:45`, `anschluss/quellenZeit.js:75,86` |
| l. 1489 gestes autonomes : « appliquer les niveaux effectifs ; évaluer chaque nouveau geste séparément » | A8 | **Couvert par R6 / Lot E / R4** : aucun nouveau geste V2 ; le dossier passe par l'exécuteur unique de la Vernetzung, qui revérifie le niveau au serveur ; aucun second chemin d'écriture (le serveur n'accepte qu'un ordre existant à la clé `v2dossier:<id>:<option>`). | Couvert (R6, E) | `src/modules/v2/dossier/speicher.js`, `src/lib/vernetzung/ausfuehren.js:42` |
| l. 1490 mémoire : « le strict nécessaire » | A9 (« ne jamais conserver : paie, motif d'absence, ville ») | **Couvert par R6** pour la paie et le motif d'absence : refus serveur de toute clé de paie / motif à toute profondeur. La **ville** d'un Mitarbeiter n'est pas filtrée par le dossier (aucune clé interdite « ort/stadt/wohnort ») : rien ne l'y met aujourd'hui, mais rien ne l'empêche. | Couvert (R6) · OUBLI | `20261218490000…sql` `v2_dossier_verbotene_schluessel` |
| l. 1491 premier écran | A10 (`erstesBild` lu par aucun écran ; lot F10) | Confirmé : `erstesBild` n'est lu par aucun code. | (F7) | `zeit/glossar.js:48` |

## §19.2 Glossaire de travail (l. 1493-1519)

`src/modules/v2/zeit/glossar.js:8-35` (`GLOSSAR`) : **23/23 termes du concept présents** (banc ① : le tableau est lu dans le
concept lui-même), plus trois termes du code (Segment, Nacht(D), Verdikt). Chaque entrée pointe vers un nom de code qui existe
(tous vérifiés). Le SENS du pointeur, ligne par ligne :

| Concept | Constat | Classe | Où |
|---|---|---|---|
| l. 1497 *Zwilling* « représentation datée » | `pruefeFakt` : faits datés. | Couvert | `zeit/vertraege.js:26` |
| l. 1498 *Soll / Ist* « chacun avec unité, période et source » | `messwert` exige l'unité, mais `quelle` et `fenster` (période) sont facultatifs (null admis sans le dire). | OUBLI | `l0/messung.js:28-35` |
| l. 1499 *Regelkreis* | `gewinnMarginal` : écart puis mesure. Couvert, mais le « vérifier le résultat » de la boucle n'a son lieu qu'avec R6 / Lot E (état de l'ordre) et les trois questions (corrigé ici). | Couvert | `zeit/zahlen.js:41` |
| l. 1500 *Leitstand / Lage* | `gemeinsamerVerdikt`. | Couvert | `zeit/lage.js:32` |
| l. 1501 *Schicht / Einsatz* « peut exiger plusieurs postes » | `pruefeBedarf` (posten[]). | Couvert | `kern/vertrag.js:30` |
| l. 1502 *Baustelle* | `pruefeBedarf` (baustelle). | Couvert | `kern/vertrag.js:30` |
| l. 1503 *Projektierung* | Pointe vers le contrat d'engagement (`pruefeEngagement`), pas vers une préparation des besoins ; le module Projektierung de l'app n'est pas lu par la V2. | ERREUR (pointeur, approximatif) | `zeit/vertraege.js:43` |
| l. 1504 *LV* « chaque position porte son unité et sa quantité » | Pointe vers `l0/messung.js#summe` (une somme). Le vrai modèle existe : `modell/lv.js#pruefeLvPosition` (einheit, menge). | ERREUR (pointeur) | `l0/messung.js:51` ↔ `modell/lv.js:34-40` |
| l. 1505 *LN* | `nachweisImZeitraum`. | Couvert | `zeit/zahlen.js:106` |
| l. 1506 *Zeitbefund* | `fakt` (temps rapprochés, module responsable). | Couvert | `zeit/zeitachse.js:51` |
| l. 1507 *Vertretung* « suppléance datée » | `relationGiltAm` (période, « veraltet » exclu). | Couvert | `zeit/vertraege.js:41` |
| l. 1508 *Netz / Abläufe / Ketten* « réseau … chaînes d'actions de l'application » | Pointe vers `pruefeOperation` (le contrat d'une opération V2). Le réseau réel est la Vernetzung (`src/lib/vernetzung/ketten.gen.js`, `ausfuehren.js`). | ERREUR (pointeur) | `zeit/vertraege.js:88` |
| l. 1509 *Verlauf* « historique des opérations autorisées » | Pointe vers `wissenAm` (ce que Josan savait à un instant). L'historique des opérations est le Verlauf de l'app (`src/lib/verlauf.js`) et, pour une décision, `zwilling_entscheidungen.verlauf` (R6). | ERREUR (pointeur) | `zeit/zeitachse.js:61` |
| l. 1510 *Hebel* | `gewinnKombiniert`. | Couvert | `zeit/zahlen.js:51` |
| l. 1511 *Selbstständigkeit* « effectivement attribué » | `effektiveStufe`. | Couvert | `autonomie/zulaessigkeit.js:67` |
| l. 1512 *Fahrgemeinschaft / Unterkunft / Fuhrpark* | `RESSOURCEN_TYPEN`. | Couvert | `kern/vertrag.js:15` |
| l. 1513 *R, SI, SA* « la définition provient du référentiel Josan » | Codes seulement dans les exercices fictifs (`tranche172.js:43-46`, `kriseWelt.js:17-42`) ; les moteurs lisent les qualifications, ils ne définissent pas les fonctions. | Couvert | `l0/regeln.js:32` |
| l. 1514 *Journée-personne* « sa disponibilité sur une heure précise reste à vérifier » | `gemeinsameTage` rend `stundenBereit` = personnes × jours × 8 Std. sans aucune marque « Stunde zu prüfen » : l'heure est tenue pour acquise (le glossaire du code le dit, le résultat non). | OUBLI | `l0/regeln.js:75-86` |
| l. 1515 *Nuitée-personne* « nuit locale » | `naechteDecken` + `nacht(D)` (Berlin). | Couvert | `l0/regeln.js:98`, `kern/zeit.js:208` |
| l. 1516 *Bloc* | `postenEinmal`. | Couvert | `l0/regeln.js:32` |
| l. 1517 *Exposition unique* « dédoublonné sur une population définie » | `stundenEinmal`. | Couvert | `l0/regeln.js:121` |
| l. 1518 *Gain marginal* | `gewinnMarginal`. | Couvert | `zeit/zahlen.js:41` |
| l. 1519 *Résilience* « préserver les engagements après une perturbation précisément définie » | Pointe vers `schlechtester` (le pire de plusieurs verdicts). Le moteur de résilience est `resilienz/fragilitaet.js` (`entfernen` : perturbation définie ; `einzelpunkte`, `reserve`). | ERREUR (pointeur) | `kern/verdikt.js:78` ↔ `resilienz/fragilitaet.js:29,110,127` |

## §19.3 Décision de lancement recommandée (l. 1521-1525)

| Concept | Constat | Classe | Où |
|---|---|---|---|
| l. 1523 « direction et Disposition ouvrent la même semaine, identifient l'agent partagé entre deux chantiers » | Couvert sur l'état de RÉFÉRENCE (données fictives, concept 17.3) : « Zwei Baustellen, ein Mitarbeiter », même verdict et même id dans Lage, Wochenplan et Dossier. Sur les **données réelles** : `concept:v2_echte_daten_1217`, allumée seulement après R5 (LISTE-RESTE §3, étape 0). | Couvert (référence) · réel après R5 | `ansicht/tranche172.js:1-48`, `ansicht/__tests__/ecrans-172-1217.test.jsx:41,56` |
| l. 1523 « tester un renfort ou une autre affectation » | Renfort fictif Y sur la copie (16 → 32 Std., coût « nicht gemessen »). Une autre affectation sans renfort n'est pas proposée comme geste (le concept dit « ou » : le renfort suffit au jalon). | Couvert | `tranche172.js:53`, `ecrans-172-1217.test.jsx:64` |
| l. 1523 « retrouver exactement ce qui reste à confirmer » | Verdicts « zu bestätigen » avec postes manquants et sources non lues ; jamais « bereit » sans Fahrzeuge / Betten (« nur Personal geprüft »). | Couvert | `ecrans-172-1217.test.jsx:76` |
| l. 1523 « le même résultat si l'on inverse les chantiers ou si l'agent possède deux qualifications » | Contre-épreuve « tausch » (ordre des sites inversé : même réponse, mêmes ids) ; X porte SI et SA. | Couvert | `tranche172.js:44-46`, `ecrans-172-1217.test.jsx:85`, `personal/__tests__/fragen.test.js:19` |
| l. 1525 « étendre aux moyens, au logement, au coût de la décision et à son suivi » | Moyens et logement : moteurs `ressourcen` / `resilienz` présents, non branchés au jalon (« nicht gelesen »). Coût : « nicht gemessen » tant que les prix ne sont pas fournis (A6). Suivi : **R6 + Lot E** (dossier stocké, état de l'ordre, Rückgängig, reprise) et **R4** (signal vers le dossier). | Partiel | `dossier/speicher.js`, `ansicht/ausfuehrung/V2Ausfuehrung.jsx`, `signale1216/signalPlan.js` (`entscheidung_auftrag`) |
| l. 1525 « une fois la prestation terminée, le dossier doit permettre à un autre responsable de répondre : Qu'avions-nous promis ? Qu'avons-nous effectivement fait ? Quelles données justifient le résultat affiché ? » | Le dossier stocké avait les trois réponses (mandat.ziel / option ; état de l'ordre ; sources et versions du diagnostic) mais aucun écran ni fonction ne les posait. **Corrigé B1** (clé AUS) : `dreiFragen` + trois lignes dans l'écran d'exécution. Reste : « effectivement fait » = l'état de l'ordre, pas la mesure du résultat sur le terrain (`zeit/vertraege.js` `messungErgaenzen` n'est relié à aucun dossier) → lot G3. | MANQUE → corrigé (en partie) | `ansicht/ausfuehrung/stand.js` `dreiFragen` |

## Corrigé dans ce lot
- **B1** (clé `concept:v2_audit_19_1218`, AUS) : les trois questions du dossier terminé (19.3) — `dreiFragen` (pur) et trois
  lignes sous chaque dossier dans « Ausführung der Entscheidungen ». AUS : la carte rend exactement le même texte (banc ③).
- **B2** (commentaire seul, aucun résultat ne change) : l'en-tête de `glossar.js` ne prétend plus que le code lit `ARBITRAGE`.
- Au passage (mes livraisons) : la garde `zeit.test.js` « seuls les hôtes nommés importent v2 » n'avait pas l'hôte du Lot E
  (`MeinZwillingD1.jsx → ansicht/ausfuehrung/V2Ausfuehrung.jsx`) : ajouté sur la branche du Lot E.

## Gros écarts → lots proposés
| Lot | Contenu | Concept | Taille |
|---|---|---|---|
| **G1** | Relier le code à `ARBITRAGE` (une seule source des dix décisions) : les moteurs lisent la constante au lieu de leur copie, sous clé, banc « même sortie clé AUS » pour chaque moteur aktiviert touché. | l. 1480 | 3–4 Std. |
| **G2** | Corriger les 5 pointeurs du glossaire (LV → `modell/lv.js#pruefeLvPosition`, Netz → Vernetzung, Verlauf → historique des opérations, Résilience → `resilienz/fragilitaet.js#entfernen`, Projektierung) ; le banc existant vérifie déjà l'existence. Donnée d'un moteur aktiviert : à faire par sa fenêtre, une ligne par terme. | l. 1503-1519 | 1 Std. |
| **G3** | « Effectivement fait » = la mesure du résultat : relier `messungErgaenzen` (population, période, résultat) au dossier stocké et l'afficher dans les trois questions. | l. 1525, 14.1 « Vérification » | 5–6 Std., 1 migration (colonne `messung` additive) |
| **G4** | Journée-personne : marquer « Stunde zu prüfen » dans `gemeinsameTage` (et ses lecteurs) tant que l'heure n'est pas lue. Moteur aktiviert : champ additif, même sortie pour les champs existants. | l. 1514 | 1–2 Std. |
| **G5** | Soll / Ist : dire « Zeitraum / Quelle nicht angegeben » quand `messwert` est créé sans `fenster` / `quelle` (sans refuser : additif). | l. 1498 | 1 Std. |
| **G6** | Mémoire (A9) : ajouter la ville / le lieu d'habitation aux clés interdites du dossier stocké (`ort`, `stadt`, `wohnort`, `plz`). | l. 1490 | 0,5 Std., 1 migration (redéfinit `v2_dossier_verbotene_schluessel`) |
| — | Les BESOIN de F7 (prix de référence, champ « commande ferme », validation « indivisible », profils autorisant une exception, table `erstesBild`, allumage F6) : inchangés, à la coordination 1 et au Chef. | l. 1482-1491 | — |

## Suite (18.12, ordre COORD 21:55) — lots G livrés sur `reprise/audit-19-g-1218`
| Lot | Livré | Clé | Migration | Banc (UTC + Berlin) |
|---|---|---|---|---|
| **G6** | Aucun lieu de VIE d'un Mitarbeiter (wohnort, anschrift…) dans un dossier stocké ; le lieu d'une Baustelle reste permis. | `v2audit:g6_wohnort_1218` | 20261218540000 (redéfinit `v2_dossier_verbotene_schluessel`, inverse = corps de 490000) | `audit-g6-wohnort-pglite` 3, `audit-g6-wohnort` 2 |
| **G3** | La mesure du résultat (population, période, résultat, source) reliée au dossier : ajoutée, jamais réécrite ; seulement une décision exécutée ; « Getan · gemessen: … » / « Ergebnis nicht gemessen » ; bouton « Ergebnis erfassen ». | `v2audit:g3_messung_1218` | 20261218540100 (table `zwilling_entscheidung_messungen`, 2 RPC) | `audit-g3-messung-pglite` 3, `audit-g3-messung` 5 |
| **G1** | Pas de recâblage des moteurs aktiviert : un banc de cohérence confronte chaque valeur d'`ARBITRAGE` au code qui l'applique (indivisible, heures fermes, maxAlter, prix ; `erstesBild` lu par aucun écran). | — | — | `zeit/__tests__/audit-19-g` (G1 : 5) |
| **G2** | Pointeurs corrigés : LV → `modell/lv.js#pruefeLvPosition`, Verlauf → `dossier/entscheidung.js#uebergang`, Resilienz → `resilienz/fragilitaet.js#entfernen`. **Gardés** (aucun code V2 ne porte ce sens, le réseau est hors V2) : Netz / Abläufe / Ketten, Projektierung. | — | — | `audit-19-g` (G2 : 1), `zeit.test.js` (existence) |
| **G4** | Fonction voisine pure `personentagStunde(r)` : `stundeGeprueft: false`, « Uhrzeit nicht geprüft » ; `gemeinsameTage` rend le même objet qu'avant, à l'octet (ordre COORD 22:16). | — | — | `audit-19-g` (G4 : 1), `l0/sechs-versuche` |
| **G5** | `messwertLuecken(m)` (pur, additif) dit « Zeitraum » / « Quelle » non dits ; `messwert` inchangé (ses objets sont comparés dans des dizaines de bancs). Branchement à l'écran : hors lot. | — | — | `audit-19-g` (G5 : 1) |
