# AUDIT PROFOND — concept V2 §14 et §15 (lot F26, C2-AUDIT-14-15, compte 2)

Date : 19.12.2026 (Europe/Berlin). Base : `origin/reprise/pose-1217-l` @ 6a43136fc0. Branches lues en plus :
`reprise/c2-niveau4-1219` (14.5, 14.7), `reprise/c2-lernen-1219` (15.1, 15.2), `reprise/c2-ecran-nutzen-1219` (écran 14.5),
`reprise/c2-integration-1219`. Concept : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` l. 992–1181.
Méthode (FILE-LOTS « AUDIT ») : chaque exigence → fichier:ligne ou « fehlt » ; écarts classés OUBLI / ERREUR / MANQUE / LANGUE.
Aucun banc existant relancé (§0bis) : preuve par lecture ; un seul banc ciblé sur les écarts corrigés.

Abréviations : `pose:` = origin/reprise/pose-1217-l ; `niv4:` = origin/reprise/c2-niveau4-1219 ; `lern:` = origin/reprise/c2-lernen-1219 ;
`nutz:` = origin/reprise/c2-ecran-nutzen-1219. Chemins relatifs à `src/modules/v2/`.

## Bilan

| Classe | Nombre | Corrigés ici | Signalés (zone interdite / moteur aktiviert / compte 1) |
|---|---:|---:|---:|
| OUBLI | 1 | 0 | 1 |
| ERREUR | 1 | 0 | 1 |
| MANQUE | 7 | 3 | 4 (dont 1 raccord d'une ligne pour un correctif livré ici) |
| LANGUE | 4 | 0 | 4 |
| **Total** | **13** | **3** | **10** |

Clé des corrections : `concept:v2_audit_14_15_1219` (AUS, **Empfehlung: an**), fiche `docs/schalter/concept-v2-audit-14-15-1219.md`.
Banc : `dossier/__tests__/audit-14-15-1219.test.js` (11 tests, UTC et Europe/Berlin verts).

## §14 · La décision, son exécution et l'Autopilot

### 14.1 Le dossier de décision

| Exigence | Preuve | Verdict |
|---|---|---|
| Référence unique de décision (scénario ↔ métier ↔ preuve ↔ économie), enregistrements restés dans leurs modules | pose:dossier/entscheidung.js:54-61 (`entscheidungsId`, `operationsSchluessel` au format clientRequestId), :5-6 (aucune table) | OK |
| Mandat : objet, responsable, objectif, engagements protégés, périmètre, validité | entscheidung.js:77-79 | OK |
| État de départ : versions, lecture manquante, unités, date de référence | entscheidung.js:80-81 (`fehlendeLesung`) | OK |
| Variantes : hypothèses, solutions rejetées et motifs, impacts, coûts et réserves | entscheidung.js:100-107 (`hypothesen`, `abgelehnt`, `ergebnis`, `kosten` « nicht gemessen ») | OK |
| Choix : variante, auteur habilité, approbation, délai d'opposition, limite de coût, changements admis | entscheidung.js:110-114, :117-125 (`mandatPruefen`) | OK |
| Exécution : opérations, module, dépendances, identité de requête, réponse métier | entscheidung.js:142-172 | OK |
| Vérification : état relu, preuves manquantes, attendu/observé, horizon | entscheidung.js:219-222 | OK |
| Suite : incidents résiduels, reprise, correction, leçon, lien économique | entscheidung.js:225-227 | OK |
| Chaque opération : préparatoire / réversible / accord / irréversible ; ordre « confirmations avant engagements » | entscheidung.js:130, :135, :153 | OK |

### 14.2 Cycle de vie

| Exigence | Preuve | Verdict |
|---|---|---|
| Exercice → variante → proposée → autorisée ; refusée/expirée ; revalidation ; changement détecté → nouvelle décision ; en exécution (partielle, à reprendre, exécutée) ; résultat vérifié ; clôture ou correction | entscheidung.js:23-48 (16 phases, transitions) ; `uebergang` :88-97 | OK |
| Un exercice abandonné ne laisse aucun effet métier | entscheidung.js:35 (`uebung → verworfen`), :76 (`kopie: true`) | OK |
| **Une variante conservée peut être recalculée sans réécrire son résultat historique** | entscheidung.js:101-104 : id = f(dossier, nom, parent) ; un recalcul sans **nouveau** parent rend le même id et `filter(x.id !== id)` **remplace** l'ancien résultat. L'histoire ne tient que si l'appelant chaîne lui-même. | **MANQUE (E-14.2) — corrigé** : `dossier/variantenVerlauf.js` `varianteNeuRechnen` chaîne toujours sur la dernière version (clé AUS ; entscheidung.js aktiviert, inchangé) |
| Un scénario retenu décrit exactement les effets autorisés et conserve l'identité de chaque objet | entscheidung.js:112 (`aenderungenErlaubt`), :148-150 (id d'opération stable) | OK |

### 14.3 Validation juste avant application

| Exigence | Preuve | Verdict |
|---|---|---|
| 1. Relire objets, droits courants, disponibilités concurrentes | pose:ausfuehrung/vorpruefung.js:40-46 ; droits : ausfuehren.js:69 → tore.js:95, :109 | OK |
| 2. Comparer versions, recalculer ; prix/date/personne/repli invalide l'autorisation | vorpruefung.js:17, :43-45, :48-60 (prix : `mandatPruefen`) | OK |
| 3. Montrer les écarts, garder les actions valides ; changement sans effet → pas de nouvelle étude | vorpruefung.js:50 (`bezeichnung` garde l'accord), :67-71 (`gueltig`, `behalten`) | OK |
| **4. Même ressource demandée deux fois : la réservation fait foi ; le second dossier reçoit un conflit ET une alternative** | vorpruefung.js:61-65 : conflit + texte « Alternative nötig », **aucune alternative concrète** ; `teilStand` (wiederaufnahme.js:203-219) n'en propose qu'après un échec d'envoi | **MANQUE (E-14.3) — corrigé** : `ausfuehrung/konfliktAlternative.js` `konfliktMitAlternative` (même table ALTERNATIVE, opération préparatoire planifiée, rien envoyé ; clé AUS) |
| 5. Porte habituelle du module, réponse enregistrée, étapes dépendantes vérifiées | ausfuehren.js:35-36, :71-77 (mains injectées = portes existantes) | OK |
| Appel sans réponse ≠ échec ; vérifier avant de répéter ; sans clé de requête → vérification métier | ausfuehren.js:11-12, :46-51 (`nachsehen`, « unbekannt » → humain), entscheidung.js:182 | OK |

### 14.4 Reprise d'une opération partielle

| Exigence | Preuve | Verdict |
|---|---|---|
| Voiture gardée, logement échoué → suites suspendues, autre lit proposé | wiederaufnahme.js:19, :38-53 ; entscheidung.js:189-204 | OK |
| Renoncement : annulable ? coût ? autorisation ? | wiederaufnahme.js:65-74 ; entscheidung.js:207-216 (`zustimmungspflichtig`, coût « nicht gemessen ») | OK |
| Annulation = nouvelle opération documentée ; correction explicite pour l'irréversible ; bouton « annuler » dit ce qu'il restaure ; effets restants gardés | wiederaufnahme.js:26-31 (`wasRueckgaengig`), entscheidung.js:210, :214 (`bleibt`) | OK |

### 14.5 Ce que signifie le niveau 4 observé

| Exigence | Preuve | Verdict |
|---|---|---|
| 765 entrées, 661 automatiques, 104 conservées = politique, pas activité du jour | pose:autonomie/katalog.js:3-24 ; niv4:autonomie/niveau4.js:70-101 (« heute ausgeführt: nicht gelesen ») | OK |
| Neuf familles et leur lecture | niv4:autonomie/niveau4.js:23-33 | OK |
| 104 = 52 Projekte + 38 réglage propre + 14 paie | niv4:niveau4.js:36, :52-61 | OK |
| Paie humaine au niveau 1 | niv4:niveau4.js:55 ; pose:autonomie/zulaessigkeit.js:42, :104-106 | OK |
| **Projekte commence au niveau 2 et exige un accord explicite pour changer de niveau** | pose:autonomie/zulaessigkeit.js:38-40 : « Projekte n'a plus de départ fixe à 2 … suit son Bereich puis le réglage für alle Bereiche » (aligné sur le serveur `zwilling_selbst_stufe_mit`) ; seul niv4:niveau4.js:56 le **signale** | **ERREUR (E-14.5) — signalée** : la règle effective (serveur + zulaessigkeit) laisse « für alle Bereiche » déplacer Projekte sans accord explicite. Corriger = porte serveur (migration) ou moteur autonomie qui change de sortie clé AUS → BESOIN COMPTE 1 |
| Vue personnelle : titre seul pour paie/argent | niv4:niveau4.js:107-111 | OK |
| Écran (GF) | nutz:ansicht/nutzen/V2Nutzen.jsx:21, :55 | OK |

### 14.6 Déterminer ce qui est autorisé pour chaque geste

| Exigence | Preuve | Verdict |
|---|---|---|
| Niveaux 1–5 et comportement ; 1–2 proposition, 3 accord, 4–5 action sous conditions | zulaessigkeit.js:33, :56 ; tore.js:117-129 | OK |
| Niveau 5 : disponibilité, bornes, version antérieure | zulaessigkeit.js:34, :64, :77, :150-152 ; gedaechtnis/lektion.js:55-62 (ancienne valeur gardée) | OK |
| Origine du niveau effectif affichée (échelle Netz distincte) | zulaessigkeit.js:67-81 (`herkunft`, `skala`) | OK |
| Ordre de vérification 1–6 | tore.js:2-12, :95-129 ; zulaessigkeit.js:99-160 | OK |
| Clés `zwilling:autopilot_1214`, `autopilot:<code>_1214`, zentral/projekte propre réglage | tore.js:22-25 ; zulaessigkeit.js:22-25 | OK |
| Règle illisible → suspension de la nouvelle automatisation | tore.js:104 ; zulaessigkeit.js:148 | OK |
| Lexoffice jamais automatique (20261214160200), pas d'attente 72 h | tore.js:101 ; niv4:ausfuehrung/nachweis.js:92-101 | OK |
| Paie : aucune autorisation ne s'y propage | tore.js:100 ; entscheidung.js:145 | OK |

### 14.7 Distinguer une action d'un résultat

| Exigence | Preuve | Verdict |
|---|---|---|
| Relance planning : dernière relance datée, réponse, échéance ; une relance ne résout rien | niv4:ausfuehrung/nachweis.js:46-64 ; pose:gedaechtnis/beweis.js:124 (`nachfassZaehlen`) | OK (moteur) |
| Échange : « accepté · à inscrire » jusqu'à relecture du plan | pose:ausfuehrung/wirkung.js:56-67 | OK |
| Covoiturage : 4 états + invalidation | wirkung.js:69-77 | OK |
| Constat et justificatif : identité, version, validation, vacations couvertes | niv4:nachweis.js:72-84 | OK (moteur) |
| Justificatif carburant : autorisation humaine, réponse, rapprochement, rien depuis une simulation | niv4:nachweis.js:92-101 | OK (moteur) |
| Tableau fictif 12/10/9/6/4 ; tentatives ≠ dossiers | wirkung.js:39-53 ; beweis.js:26 | OK |
| Surveillance par domaine ; ce qui tourne navigateurs fermés ; suspension | pose:ansicht/ueberwachung/modell.js:23-45, V2Ueberwachung.jsx:30 ; ansicht/V2Selbst.jsx:3-7 (Stopp) ; niv4:nachweis.js:125-140 | OK |
| **Les preuves supplémentaires (relance, justificatif, carburant) visibles à l'écran** | niv4:ausfuehrung/nachweis.js n'est importé par **aucun** écran (vérifié sur c2-integration) | **MANQUE (E-14.7) — signalé** : montage dans `ansicht/selbst/**` ou `ansicht/ueberwachung/**` = zone V2-SELBST → BESOIN COMPTE 1 |
| Une variante mêle rappel admissible, réservation sous accord, transfert interdit | niv4:nachweis.js:105-118 | OK |

## §15 · L'apprentissage et Josan-Assistent

### 15.1 Construire une mémoire de résultat

| Exigence | Preuve | Verdict |
|---|---|---|
| Six niveaux de preuve et leur formulation | pose:gedaechtnis/beweis.js:15-22, :46-97 | OK |
| Exemple 75 h : 39 + 8 confirmées, 28 ouvertes, 47 mesurées, aucune attribution | beweis.js:89 ; banc gedaechtnis/__tests__/beweis.test.js:103-110 | OK |
| Q6 : +1 faux / −1 aligné ; donnée absente ≠ zéro | gedaechtnis/wochen.js:4-11, :71-116 ; banc wochen-q6.test.js | OK |
| 1. Lundi ISO + année, périmètre, maillon, définition, dénominateur ; changements de site/population/méthode | wochen.js:33, :120-137 ; wochenLauf.js:67 (`populationWechsel`) | OK |
| 2. Jointure semaine+périmètre, paires incomplètes écartées, zéros gardés, exclusions expliquées, révisions traitées | wochen.js:14-17, :46-102 | OK |
| 3. Minimum 4 sur paires alignées, seuil 0,50, 12 semaines ; constante → non mesurable | wochen.js:25-26, :110-111 ; lern:gedaechtnis/voreinstellung.js (valeurs posées) | OK |
| 4. « 4 semaines communes sur 6 · association négative · échantillon limité » ; aucun changement autonome | wochen.js:110-116 (`autonomErlaubt: false`) | OK |
| 5. Décalage d'une semaine comme hypothèse annoncée avant calcul | wochenLauf.js:53-60 | OK |
| 6. Recalcul avec version de méthode, suggestions à réexaminer, ancienne trace, responsable prévenu | wochen.js:139, :196-213 ; wochenLauf.js:28-45 | OK |
| Écran (Ergebniskontrolle) | pose:ansicht/ergebnis/V2Ergebniskontrolle.jsx (lot compte 1) | OK |

### 15.2 La fiche d'une leçon

| Exigence | Preuve | Verdict |
|---|---|---|
| Question, incident, conditions, action, exclus, évaluables, défavorables, effet + dispersion, révision, responsable | gedaechtnis/lektion.js:22-50 | OK |
| Non clôturé / sans donnée ≠ succès | lektion.js:31-35 | OK |
| Exemple départs de nuit ; période moins chargée ; jamais retarder pour un groupe témoin | gedaechtnis/lektionPruefung.js:21-80 | OK |
| Seuil : rejoué → observé → adoption par les niveaux ; ancienne valeur gardée | lektion.js:55-62 | OK |
| **Valeurs par défaut de la fiche (révision, responsable) appliquées à la lecture** | lern:gedaechtnis/voreinstellung.js livré, **non branché** (aucun importeur, vérifié sur c2-integration) ; branchement prévu dans `ansicht/ergebnis` (lot compte 1) | **MANQUE (E-15.2) — signalé** (déjà au BESOIN de C2-LERNEN dans PRETS.md ; rappel) |

### 15.3 Josan-Assistent comme accès au modèle

| Exigence | Preuve | Verdict |
|---|---|---|
| Six demandes types reconnues, calcul attendu nommé | gedaechtnis/assistent.js:19-26, :39-43 | OK |
| **Chaque type reçoit son calcul (engagements concurrents, même population, options qui expirent, retrait du conducteur, investissement, suite d'une décision)** | anschluss/assistent.js:61-66 : seuls « investition » (:63-66) et « einstellen » (:62) ont un calcul propre ; les types `baustelle_annehmen`, `bestaetigungen_sinken`, `entscheidungen_vor`, `fahrer_faellt_aus`, `nach_entscheidung` retombent sur la réponse générique de la semaine (:67-80). `nach_entscheidung` n'a aucun dossier persistant à relire (aucune table V2). | **MANQUE (E-15.3b) — signalé** : zone `v2/anschluss/**` (V2-RACCORD) → BESOIN COMPTE 1 |
| **Afficher date, périmètre, source, calcul, données manquantes, action** | `antwortRahmen` assistent.js:49-61 calculé et joint (`rahmen`, anschluss/assistent.js:72-77) mais l'Assistent n'affiche que kopf/zeilen/grenze : le cadre n'est jamais montré | **MANQUE (E-15.3a) — corrigé (moteur)** : `gedaechtnis/rahmenZeilen.js` (`rahmenZeilen`, `mitRahmen`, date Europe/Berlin, clé AUS). Raccord d'une ligne → BESOIN COMPTE 1 |
| Le moteur produit les chiffres ; l'assistant n'invente ni disponibilité, ni qualification, ni prix | assistent.js:49-53 (chiffre sans source « motor » retiré) | OK |
| Question / exercice / application = trois intentions ; même circuit d'autorisation | assistent.js:18, :31-36, :66-71 | OK |
| **Une nouvelle question garde le contexte seulement pour les objets encore autorisés** | assistent.js:74-79 `kontextBehalten` : **aucun appelant** dans l'app (le contexte de conversation vit dans AssistentFrage.jsx, épinglé) | **OUBLI (E-15.3c) — signalé** : BESOIN COMPTE 1 |
| Exemple « recruter 53 » : déficit, postes contrôlés par bloc, contrôle commun, bouton, hypothèses, besoin durable ouvert si semaines suivantes illisibles | gedaechtnis/einstellen.js:19-77 ; anschluss/assistent.js:84-99 | OK |
| **Le besoin durable se conclut quand les semaines suivantes SONT lues** | anschluss/assistent.js:88 passe toujours `folgewochen: null` : la conclusion reste ouverte même si les semaines suivantes sont lisibles | **MANQUE (E-15.3d) — signalé** : zone V2-RACCORD → BESOIN COMPTE 1 |

## LANGUE (textes allemands de l'interface)

| Texte | Fichier:ligne | Proposition | Verdict |
|---|---|---|---|
| « Keine Tür des Moduls angeschlossen. » (calque de « porte ») | pose:ausfuehrung/ausfuehren.js:72 | « Keine Schnittstelle des Moduls angeschlossen. » | LANGUE (E-L1) — signalé (moteur aktiviert : même sortie clé AUS) |
| « Kein bestehender Autopilot-Geste … » (genre faux, calque de « geste ») | pose:ausfuehrung/tore.js:104 | « Kein bestehender Autopilot-Schritt … » | LANGUE (E-L2) — signalé (aktiviert) |
| « Josan führt den bestehenden Geste aus. » | pose:ausfuehrung/tore.js:129 | « Josan führt den bestehenden Schritt aus. » | LANGUE (E-L3) — signalé (aktiviert) |
| « Geste und eigene Schutzregel » | pose:autonomie/zulaessigkeit.js:49 | « Schritt und eigene Schutzregel » | LANGUE (E-L4) — signalé (texte affiché aujourd'hui : le changer changerait l'app clé AUS) |

Aucun « puis » / français dans les chaînes des modules audités ; « Std. » partout, aucun « h ».

## Corrections livrées (clé `concept:v2_audit_14_15_1219`, AUS)

- `src/modules/v2/dossier/variantenVerlauf.js` — E-14.2.
- `src/modules/v2/ausfuehrung/konfliktAlternative.js` — E-14.3.
- `src/modules/v2/gedaechtnis/rahmenZeilen.js` — E-15.3a (moteur).
- Banc `src/modules/v2/dossier/__tests__/audit-14-15-1219.test.js` : défaut relevé prouvé, correctifs, clé AUS = même objet,
  pureté, aucun `index.js` ne ré-exporte. Bancs de pureté des trois dossiers touchés (dossier, ausfuehrung, gedaechtnis) verts.
- Fiche `docs/schalter/concept-v2-audit-14-15-1219.md` ; `fichenIndex.json` régénéré par `scripts/zwilling-fichen-index.mjs`.

## BESOIN COMPTE 1

1. `src/modules/v2/anschluss/assistent.js` (V2-RACCORD) : envelopper les deux `return` de `v2Antworten` / `einstellenV2` par
   `mitRahmen(…, karte)` (import `../gedaechtnis/rahmenZeilen.js`) — E-15.3a ; passer le nombre de semaines suivantes lues à
   `einstellenAntwort` au lieu de `folgewochen: null` (:88) — E-15.3d ; un calcul propre pour les types 15.3 non branchés — E-15.3b.
2. `AssistentFrage.jsx` (épinglé) ou son voisin : appeler `kontextBehalten` à chaque nouvelle question — E-15.3c.
3. `ansicht/selbst/**` ou `ansicht/ueberwachung/**` (V2-SELBST) : monter `ausfuehrung/nachweis.js` (c2-niveau4) — E-14.7.
4. `ansicht/ergebnis` : brancher `gedaechtnis/voreinstellung.js` (c2-lernen) — E-15.2 (rappel).
5. Porte serveur `zwilling_selbst_stufe_mit` / `autonomie/zulaessigkeit.js:38-40` : Projekte départ 2, changement de niveau
   seulement par accord explicite, jamais par « für alle Bereiche » — E-14.5 (décision du compte 1, porte de droits).
6. Textes E-L1…E-L4 : à corriger lors d'une pose où le changement de sortie est accepté.
