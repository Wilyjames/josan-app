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

V2 PRÊT T-A 03f89beea8
