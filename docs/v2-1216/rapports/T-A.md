# V2 · Rapport T-A — L1 Dépendances : le dossier d'engagement (16.12.2026)

Branche : `reprise/v2-t-a-1216` (depuis `reprise/v2-socle-1216`, kern de R-A FUSIONNÉ : `origin/reprise/v2-r-a-1216` @ 4d7d1bfab1).
Dossier : `src/modules/v2/dossier/`. Clé : `concept:v2_dossier_1216` (AUS, voir § Clé).

Lignes lues : 1800/1800 (concept, par tranches de 200 : 1, 201, 401, 601, 801, 1001, 1201, 1401, 1601). CONTRAT.md lu en entier (103 lignes), SYNC-AUTRE-COMPTE.md lu sur `origin/reprise/sync-autre-compte`.

## ADAPTATION

| Ce que dit le concept | Ce que l'app a vraiment (fichier:ligne) | Ce qu'on fait |
|---|---|---|
| 5.3 Chaque relation porte début, fin éventuelle, source, version, moment de lecture, état de vérification, visibilité ; obligatoire / alternative / facultative / provisoire | Aucun objet « relation » commun. Les liens existent séparément : poste ↔ personne dans le Wochenplan (`projektierung/besetzung.js:176` `personalDerSchicht`), véhicule ↔ personne par période (`fuhrpark/logic.js:324`, `:388`), lit ↔ personne par Belegung (`unterkunft/logic.js:43` `deckt`, `:75` `bettenListe`), Schicht ↔ projet/Los (`projekte/einsatzProjekt.js:37-54`) | `beziehung.js` : relation datée PURE, id stable `bz-<fnv64>` ; aucune table : les lecteurs `lesen/` la recomposent depuis les données déjà chargées |
| 5.2 / 17.1 L1 : du poste à la ressource et en sens inverse, retrouver les mêmes dépendances | Chaque module répond dans un seul sens (« qui conduit tel jour ? », « qui dort ici ce soir ? ») | `graph.js` : index aller + index retour construits sur la MÊME liste ; `hinUndZurueck` vérifie l'égalité des relations ; `wasHaengtAb` (clic sur le véhicule → postes dépendants) |
| 5.3 Propagation qui marque les objets visités, sans boucle, chemins conservés | Rien de générique ; `q2rest/objektVerlauf.js:31` (`spurObjekteFuer`) relie Schicht ↔ Verlauf mais importe React et le réseau (`:13-17`) | `graph.abhaengigkeiten` : BFS avec marque, tous les plus courts chemins (≤ 20/nœud). objektVerlauf NON importé (impur) ; on réutilise sa source pure de clés (ligne suivante) |
| 5.4 Identifiants natifs, copie = identité distincte + origine, homonyme jamais fusionné, ambigu → « non attribué » | Clés canoniques `schicht:<semaine>\|<bloc>\|<jour>`, `fahrzeug-id:`, `projekt:` dans `zwillingZustand/objektSchluessel1213.js:23`, `:44`, `:50` (pures) ; `einsatzProjektLos` rend déjà « mehrdeutig » (`einsatzProjekt.js:46`, `:50`) | `identitaet.js` IMPORTE ces clés ; `kopieVon` ; `zuordnen` (nom seul → « zu bestätigen », homonymes → « nicht zugeordnet » + candidats + fonction responsable) ; `mengenZuordnen` garde les quantités ambiguës à part |
| 6.7 / R44-R45 Heures distinctes : découpe aux bornes, causes par segment, union ; direct / étendu (équipe indivisible) ; par service | Dédoublonnage PAR SCHICHT ENTIÈRE et par cause : `stundenKette.js:291-307` (`gezaehlt.has(x.e.id)`), `leitstand/stundenEinmal.js:55`, `:75` ; plafond à la semaine `leitstand/ausnahmen.js:96-107`. Aucune intersection de deux causes à la minute | `segmente.js` recalcule AU POSTE ET À LA MINUTE (raison : l'existant ne voit pas les 2 Std. communes de 22–2 et 0–6). N'écrase rien : l'existant reste la vue par cause |
| 6.3 Gain marginal / combiné | `q1Konzept/wirkung.js` pondère des scores (pas un gain mesuré) | `gewinn` / `bereitMinuten` : on rejoue sans la cause ; fractionnable = minutes rendues ; indivisible = tout ou rien ; équipe = prête si tous ses postes le sont |
| 12.2 / R22 Un seul dossier par incident, identifiants concordants → association ; texte seul → à confirmer ; un geste par résultat | `zwillingZustand/zustand.js:37`, `:65` (faits, fusion par profil), `assistenten.js` (`kurzHash`) : un fait par assistant, pas de dossier d'incident commun | `vorfall.js` : regroupement pur par `vorfallId`, puis cause + objet ; texte seul → `zuBestaetigen` ; gestes dédoublonnés par résultat attendu |
| 14.1 Dossier de décision (mandat, départ, variantes, choix, exécution, vérification, suite) ; 14.2 cycle de vie ; 16.3 opération reçue deux fois = un effet | Registre économique `statistik/entscheidungen.js` ; clé déterministe des gestes `autopilotRessourcen/planer.js:13` (`sicher`), `:43` (clientRequestId) | `entscheidung.js` : modèles purs + machine d'états (16 phases) + ids stables (`ent-`, `var-`, `op-`) ; clé d'opération `v2:<entscheidung>:<schritt>` au format de `sicher`. AUCUNE écriture, aucune table, aucun appel de porte |
| 14.6 / CONTRAT §0 Paie jamais, Lexoffice jamais automatique, `autopilot:geld_1214` AUS, fournisseurs externes = demande humaine | `autopilot:<code>_1214` : plan, terrain, ln, geld, res, verw, komm (grep docs/schalter) | `operationPlanen` refuse lohn/paie ; geld/lexoffice/extern → `zustimmungspflichtig` + `nurMensch` ; `naechsterSchritt` rend « mensch ». Le contrôle d'admissibilité complet reste à T-D (L7 lecture seule) |
| Lecteurs : Wochenplan, Fuhrpark, Unterkunft, Lager, Projekte… ; non lu → « nicht gelesen » | `projektierung/wochenplan.js:196` `schichtenLesen` (annulation `:185` = « Storniert » / « Ausfallschicht ») ; Belegung native à bornes INCLUSES (`unterkunft/logic.js:43`, nuitée d'un jour posée von = bis : `unterkunft/repository.js:647`) | `lesen/wochenplan.js` réutilise `schichtenLesen` ; `lesen/unterkunft.js` : une relation PAR NUIT (Nacht(D) du kern), de von à bis inclus ; `lesen/fuhrpark.js` : jours inclus → [von 00:00, bis+1 00:00) Berlin ; `lesen/projekte.js` réutilise `einsatzProjektLos`. Lager et Büro : « nicht gelesen » (lot R-C) |
| Logement : aucune API externe, lits vérifiés nuit par nuit dans les logements DÉJÀ enregistrés | `ukBedarf.js:6` `externeSuche` (éteinte), `unterkunft/entscheidung.js:772` `suchLinks`, `:789` `suchFiche` | Aucun appel externe. Belegung sans lit nommé = capacité (`haus`), pruefung « offen » (≠ affectation prouvée, R43). La tâche de recherche (suchLinks) appartient à R-C |
| Coûts : un montant seulement s'il existe dans l'app | Aucun prix de renfort / location / lit lu par ce lot | Variantes : coût absent = `{ wert: null, text: "nicht gemessen" }`. Les montants du ch. 09 n'apparaissent QUE dans les tests, comme données d'entrée « Testdaten (Kap. 09) » |
| 5.5 / Verdikt du kern : « bereit » interdit si une source obligatoire est non lue ; équipe indivisible | kern R-A : `verdikt()` rétrograde « bereit » (`kern/verdikt.js`), `teilbar` absent = indivisible (`kern/vertrag.js`) | `einsatzDossier.js` délègue au kern (domaine `dossier`, id stable). « nicht_moeglich » seulement sur incompatibilité démontrée fournie par L2 (R-B/R-C) |

## Ce qui est fait

Moteurs PURS (aucun supabase, même transitif, vérifié par test) :

- `beziehung.js` : `beziehung`, `pruefeBeziehung`, `knoten`, `giltIn`, `giltAm`, `neuesteJeId` (nouvelle version remplace, l'ancienne est rendue dans `ersetzt`, jamais effacée).
- `graph.js` : `graphBauen`, `abhaengigkeiten` (vor / rueck / beide, fenêtre datée, sans boucle, chemins), `hinUndZurueck` (recette L1), `wasHaengtAb`.
- `identitaet.js` : `schichtIdentitaet`, `fahrzeugIdentitaet`, `projektIdentitaet`, `kopieVon`, `zuordnen`, `mengenZuordnen`.
- `segmente.js` : `stuecke`, `exposition` (direct, étendu d'équipe, par cause, par service, signaux sans poste à part), `bereitMinuten`, `gewinn`, `expositionZusammenfassung` (« 8 Std. bedroht · 2 Ursachen · 0 Std. durch eine einzelne Maßnahme · 8 Std., wenn beide behoben sind »).
- `vorfall.js` : `vorfaelleBuendeln`, `vorfallStunden`, `textAehnlich`, `vorfallDossierId`.
- `entscheidung.js` : `PHASEN`, `UEBERGAENGE`, `uebergang`, `dossierOeffnen`, `varianteHinzufuegen`, `waehlen`, `mandatPruefen`, `operationPlanen`, `antwortEmpfangen`, `naechsterSchritt`, `ausfuehrungsStand`, `stornoPlanen`, `pruefungSetzen`, `folgeSetzen`, ids `entscheidungsId`, `variantenId`, `operationsId`, `operationsSchluessel`.
- `einsatzDossier.js` : `postenAusBedarf`, `einsatzDossier` (postes, relations, chemins, aller-retour, exposition, Verdikt du kern).
- `index.js` : point d'entrée des moteurs (n'exporte PAS les lecteurs) ; constante `SCHALTER`.

Lecteurs (lecture seule, `lesen/`) : `wochenplan.js`, `unterkunft.js`, `fuhrpark.js`, `projekte.js`, `index.js` (`quellenSammeln`). Aucun appel réseau ni écriture (vérifié par test).

### Recettes couvertes (attendu = obtenu, données fictives)

| Recette | Attendu (concept) | Obtenu |
|---|---|---|
| 6.7 ligne 1 | 2 signalements logement, mêmes 8 Std. → 8 Std. distinctes ; gain 8 Std. | 480 min ; gain 480 min |
| 6.7 ligne 2 | logement 8 + matériel 8 → 8 Std. ; lever le logement → 0 | 480 ; 0 |
| 6.7 ligne 3 | logement 22–2 (4) + matériel 0–6 (6) → 8 Std. (intersection 2) ; gain 2 Std. | 480 ; morceaux 2/2/4 Std. ; gain 120 min |
| 6.7 affichage | « 8 Std. bedroht · 2 Ursachen · 0 Std. … · 8 Std. … » | identique |
| Essai 4 (3.3) | 8 Std. distinctes, 2 blocages, 8 Std. par métier ; un blocage levé laisse 8 Std. | identique |
| R44 | 8 Std., 2 puis 1 cause ; lever une des deux causes complètes → 0 | identique (doublon d'id compté une fois) |
| R45 | 8 Std. ; 2 Std. rendues si fractionnable ; 0 si indivisible | identique |
| R10 / 6.3 | équipe 16 Std. : lit seul 0, matériel seul 0, les deux +16 Std. | {0,0,0}, {0,0,0}, {0,960,960} |
| 9.4 ligne 3 | lit + équipement manquent sur C → 16 Std. une fois ; le lit seul ne rend pas l'équipe prête | 960 min ; meilleur gain isolé 0 |
| R22 | un incident (fait, chaîne, rappel) → 1 dossier, 1 geste par résultat, doublons notés | 1 dossier, 3 événements, 1 geste, 2 doublons ; même id dans l'autre ordre |
| 12.2 | texte semblable seul → pas de rattachement ; 2 incidents sur 1 vacation → 2 causes, union | 2 dossiers + 1 « zu bestätigen » ; union 8 Std. (V1 8, V2 6) |
| L1 (17.1) | du poste à la ressource et retour, mêmes dépendances | `gleich: true` pour les 5 postes reliés de l'exercice ch. 09 et pour le rassemblement des lecteurs |
| 5.3 | propagation sans boucle, chemins conservés | cycle x→v→y→x terminé ; 2 chemins utiles vers le poste |
| R11 | homonymes, deux Lose de même numéro, duplication de bloc → identités séparées, ambiguïté signalée | « nicht zugeordnet » + 2 candidats ; copie à id distinct + origine |
| R14 | renfort non confirmé → pas « prêt » | A : « zu_bestaetigen » (BINDUNG_OFFEN) |
| Règle 1 / 2 kern | source non lue → pas « bereit » ; SI manquant → équipe empêchée | B + lager non lu → « zu_bestaetigen » ; A sans SI → fehlend 1× SI + « Team unvollständig: 2 Posten … (16 Std.) » |
| R42 | 1 nuit prouvée sur 5 ; séjour finissant avant l'arrivée : 0 | 1/5 |
| R43 | annulation exclue ; capacité sans lit ≠ affectation prouvée ; jamais un lit deux fois | storniert listé ; `haus` + « offen » |
| R17 | véhicule obtenu, lit échoue → partiel, véhicule gardé, suite dépendante suspendue, pas de double location | phase « teilweise », `ausgesetzt` = l'info équipe C, 2ᵉ confirmation de la location sans effet |
| R18 | coupure avant réponse → relire, même identité, pas de second effet | « erst_pruefen » ; réponse reçue 2× → `neu: false`, dossier inchangé |
| R19 / R60 (mandat) | lit 70 € au lieu de 55 € → 480 € ; plafond 470 → dépassement 10 € → nouvel accord | `neue_freigabe`, `ueber: 10` (montants = Testdaten en entrée) |
| R56 | deux relances du même cas → 2 tentatives, 1 dossier, 0 clôture | `versuche: 2`, 1 opération, statut non clos |

## Tests

- `TZ=UTC npx vitest run src/modules/v2/dossier` : **69/69** (5 fichiers).
- `TZ=Europe/Berlin npx vitest run src/modules/v2/dossier` : **69/69**.
- Pureté (`__tests__/reinheit.test.js`, avec l'aide `kern/__tests__/reinheit.js` de R-A) : les 8 moteurs n'atteignent ni supabase, ni réseau, ni stockage, ni `lesen/` ; aucun `.jsx` dans le lot ; aucun fichier hors du lot n'importe `v2/dossier`.

## Build

`VITE_SUPABASE_URL=https://example.invalid VITE_SUPABASE_ANON_KEY=x npm run build` : vert, **137 fichiers** sous `dist/assets` (≤ 140).
Le dist est **identique à l'octet** (`diff -rq` vide) à celui de `origin/reprise/v2-socle-1216` construit de la même façon dans un worktree : clé AUS = app identique.
Hôtes : 3 chaînes `*.supabase.co` et `josan-cockpit.de` sont présentes dans le dist, **déjà dans la base à l'identique** ; ce lot en ajoute **0**. `dist` supprimé ensuite. `src/legacy/App.jsx` : 22520 lignes, intouché.

## Clé

`concept:v2_dossier_1216` : AUS. Aucun écran n'importe le lot (vérifié par test), donc rien n'est lu ni affiché.
Décision : **pas de fiche `docs/schalter/` dans ce lot.** Ajouter une fiche régénère `src/modules/zwillingRegler/leitstand/fichenIndex.json` (scripts/zwilling-fichen-index.mjs), qui est embarqué dans le bundle : le dist ne serait plus identique à l'octet. La fiche se pose lorsque l'écran sera validé (R-D), par REPRISE à l'intégration.

## Données manquantes (aucune table créée)

1. **Version et moment de lecture des sources** : l'app ne fournit pas de numéro de version du Wochenplan, du Fuhrpark ou de l'Unterkunft. Les lecteurs les acceptent en paramètre (`version`, `gelesenAm`) et laissent `null` sinon.
2. **Panne / indisponibilité datée d'un véhicule** : non lue ici. Elle arrive comme signal (segmente) ou par R-C.
3. **Stock par lieu et par intervalle (Lager)** et **titulaire/suppléant daté (Büro)** : « nicht gelesen » (lot R-C).
4. **Identifiant d'incident commun** (`vorfallId`) : les faits du Zwilling n'en portent pas. Le regroupement se fait donc par cause + objet, et sinon il reste « zu bestätigen ».
5. **Équipe et divisibilité déclarées par type de prestation** (19.1) : absentes. Sans indication, la règle R-A s'applique : indivisible, l'équipe est l'engagement entier.
6. **maId manquant** dans des cellules du Wochenplan ou des Belegungen : la personne est classée « nicht zugeordnet » (Disposition / Unterkunft). Le poste reste tenu, mais il est à confirmer.
7. **Prix** (renfort, location, lit) : aucun n'est lu par ce lot, donc « nicht gemessen ». Les montants du ch. 09 ne servent que de données de test.

## Décisions prises

- **Kern fusionné.** J'ai fusionné `origin/reprise/v2-r-a-1216` dans ma branche (merge, pas de copie `vertrag.local.js`). J'importe `kern/zeit.js`, `kern/verdikt.js` et `kern/vertrag.js` sans les modifier.
- **Nuitées.** La sémantique native de l'Unterkunft est conservée : `bis` inclus (dernière nuit). Chaque nuit D devient une relation sur Nacht(D) du kern. Je n'ai pas appliqué la convention « départ exclu » du concept 7.8 sur les données natives, parce qu'elle décalerait d'une nuit les séjours déjà saisis. Elle s'applique aux séjours saisis à la manière du concept (côté R-C).
- **Fenêtre de lecture.** Elle vaut par défaut le segment du Bedarf. Un lit pris APRÈS la mission (ch. 9.1) n'entre dans le dossier que si l'appelant élargit la fenêtre : aucune nuit n'est déduite d'office.
- **Postes tenus par un nom seul.** Une personne sans identifiant devient un nœud distinct `person-unbestimmt:<poste>`. Le poste compte comme tenu mais reste « offen », donc « zu bestätigen » ; il n'est jamais fusionné avec un homonyme.
- **Libellé de fonction.** Les postes lus du Wochenplan portent le libellé natif du catalogue (« 100 SI »), comme `personalDerSchicht`.
- **Verdict « nicht_moeglich ».** Le dossier ne le prononce jamais seul : il faut une incompatibilité démontrée fournie par L2 (R-B / R-C). Sinon, ce qui manque reste « zu_bestaetigen ».
- **Exposition.** Une alerte active rend le dossier « zu_bestaetigen » (code EXPONIERT) avec les heures distinctes. Les alertes sans poste certain sont comptées à part et jamais ajoutées.
- **Gestes.** Les opérations ne sont que planifiées et tracées ; aucune porte n'est appelée. La paie est refusée à la planification. Geld, Lexoffice et fournisseurs externes passent toujours par un humain.
- **Pas de fiche de clé** (voir § Clé).

## Questions pour REPRISE / R-A–R-D (sans attendre de réponse)

- **R-A** : faut-il exposer `fnv64` comme API stable du kern ? Je l'utilise pour les ids `bz-`, `vf-`, `ent-`, `op-`.
- **R-A** : faut-il un `Verdikt.gruende.code` normalisé pour `BINDUNG_OFFEN`, `EXPONIERT` et `SIGNAL_OHNE_POSTEN`, que le dossier ajoute aujourd'hui en codes libres ?
- **R-B / R-C** : branchez vos verdicts L2 dans `einsatzDossier({ unmoeglich })` et vos relations (personnes admissibles, véhicules, lits, articles) dans `beziehungen`. Le dossier refait alors le contrôle aller-retour et l'exposition.
- **R-C** : confirmez la convention des nuitées (natif `bis` inclus ou concept départ exclu) pour que nos deux lectures comptent les mêmes nuits.
- **R-D** : la maquette « dossier » peut s'appuyer sur `einsatzDossier(...).posten[*].pfade` pour « Pourquoi ? » (5.2) et sur `expositionZusammenfassung().text` pour la phrase du ch. 6.7.
- **T-D** : `entscheidung.js` fournit les ids et la trace. Le contrôle d'admissibilité d'un geste (niveau, clé, droit) reste chez toi et peut lire `operationen[*].geste` et `nurMensch`.

Vague 1 livrée : V2 PRÊT T-A 03f89beea8 (ligne d'origine, conservée pour la trace).

---

# Vague 2 — L7 Exécution sous contrôle (16.12.2026)

Branche `reprise/v2-t-a-1216`. Commits : `2c74e41c7c` (lecture intégrale, keine-lohn, pureté REPRISE), `aabfac805a` (fusion r-a 8865ff3eb3), `55c6d09325` (fusion socle 6871e6ccc0), `77010015c6` (lecteurs corrigés), `e0b79cd91c` (L7), `c1c89c306d` (registre de lecture, renvois de ligne corrigés).
Clé `concept:v2_ausfuehrung_1216` livrée **AUS**. Aucun écran ne l'importe. Aucune UI, aucune table, **aucune migration** (rien à écrire : l'exécution passe par les portes existantes).

## 1. Reprise des correctifs de REPRISE
- **b4829f8781 (banc keine-lohn)** : `src/modules/v2/__tests__/keine-lohn.test.js` repris. Il a d'abord échoué sur trois lecteurs à moi : `lesen/wochenplan.js` importait `schichtenLesen`, qui passe par besetzung.js puis woche.js et lib/lohn.js ; `lesen/projekte.js` importait `einsatzProjektLos`, qui passe par projekte/logic.js ; `lesen/index.js` les importait tous deux.
  - **Correctif (77010015c6)** : les lecteurs n'importent plus rien de l'app. Ils reçoivent ce que l'app a déjà calculé :
    - `wochenplanLesen(lignes de schichtenLesen)`, forme wochenplan.js:213-218 ;
    - `projekteLesen([{engagementId, segment, ergebnis: einsatzProjektLos(...)}])`.
  - Logique inchangée, bancs réécrits avec des lignes fictives au format natif.
- **daa857c87a (pureté)** : `dossier/__tests__/reinheit.test.js` ne vérifie plus qu'aucun fichier **hors** `src/modules/v2/` n'importe `v2/dossier`. Les moteurs V2 peuvent s'importer entre eux.
- Fusion de r-a : `kern/` inchangé, aucune copie locale. `zeit/` et `l0` sont fusionnés mais pas utilisés par mon lot.

## 2. ADAPTATION pour L7

| Concept | Existant réutilisé | Ce que L7 ajoute |
|---|---|---|
| 14.6 portes, niveaux 1–5 | `lib/autopilot/autopilot.js` (règle clés + niveau) ; `autopilotRessourcen/inventar.js` (gestes et classes) | `tore.js` : l'ordre de vérification par opération (règle recopiée, inventaire **importé**) |
| Exécution idempotente | `autopilotRessourcen/ausfuehren.js` (main injectée, clientRequestId = clé, plafond 25, erreur isolée) | `ausfuehren.js` : même forme, plus « vérifier avant de répéter » (`nachsehen`) et le conflit `belegt` |
| Clé déterministe | `planer.js:13 sicher` | `operationsSchluessel` (vague 1) = clé de requête |
| 14.3 revérification | — (n'existait pas) | `vorpruefung.js` : versions, droits, disponibilités concurrentes, mandat |
| 14.4 partiel | `dossier/entscheidung.js` (vague 1 : ausfuehrungsStand, stornoPlanen) | `wiederaufnahme.js` : alternative, renoncement, « ce que l'annulation restaure » |
| 14.7 action ≠ résultat | `tauschAuto.js` (TAUSCH_AUTO_FREIGEGEBEN=false), `haende.js`/`planer.js` (FG), `geldAutopilot1214.js:38` | `wirkung.js` : quatre niveaux, tentatives à part, échange, covoiturage |

## 3. Tableau section → fichier → test

| Section du concept | Fichier | Test (fichier › cas) |
|---|---|---|
| 14.6 ordre de vérification | `ausfuehrung/tore.js` `torPruefen` | tore.test › « Ordre de vérification 14.6 » (7 cas) |
| 14.6 niveaux 1–5 (≤2 / 3 Ja / ≥4) | tore.js | tore.test › « niveaux : ≤ 2 propose, 3 attend un Ja pour CETTE version, ≥ 4 agit seul » |
| 14.6 client/irréversible : annonce + 24 Std. | tore.js | tore.test › « client ou irréversible … 24 Std. d'opposition, un Nein garde le geste humain » |
| 14.6 seulement les portes existantes | tore.js `gesteBeschreiben` | tore.test › « gestes existants seulement » ; « inventaire : mensch / netz / server » |
| 14.6 copie conforme du lecteur Autopilot | tore.js | tore.test › « Copie conforme … » (3 cas, comparaison au texte source) |
| R59 Lexoffice / geld / paie | tore.js | tore.test › « R59 » × niveaux 1, 2, 3, 4, 5 |
| 14.3 relire droits, versions, disponibilités | `ausfuehrung/vorpruefung.js` `vorAnwendung` | wirkung.test › « 14.3 / R19 » (3 cas) |
| 14.3 / 16.8 un changement qui modifie le choix invalide l'accord ; le libellé non | vorpruefung.js | wirkung.test › « simple changement de libellé … changement de personne » |
| R15 véhicule retiré → les dépendants tombent | vorpruefung.js + ausfuehren.js | ausfuehren.test › « R15 » |
| R16 double demande même ressource | ausfuehren.js (`belegt`) + vorpruefung.js (`belegt`) | ausfuehren.test › « Banc 2 » (2 cas) |
| 14.3 / R18 réponse perdue | ausfuehren.js (`nachsehen`) | ausfuehren.test › « Banc 3 » (2 cas) |
| 14.4 / R17 voiture confirmée puis lit refusé | `ausfuehrung/wiederaufnahme.js` + ausfuehren.js | ausfuehren.test › « Banc 1 » |
| 14.4 annulation = nouvelle opération | wiederaufnahme.js `verzichten` → `stornoPlanen` | ausfuehren.test › Banc 1 (storno:fahrzeug-c) |
| R33 clé AUS / source non relue | ausfuehren.js | ausfuehren.test › « R33 » (2 cas) |
| R20 reprise sur un autre poste | ausfuehren.js (dossier sérialisable) | ausfuehren.test › « R20 » |
| 14.7 / 12.3 quatre niveaux, R21 | `ausfuehrung/wirkung.js` | wirkung.test › « 14.7 » (4 cas, dont 12/10/9/6/4) |
| R56 deux relances | wirkung.js `verfolgung` | wirkung.test › « R56 » |
| R57 échange accepté non inscrit | wirkung.js `tauschStand` | wirkung.test › « R57 » |
| R58 covoiturage | wirkung.js `fgStand` | wirkung.test › « R58 » |
| CONTRAT §1 pureté, aucune UI | les 6 moteurs | ausfuehrung/reinheit.test (8 cas) ; keine-lohn.test |

## 4. Bancs exigés : attendu = obtenu

Données fictives : porte métier simulée en mémoire (`__tests__/_bank.js`), idempotente par clé et exclusive par ressource.

| Banc | Attendu | Obtenu |
|---|---|---|
| Voiture confirmée puis lit refusé | voiture gardée ; suite dépendante suspendue ; alternative (Suchlinks, aucune réservation par Josan) ou renoncement = annulation, nouvelle opération ; pas de seconde demande voiture | `teilweise` ; behalten = [voiture] ; ausgesetzt = [nachfassen] ; alternative « Suchlinks » ; `storno:fahrzeug-c` zustimmungspflichtig ; la porte appelée **1** fois, **1** effet |
| Double demande même ressource | une seule réservation ; la seconde décision reçoit un conflit expliqué | 1ʳᵉ `bestaetigt`, 2ᵉ `konflikt` (KONFLIKT : Ressource schon belegt) ; 1 effet ; si la relecture voit la réservation, la 2ᵉ ne part même pas (`neu_freigeben`) |
| Réponse perdue | jamais renvoyée à l'aveugle ; on relit, on confirme | 1ᵉʳ passage `ohne_antwort` ; 2ᵉ passage `nachsehen` → « da » → `bestaetigt_nachgesehen` ; porte appelée **1** fois. Absente → renvoi avec la **même** clé ; incertaine → `unklar`, aucun appel |

## 5. Tests, build
- `TZ=UTC npx vitest run --maxWorkers=2 src/modules/v2` : **14 fichiers, 234/234** (keine-lohn compris). `TZ=Europe/Berlin` : **14 fichiers, 234/234**. Sous-ensemble `src/modules/v2/ausfuehrung` : 4 fichiers, 41/41.
- Build `VITE_SUPABASE_URL=https://example.invalid VITE_SUPABASE_ANON_KEY=x npm run build` sur e0b79cd91c :
  - 137 fichiers dans dist/assets (≤ 140) ;
  - `diff -rq` avec le build de `origin/reprise/v2-socle-1216` : **IDENTIQUE** ;
  - 0 hôte de prod ajouté (les 2 hôtes supabase présents existent déjà au socle) ;
  - `dist` supprimé ensuite.
  - Le commit c1c89c306d ne touche que des commentaires de fichiers V2 non intégrés au build, plus le registre.
- `src/legacy/App.jsx` : 22520 lignes, intouché. AssistentFrage.jsx intouché.

## 6. Décisions (sans question)
1. **La règle des clés et des niveaux est recopiée, pas importée.** `lib/autopilot/autopilot.js:44` importe supabase en dynamique, une chaîne réseau et paie. Un banc compare mot pour mot les constantes recopiées au texte source, ce qui fait échouer le test en cas de divergence.
2. **Aucun nouveau geste.** Sont admis l'inventaire des ressources et `WEITERE_GESTEN` (tausch_umsetzen, dokument_anfordern, sicherheitsrisiko_melden, lexoffice_freigabe, aufgabe), chacun cité à sa source. Tout autre geste est `verboten`.
3. **Protections d'abord, à tout niveau** : paie → verboten ; Lexoffice et geld → mensch (`autopilot:geld_1214` reste aus) ; fournisseur externe → mensch (aucune écriture chez lui) ; `tausch_umsetzen` → mensch (TAUSCH_AUTO_FREIGEGEBEN=false).
4. **`auto_24h` passe par annonce + 24 Std.** L'exécuteur existant ne l'exécute jamais (`nicht_sofort`, faute de file). En V2, l'annonce et le « Nein » sont portés par le dossier (`freigaben[op].ankuendigung`, injecté).
5. **Rien ne part sans `vorAnwendung`** faite juste avant. Une source non relue bloque tout (`gesperrt`). Un prix dans le mandat garde l'accord ; un dépassement, une date, une personne, un repli, une disponibilité, un droit ou une quantité l'invalident, pour l'opération et ses dépendantes.
6. **Une exception de la porte vaut « réponse perdue »**, jamais un échec affirmé. Le passage suivant demande d'abord `nachsehen` ; même clé AUS, cette vérification reste permise (R33).
7. **Mains indexées par `op.geste`.** L'exécuteur existant les indexe par `geste.art`. L'appelant fait la correspondance quand il câble.
8. **Gain attribué seulement au niveau « ergebnis_geprueft »**, sinon `null` (« nicht gemessen »).
9. **Migration : aucune, rien n'est nécessaire.**

## 7. Lecture intégrale

Les lignes de paie sont exclues et n'ont pas été ouvertes : lohn*, lohnsaetze, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx, ainsi que src/lib/woche.js.

Périmètre de lecture :
- `src/modules/v2/dossier`
- `src/modules/v2/ausfuehrung`
- `src/modules/v2/kern/index.js`
- `src/modules/v2/kern/verdikt.js`
- `src/modules/v2/kern/vertrag.js`
- `src/modules/v2/kern/zeit.js`
- `src/lib/autopilot/autopilot.js`
- `src/lib/schalterKarte.js`
- `src/modules/autopilotRessourcen/ausfuehren.js`
- `src/modules/autopilotRessourcen/haende.js`
- `src/modules/autopilotRessourcen/inventar.js`
- `src/modules/autopilotRessourcen/planer.js`
- `src/modules/autopilotRessourcen/schalter.js`
- `src/modules/autopilotPlanung/schalter.js`
- `src/modules/autopilotPlanung/tauschAuto.js`
- `src/modules/verwaltung/autopilot/schalter.js`
- `src/modules/verwaltung/autopilot/sicherheit.js`
- `src/modules/verwaltung/autopilot/dokumentAnfordernAuto.js`
- `src/modules/kraftstoff/geldAutopilot1214.js`
- `src/modules/zwillingZustand/objektSchluessel1213.js`
- `src/modules/projekte/einsatzProjekt.js`
- `src/modules/projektierung/wochenplan.js`
- `src/modules/projektierung/besetzung.js`

Constats issus de la relecture :
- Cinq renvois de ligne erronés dans mes en-têtes, corrigés dans c1c89c306d :
  - tore.js → dokumentAnfordernAuto.js:6-11/26-28, sicherheit.js:25-30, geldAutopilot1214.js:38 ;
  - entscheidung.js → planer.js:13/43 ;
  - wirkung.js → planer.js:31-51.
- La V2 ignore `zweitfunktion` (personalDerSchicht), comme le fait le compte de l'app.
- `lesen/index.js` ne remonte pas `ohneProjekt`.

Commande et sortie :

```
$ node scripts/lecture/registre-pruefen.mjs docs/v2-1216/rapports/registre-T-A.json src/modules/v2/dossier src/modules/v2/ausfuehrung src/modules/v2/kern/index.js src/modules/v2/kern/verdikt.js src/modules/v2/kern/vertrag.js src/modules/v2/kern/zeit.js src/lib/autopilot/autopilot.js src/lib/schalterKarte.js src/modules/autopilotRessourcen/ausfuehren.js src/modules/autopilotRessourcen/haende.js src/modules/autopilotRessourcen/inventar.js src/modules/autopilotRessourcen/planer.js src/modules/autopilotRessourcen/schalter.js src/modules/autopilotPlanung/schalter.js src/modules/autopilotPlanung/tauschAuto.js src/modules/verwaltung/autopilot/schalter.js src/modules/verwaltung/autopilot/sicherheit.js src/modules/verwaltung/autopilot/dokumentAnfordernAuto.js src/modules/kraftstoff/geldAutopilot1214.js src/modules/zwillingZustand/objektSchluessel1213.js src/modules/projekte/einsatzProjekt.js src/modules/projektierung/wochenplan.js src/modules/projektierung/besetzung.js
périmètre : 50 fichiers, 4631 lignes ; registre : 50 fichiers
LECTURE INTÉGRALE PROUVÉE
```

V2 PRÊT T-A vague 2 c1c89c306d

## Rejeu C9 (17.12.2026)

Les commits de la vague 2 cités plus haut n'ont jamais été poussés. Ils ont été rejoués depuis `reprise/recup-historique-1217` (actions.jsonl, dans l'ordre), sur la base `d42b7099bc`. Correspondance :

| Perdu | Rejoué |
|---|---|
| 2c74e41c7c | 74104d7962 |
| aabfac805a (fusion r-a) | 4ba336756b |
| 55c6d09325 (fusion socle) | ea53e23110 |
| 77010015c6 | 2dbe849905 |
| e0b79cd91c | 2d65e860db |
| c1c89c306d | 93f12f389a |
| c5e14d07fe (rapport) | 148c6df1f5 |

Vérifié au rejeu : fusions sans conflit ; bancs `src/modules/v2` 234/234 en UTC et à Berlin ; registre : 50 fichiers, 4631 lignes, LECTURE INTÉGRALE PROUVÉE.
