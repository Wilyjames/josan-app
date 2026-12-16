# V2 · ADAPTATION GLOBALE du concept à l'app d'aujourd'hui (R-A, 16.12.2026)

Base lue : `reprise/v2-socle-1216` @ 691b4d58fe (= prod 2579066cd7 + docs V2).
Concept lu en entier : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md`, 1800 lignes sur 1800, par tranches de 200.
Règles déjà tranchées : CONTRAT §0. Ce document les applique chapitre par chapitre. Les 7 autres agents s'y réfèrent.

Lecture des colonnes : **Concept** = ce que demande le chapitre · **App** = ce qui existe vraiment (fichier:ligne, `git grep`) · **On fait** = décision V2 et lot propriétaire.

## 0. Constat général, à connaître avant tout

1. **Les six limites du concept (ch. 03.3) ont DÉJÀ chacune un correctif sous clé, posé le 15.12 après la revue externe.** Livrés AUS dans le code, ils sont **AN en prod** (carte de prod du 16.12 à 00:37Z, relevée par REPRISE) : `machbarkeit_paar_1215`, `neue_baustelle_paar_1215`, `stunden_einmal_1215`, `wirkung_datum_1215`, ainsi que `pruefen_statt_verlust_1215`. Seul `hotfix:entlasten_1215` est aus, et le reste (allègement annulé par la Chefin). **L'état de prod est donc « correctif actif »** ; les bancs AUS ne servent qu'à prouver le défaut d'origine.

   | Limite | Correctif existant (AN en prod, AUS par défaut dans le code) | Fiche |
   |---|---|---|
   | 1 · agent compté deux fois | `hotfix:machbarkeit_paar_1215` — `src/lib/zwilling/paar1215.js`, appelé par `einsatzsteuerung/wochePruefen.js:140,144` | `docs/schalter/hotfix-machbarkeit-paar-1215.md` |
   | 2 · jours dispersés | `hotfix:neue_baustelle_paar_1215` — `zwillingRegler/q2/neueBaustellePaar.js:15`, appelé à `q2/neueBaustelle.js:64` | `hotfix-neue-baustelle-paar-1215.md` |
   | 3 · une nuit valide le séjour | `hotfix:machbarkeit_paar_1215` (`buchungDeckt`, `unterkunftNaechte`) — `lib/zwilling/machbarkeit.js:534` | idem 1 |
   | 4 · 8 h deviennent 16 | `hotfix:stunden_einmal_1215` — `zwillingRegler/leitstand/stundenEinmal.js`, branché à `stundenKette.js:311`, `leitstand/ausnahmen.js:103,106` | `hotfix-stunden-einmal-1215.md` |
   | 5 · semaines manquantes | `hotfix:wirkung_datum_1215` — `zwillingRegler/q6/wirkungDatum.js:21`, branché à `q6/wirkung.js:34`, `leitstand/kette.js:323` | `hotfix-wirkung-datum-1215.md` |
   | 6 · double stock | `hotfix:machbarkeit_paar_1215` (`materialGruppieren`) — `lib/zwilling/machbarkeit.js:571` | idem 1 |

   Conséquence : **la V2 ne réécrit pas ces correctifs**. L0 (R-A) reproduit les six essais en tests, montre la ligne d'origine (clé AUS : défaut d'origine seulement ; en prod la clé est AN) et fournit, dans `v2/l0`, la règle commune au format du contrat (segments, nuits, stock par lieu×intervalle, jointure par semaine) qui donne le verdict exigé par le concept. Les lots V2 (R-B, R-C) consomment `kern` + `l0` ; les hotfix 1215 restent les correctifs des écrans actuels.
2. **Le temps.** Il n'existe aucun type « segment [von, bis) en minutes epoch » commun. Chaque module a sa lecture (`lib/arbzg.js:122` `nachtMinutenImDienst`, `lib/schichtSpuren.js:30`, `lib/hotfixRundUmDieUhr1215.js:24`, `lib/hotfixRuheWochengrenze1215.js` pour Berlin). → `src/modules/v2/kern/zeit.js` (R-A) est la seule horloge V2 ; il calcule Berlin par `Intl` (résultat identique en TZ=UTC et Europe/Berlin).
3. **Les prix existants** (règle CONTRAT §0 « coûts ») :
   - Lit : `kostenEuro` / `naechte` d'une décision `state:unterkunft_entscheidungen` → `preisProNachtAus` (`unterkunft/erfahrung.js:38`).
   - Renfort externe : `auftrag.fremdPreise` {code → € je Schicht}, saisi dans la demande Machbarkeit (`lib/zwilling/machbarkeit.js:316,716`) ; ce n'est pas une table, il n'existe que si la demande le porte.
   - Logement fixe : `kostenMonat` des maisons (fuhrpark/unterkunft, ex. `fuhrpark/__tests__/n1065f-fuhrpark-lot2.test.js:41`).
   - **Location de véhicule : aucun prix dans l'app** → « nicht gemessen ».
   - Les 320 €, 400 €, 90 €, 55 €, 70 € du ch. 09 sont des chiffres fictifs du concept : **jamais affichés dans l'app**. Ils ne servent qu'en tests, comme données fictives injectées.
4. **Logement externe** : `externeSuche` (`unterkunft/ukBedarf.js:110`) reste éteinte. Manque de lit → tâche de recherche avec `suchLinks` (`unterkunft/entscheidung.js:772`) et `suchFiche` (`:789`), verdict `zu_bestaetigen`.
5. **Exécution** : seuls les domaines `autopilot:<code>_1214` de `lib/autopilot/autopilot.js:12-13` (`netz, plan, terrain, ln, geld, res, verw, komm`) existent. `geld` reste aus ; la paie n'est pas un domaine et n'est jamais lue.

## 1. Les 20 chapitres

### Ch. 01 · La promesse (engagement de service, 5 questions, 4 décisions)
| Concept | App | On fait |
|---|---|---|
| Unité « engagement de service » = résultat sur un chantier × plage × fonctions indispensables | Pas d'objet « engagement ». Le plus proche : la Schicht du Wochenplan (clé `b:<baustelle>|tag|…`, `projektierung/besetzungVorschlag.js:33` `schichtOrtAus`) et le projet (`projekte/einsatzProjekt.js:29-54`) | `kern/vertrag.js` définit `Bedarf { engagementId, baustelle, segment, posten }`. `engagementId` = clé native de la Schicht/du bloc, jamais un nouvel id en base (R-A). |
| 5 questions du premier écran | Lage (`zwillingRegler/leitstand/kette.js:294` `ketteVoll`), Machbarkeit, Vergleich | Réponses au format `Verdikt` ; écrans : maquette R-D d'abord. |
| Parcours inaugural « nouveau chantier + 2 indisponibilités + panne + lit manquant » | Aucun scénario combiné de ce type ; simulateur mixte partiel `leitstand/simulator.js:29-35` | Tests fictifs ch. 09 dans R-B/R-C/T-B ; aucune donnée réelle. |

### Ch. 02 · Ce que montrent les écrans
| Concept | App | On fait |
|---|---|---|
| Lage « 69 Std. zu prüfen » au lieu d'une perte | Déjà sous `hotfix:pruefen_statt_verlust_1215` (`lib/hotfixPruefenStattVerlust1215.js`, fiche `hotfix-pruefen-statt-verlust-1215.md`) | Réutilisé tel quel. L0 fournit l'état de lecture `nicht gemessen` pour les maillons sans mesure. |
| « 43 von 176 Berichtstagen » | `tagesbericht/digzwLage.js` | Hors V2 (pas de recalcul). |
| Carburant « 0,00 € » avec sept montants absents | Kraftstoff ; correctif `hotfix:lesbar_1215` (`lib/hotfixLesbar1215.js`) | L0 : `messwert(null)` → « nicht gemessen », jamais 0 (`v2/l0/messung.js`). |
| −53 Deckung et « 6 offen · machbar » coexistent | `lib/bedarfsprognose.js` (fonction × jour), `wochePruefen.js:99-148` (bloc par bloc) | Limite 1 reproduite (L0) ; affectation commune = R-B. |

### Ch. 03 · Le socle et ses limites (12 capacités, 5 raisons, 6 essais)
| Concept | App | On fait |
|---|---|---|
| A · mêmes ressources dans plusieurs réponses locales | `wochePruefen.js:101` appelle `machbarkeit()` par poste (`:127-142`) ; candidats par bloc `machbarkeit.js:511` | Essai a (L0). Correctif existant, AN en prod : `wocheGemeinsam` (`paar1215.js`). V2 : R-B. |
| B · stock de journées libres ≠ équipe simultanée | `q2/neueBaustelle.js:25-46` `freieTage` ; `:65` `deckbar = Math.min(schichten, frei)` | Essai b (L0). Correctif `teamFenster`, AN en prod. |
| C · une réservation qui chevauche valide le séjour | `machbarkeit.js:612-615` (filtre chevauchement), `:616` `gebucht = passend.find(...)`, `:620` statut `GEDECKT` | Essai c (L0). V2 lits par nuit : R-C. |
| D · score d'action ≠ gain mesuré | `q1Konzept/wirkung.js:41` `katalogWirkung` | T-B (gain marginal par rejeu, pas de score). |
| E · début d'action ≠ résultat | `q1Konzept/regelschleife.js:21` `besterHebel`, `statistik/entscheidungen.js` | T-D (mémoire). |
| Six essais | voir §0 et §2 ci-dessous | **R-A L0** : six bancs ; clé AUS = défaut d'origine prouvé (pas l'état de prod, qui a le correctif actif) ; V2 = verdict exigé. |
| Deux essais historiques R04 (repos dimanche–lundi), R07 (62 nuits / 90) | R04 : `hotfix:ruhe_wochengrenze_1215` (`lib/hotfixRuheWochengrenze1215.js`) ; R07 : `machbarkeit.js:208-211` `auftragNaechte` (borne `gekuerzt`) | Non rejoués par R-A (repos = R-B ; nuits = R-C). Noté pour REPRISE. |

### Ch. 04 · Ce qui est intégré
| Concept | App | On fait |
|---|---|---|
| Clé principale `zwilling:autopilot_1214` + domaines | `lib/autopilot/autopilot.js:12-17` | T-D lit seulement. |
| Échange : accord ≠ inscription | `autopilotPlanung/tauschAuto.js:27` `tauschAutoBereit` | T-D : état « accepté · à inscrire » en lecture. |
| Clé de requête déterministe ressources | `autopilotRessourcen/planer.js:31` | T-A réutilise l'idée pour `Verdikt.id` ; R-A : `kern/verdikt.js` `stabileId`. |
| Lexoffice jamais automatique | migration `20261214160200_geld_lexoffice_nie_automatisch.sql` | Intouché. `autopilot:geld_1214` reste aus. |
| `hotfix:abdeckung_1214` (preuve valable / incertain / expiré) | `lib/hotfixAbdeckung1214.js`, importé `machbarkeit.js:80` | R-B garde les trois états ; « incertain » → `zu_bestaetigen`, jamais `bereit`. |
| Registre « documenté → codé → intégré → testé → activé → observé » | Fiches `docs/schalter/*.md` | Chaque lot V2 a sa fiche ; clés `concept:v2_<lot>_1216`, AUS. |

### Ch. 05 · Les objets et leurs dépendances
| Concept | App | On fait |
|---|---|---|
| 13 objets (entreprise … décision) | Pas de modèle commun ; chaque module a ses tables `state:*` | Pas de table nouvelle. `kern/vertrag.js` : 5 formes (Segment, Bedarf, Ressource, Zuteilung, Verdikt) ; les objets restent dans leurs modules. |
| Relation datée (début, fin, source, version, état) | `zwillingZustand/zustand.js:16`, faits `zwilling_fakten` | T-A : liens datés dans `v2/dossier`, en mémoire. |
| Identité, copie ≠ original, homonymes jamais fusionnés | Clés natives (Schicht, projet) | `Verdikt.id` = hash(engagementId|segment|domaine) (R-A). Fusion par nom interdite (R11). |
| Trois états de travail (réel / hypothèse / décision) | Simulateur = copie (`simulator.js:45` `serverEingaben`) | `Verdikt.kopie: true` toujours hors L7 (R-A). |

### Ch. 06 · La vérité des chiffres
| Concept | App | On fait |
|---|---|---|
| 7 maillons, unités d'origine jamais additionnées | `leitstand/kette.js` `GLIEDER`, `kettePremium/wahrheit.js:69` | L0 `einheit` : une valeur porte son unité ; addition refusée entre unités différentes (`v2/l0/messung.js`). |
| Mesurée / estimée / prévue / simulée / inconnue | `wahrheit.js` (états de mesure), `istSchaetzung` (`kette.js:304`) | L0 `messwert({ art })` avec art ∈ gemessen, geschaetzt, prognose, simuliert, nicht_gemessen. |
| Qualité de lecture (fraîche, périmée, contradictoire, non autorisée) | Pas d'état commun | L0 `quelle(name, zustand)` : gelesen, teilweise, nicht gelesen, veraltet, widerspruch, nicht erlaubt. Le kern n'expose au Verdikt que `gelesen`/`nicht gelesen` (CONTRAT §2) ; « teilweise / veraltet / widerspruch » comptent comme `nicht gelesen` pour la règle 1. |
| Exposition unique (union des segments) | `stundenKette.js:291-311` (déduplication par condition), `ausnahmen.js:101-106` (somme des conditions) ; correctif `stundenEinmal.js` (AN en prod) | Essai d (L0) ; `kern/zeit.js` `vereinigung`, `v2/l0/stunden.js` `stundenEinmal`. |
| Gain marginal, gain combiné | Aucun | T-B (rejeu avant/après). |
| Dénominateur nul : « sans objet » vs « inconnu » | Pas commun | L0 `anteil(z, n)` → `{ zustand: "ohne_bezug" | "nicht_gemessen" | "gemessen" }`. |

### Ch. 07 · Le moteur de faisabilité globale
| Concept | App | On fait |
|---|---|---|
| Intervalles [début, fin) | Minutes locales par jour (`arbzg.js:122`), pas d'instants | `kern/zeit.js` : `segment(von, bis)` en minutes epoch, [von, bis). |
| Affectation commune toutes fonctions, retour arrière | `machbarkeit.js:387-511` par bloc ; `paar1215.js` couplage glouton (AN en prod) | R-B (`v2/personal`). |
| Logement nuit par nuit, nuitées-personnes | `unterkunft/logic.js:192` `hausKonflikte` ; `verhalten/unterkunftZwilling.js:26` | R-C (`v2/ressourcen`), `kern/zeit.js` `nacht(D)`, `naechteZwischen`. |
| Stock par article, lieu, intervalle | `material/logic.js:312` `materialVerlauf`, `machbarkeit.js:566-598` | R-C ; L0 fournit `bestandEinmal` (stock compté une fois). |
| Mobilité (conducteur, places) | `verhalten/fahrgemeinschaftZwilling.js:25` | R-C. |
| Une donnée obligatoire absente interdit « prêt » | Pas de règle commune | `kern/verdikt.js` : `bereit` interdit si une source est `nicht gelesen` (règle 1). |

### Ch. 08 · Le jumeau inversé et la résilience
| Concept | App | On fait |
|---|---|---|
| Mandat, objectif, engagements protégés, variantes | Aucun moteur inverse | T-B (`v2/ziel`), coûts seulement si prix existant (§0.3). |
| Fragilité : retrait, point unique, marge de temps | `leitstand/simulator.js:29` « Personal fällt aus » | T-C (`v2/resilienz`). |
| Dernier instant utile | Aucun | T-C, avec `kern/zeit.js`. |
| Niveau stratégique 30/90 jours | `conceptReste/vorplan.js:30` (pré-plan 4 semaines) | Hors V2 première vague ; noté. |

### Ch. 09 · Une crise complète
| Concept | App | On fait |
|---|---|---|
| A, B, C, R, SI, S1, S2, E-A/E-B, V-R/V-L, lits | Fictif. L'app n'a ni « renfort externe » réservable, ni location de véhicule, ni API logement | Rejoué en **tests fictifs** (R-B, R-C, T-B, T-C). |
| Coûts 320/465/545 € | Prix renfort : seulement `auftrag.fremdPreise` (`machbarkeit.js:716`) ; location : aucun ; lit : `preisProNachtAus` | Dans l'app : montant seulement si le prix est lu ; sinon « nicht gemessen ». Les tests injectent les prix fictifs comme données de test. |
| Chronologie 16 h 00 → mardi | Pas de dossier | T-A / T-D en mémoire. Aucun envoi. |

### Ch. 10 · Les écrans et les gestes
| Concept | App | On fait |
|---|---|---|
| Lage / Digitaler Zwilling / Mein Zwilling / Zwilling-Steuerung | Écrans existants (Leitstand, `tagesbericht/digzwLage.js`, `q2/meinZwillingProfil.js`, `selbst/selbst.js:45`) | **Aucune UI avant validation de la maquette (R-D).** |
| Libellés allemands proposés | Partiellement déjà sous hotfix 1215 (`pruefen_statt_verlust`, `stunden_einmal`) | R-D reprend ; « Std. », « nicht gemessen », « du ». |
| Bandeau « Simulation · keine Änderungen am Einsatzplan » | — | R-D. |

### Ch. 11 · Les quinze profils
| Concept | App | On fait |
|---|---|---|
| Fonctions de bureau, titulaires, suppléance, 4 listes | Scénario `vertretung` serveur (`simulator.js:31`, `reglerPremium/SzenarienPremium.jsx:111`) | R-C (bureau : titulaire/suppléant) en lecture. Lohnbuchhaltung : jamais lue. |
| Une responsabilité par résultat | `Netz`, `Abläufe` | T-A. |

### Ch. 12 · La propagation
| Concept | App | On fait |
|---|---|---|
| 17 événements sources, un dossier par incident | `q2rest/impaktFolgen.js:34`, assistants, `zwilling_fakten` | T-A (dossier, liens aller-retour). |
| Heures sur l'union quand deux incidents touchent une vacation | `stundenEinmal.js` (AN en prod) | `kern/zeit.js` `vereinigung` ; règle 4 du verdict. |
| Notifications dédupliquées | Rappels Autopilot `komm` | Hors V2 (L7 limité aux gestes existants). |

### Ch. 13 · Le temps et la qualité des données
| Concept | App | On fait |
|---|---|---|
| Quatre dates d'un fait | Partiel (`stundenAbgleich.js:21`) | T-D. |
| Nuits, changement d'heure | `hotfixRuheWochengrenze1215.js` (AUS) | `kern/zeit.js` : `nacht(D)`, `tagesStuecke` en Europe/Berlin, tests 29.03.2026 et 25.10.2026. |
| États de source (lue, partielle, non lue, périmée, contradictoire, non autorisée) | Pas commun | L0 `quelle()` ; kern règle 1. |
| Prévision juste (96 / 90 / 82 ; écarts non additionnés) | `leitstand/lernen.js:40`, `q2/wocheNachspielen.js:19` | L0 `abweichungen()` : trois écarts étiquetés, jamais sommés (R55). |
| Semaine suivante illisible | Vergleich (`reglerPremium/VergleichPremium.jsx`) | Lecteurs V2 : source `nicht gelesen` → `zu_bestaetigen`. |

### Ch. 14 · Décision, exécution, Autopilot
| Concept | App | On fait |
|---|---|---|
| Dossier de décision, cycle de vie | `statistik/entscheidungen.js` (registre économique) | T-A ids ; T-D mémoire. |
| Niveaux 1-5, `zwilling:autopilot_1214`, domaines | `lib/autopilot/autopilot.js:12-17`, `stufe5/stand.js:11` | T-D : contrôle d'admissibilité **en lecture seule**. Aucune exécution. |
| 661 / 104 / 765 | `selbst/selbst.js:45` `vorschauSatz` | Lu, pas recalculé. |
| Lexoffice et paie | Migration lexoffice ; `lohn*` | Intouchés, non lus. |

### Ch. 15 · Apprentissage et Josan-Assistent
| Concept | App | On fait |
|---|---|---|
| Alignement Q6 par semaine | `kette.js:311-323` `anteileAusHistorie` (sans lundi), `q6/wirkung.js:26` `reihe` (filtre indépendant) + `:18,:43` `slice(-n)` ; correctif `wirkungDatum.js` (AN en prod) | Essai e (L0) ; `v2/l0/wochen.js` `wochenPaare` (jointure par lundi ISO + année). |
| Fiche de leçon, effet ≠ cause | `leitstand/lernen.js` | T-D. |
| Assistent | `AssistentFrage.jsx` | **Aucune ligne ajoutée** (CONTRAT §3). Hors V2. |

### Ch. 16 · Architecture de transition
| Concept | App | On fait |
|---|---|---|
| Adaptateurs de lecture + calculs purs | Modules métiers | `v2/<lot>/` moteurs purs ; `v2/<lot>/lesen/` lecteurs. Test transitif « pas de supabase » dans le kern (R-A), à copier par chaque lot. |
| Résultat tardif ignoré, id de calcul | — | `Verdikt.id` stable (R-A). |
| Interrupteurs, désactivation vérifiée | `data/backendFlag.js` `schalterAn` | Clés `concept:v2_<lot>_1216`, AUS ; AUS = app identique à l'octet (aucun import des modules V2 depuis l'app). |

### Ch. 17 · Les lots
| Lot | Propriétaire V2 | Adaptation |
|---|---|---|
| L0 mesures fiables | R-A (`v2/kern`, `v2/l0`) | Six essais reproduits ; règles communes. |
| L1 dépendances | R-B (personnel), T-A (dossier) | — |
| L2 faisabilité | R-B, R-C | — |
| L3 parcours | R-D | Maquette d'abord. |
| L4 objectif | T-B | Coût seulement si prix existant. |
| L5 résilience | T-C | — |
| L6 mémoire | T-D | — |
| L7 autonomie | T-D lecture seule | Seulement les gestes `autopilot:<code>_1214` existants. |

### Ch. 18 · La recette (R01–R60)
| Concept | App | On fait |
|---|---|---|
| 60 cas | Bancs existants des hotfix 1215 couvrent R04, R05, R37–R48, R51, R56 en partie | L0 (R-A) couvre : R10, R44, R45 (heures distinctes), R40 (jours dispersés), R42 (nuits), R46–R47 (semaines), R48 (stock), R54–R55 (montants absents, écarts), R05 (changement d'heure, kern). Les autres cas par lot (tableau 18.5). |

### Ch. 19 · Arbitrages et glossaire
| Concept | App | On fait |
|---|---|---|
| Services indivisibles par type | Pas de règle par type | Par défaut **indivisible** (règle 2 du contrat). Une équipe fractionnable doit le dire (`Bedarf.teilbar === true`). Décision R-A, à valider par REPRISE. |
| Âge maximal d'une donnée | Aucune règle | Non fixé par V2 : la source le dit (`veraltet`), sinon `gelesen`. |

### Ch. 20 · Références
| Concept | App | On fait |
|---|---|---|
| S01–S60, T01–T16, N01–N31 (révision e81c9f001b) | **Tous les fichiers cités existent dans la base** (vérifié un par un) ; les lignes ont bougé (hotfix 1215 greffés sur les mêmes lignes). | Les agents citent les lignes de la base `691b4d58fe`, jamais celles du concept. |

## 2. Les six essais : où la limite naît (base 691b4d58fe, clés forcées AUS dans le banc — en prod elles sont AN, correctif actif)

| Essai | Origine dans le code | Banc L0 |
|---|---|---|
| a · agent compté deux fois | `einsatzsteuerung/wochePruefen.js:127-142` : une boucle par poste, chaque appel `machbarkeit()` (`:101`) repart de tous les candidats ; `lib/zwilling/machbarkeit.js:511` les compte `mobilisierbar` par bloc, sans mémoire des autres blocs | `v2/l0/__tests__/sechs-versuche.test.js` (a) |
| b · jours dispersés | `zwillingRegler/q2/neueBaustelle.js:40-43` somme des jours libres par personne ; `:65` `deckbar = Math.min(schichten, frei)` | (b), appelle `freieTage` réel |
| c · une nuit valide un séjour | `lib/zwilling/machbarkeit.js:612-615` filtre « chevauche » (`von <= bis && bis >= von`) ; `:616` `gebucht = passend.find(...)` ; `:620` `GEDECKT` « Unterkunft gebucht » | (c), appelle `machbarkeit()` réel si lisible, sinon la règle de chevauchement extraite |
| d · 8 h → 16 h | `zwillingRegler/stundenKette.js:307` dédoublonne DANS une condition ; `leitstand/ausnahmen.js:103` additionne ENTRE conditions | (d), appelle `zustandKacheln` réel |
| e · semaines manquantes | `leitstand/kette.js:311-323` séries sans lundi ; `q6/wirkung.js:26` filtre indépendant + `:18,:43` alignement par la fin | (e), appelle `korrelation`/`wirkungGemessen` réels |
| f · double stock | `projekte/eingabe.js:25-39` deux lignes « Funkgerät: 2 » restent deux ; `lib/zwilling/machbarkeit.js:571-590` chaque ligne lit le même `nutzbar` | (f), appelle `sollMaterialAusText` réel |

## 3. Données absentes (aucune migration demandée, liste pour REPRISE)

- Prix d'une location de véhicule : aucune table → « nicht gemessen ».
- Prix d'un renfort externe hors `auftrag.fremdPreise` : aucune table → « nicht gemessen ».
- Caractère indivisible/fractionnable d'un service : aucune colonne → indivisible par défaut.
- Instant absolu d'une Schicht : l'app stocke jour + heures locales ; la V2 calcule l'instant en Europe/Berlin (`kern/zeit.js` `berlinMinuten`).
- Semaine ISO des mesures historiques : `zwilling_kette_woche.montag` existe (lundi) → suffisant pour la jointure (pas de migration).

## 4. Règles que tous les lots appliquent (rappel court)

- Importer `src/modules/v2/kern/` (ne pas le modifier) ; sinon copie `vertrag.local.js` puis alignement.
- `bereit` jamais si une source obligatoire est `nicht gelesen` (`kern/verdikt.js` le refuse en levant une erreur).
- Textes en allemand, « du », « Std. », « nicht gemessen » / « nicht gelesen », jamais un faux 0.
- Aucun nom réel, aucun montant inventé, aucune écriture.

## 5. Arbitrages du ch. 19.1, tranchés (R-A, vague 2)

Constantes dans `src/modules/v2/zeit/glossar.js` (`ARBITRAGE`), appliquées par le code V2 et testées (`zeit/__tests__/zeit.test.js`, §19).

| Question (19.1) | Décision V2 | Où le code l'applique |
|---|---|---|
| Quelle source établit une commande ferme ? | Référence client ou besoin explicitement confirmé ; une quantité déduite du plan porte « Basis Plan » | `zeit/zahlen.js` `bedarfsDeckung` |
| Quels services sont indivisibles ? | Tous, sauf `teilbar: true` explicite dans le Bedarf | `l0/regeln.js` `stundenEinmal`, `l0/verdikte.js` `personalVerdikt` |
| Jusqu'où protéger une vacation confirmée ? | Maintien par défaut ; une variante qui retire des heures fermes est écartée | `zeit/zahlen.js` `gewinnMarginal` (`verworfen`) |
| Quelle réserve exiger ? | D'abord la perte d'une ressource critique, puis les dépendances communes | T-C (`v2/resilienz`) ; L0 `zahlen.reserve` compte une personne une fois |
| Coût ou résistance ? | Les deux valeurs, avec les perturbations auxquelles chaque variante résiste | T-B / T-C |
| Quels prix afficher ? | Seulement les prix existants ; sinon « nicht gemessen » ; jamais de détail de paie | `l0/messung.js` `summe`, `zeit/zahlen.js` `zusatzKosten` |
| Quand une donnée est-elle trop ancienne ? | Fixé par le propriétaire de chaque source (`maxAlter`) ; sans valeur, pas de « veraltet » automatique | `zeit/zeitachse.js` `quelleBewerten` |
| Quels gestes peuvent partir seuls ? | Seulement les gestes Autopilot existants, à leur niveau ; aucun nouveau geste V2 | T-D (lecture seule) |
| Quelle information garder pour apprendre ? | Le strict nécessaire pour expliquer l'action et sa mesure | `zeit/vertraege.js` `messungErgaenzen` |
| Quel écran ouvrir en premier ? | Direction : décisions ; terrain : prochaine mission ; gestionnaire : obligations datées | R-D (maquette) |

Glossaire (19.2) : `GLOSSAR` dans le même fichier ; chaque terme pointe vers un nom de code du kern, de l0 ou de zeit, dont le banc vérifie l'existence.
