# R-C · L2 Ressourcen — rapport (16.12.2026)

Branche `reprise/v2-r-c-1216`, depuis `reprise/v2-socle-1216` (691b4d58fe). Clé `concept:v2_ressourcen_1216`, livrée **AUS**. Aucune UI.

**Lecture.** CONTRAT.md lu en entier (103 lignes). Concept `JOSAN-Jumeau-numerique-V2.md` lu ligne par ligne en 9 tranches (1–200, 201–400, 401–600, 601–800, 801–1000, 1001–1200, 1201–1400, 1401–1600, 1601–1800) : **1800 lignes lues sur 1800**. J'ai insisté sur les ch. 05 (objets véhicule, hébergement, matériel, fonction de bureau), 06 (exposition unique, sources inconnues), 07 (7.3, 7.4, 7.8 : intervalle complet, nuitées-personnes, stock compté une fois), 08 (8.3, suppléance), 09 (la crise) et 13 (13.2 instants absolus et fuseau métier, 13.3 états d'une source).

## 1. ADAPTATION

| Ce que dit le concept | Ce que l'app a vraiment (fichier:ligne) | Ce qu'on fait |
|---|---|---|
| Véhicule disponible sur l'intervalle complet (7.3, 7.4) | Pas de calendrier horaire du véhicule. Il y a un statut `verfuegbar/unterwegs/werkstatt/stillgelegt` (`src/modules/fuhrpark/logic.js:20`), des Zuordnungen datées au jour par personne (`mitarbeiterFuerFahrzeugAm`, `fuhrpark/logic.js:388`) et `fahrzeugFrei` jour par jour (`fuhrpark/planBedarf.js:99`). | Le moteur exige que les segments `verfuegbar` couvrent tout `[von, bis)`. Le lecteur ouvre la disponibilité tant que le statut le permet et convertit chaque Zuordnung en occupation datée, du jour `von` 00:00 au lendemain de `bis`, heure de Berlin. Une Zuordnung à un membre de l'équipe n'est pas une occupation étrangère. |
| Panne (9.1, 9.4, 12.1) | La clé `business:fz_panne_werkstatt_1213` passe le véhicule en `werkstatt` (`fuhrpark/panneWerkstatt1213.js:16`). La Übernahme refuse `werkstatt` et `stillgelegt` (`fuhrpark/logic.js:1595`). | `werkstatt` donne « Panne » et `stillgelegt` donne un refus. Aucune date de retour n'existe dans l'app : le véhicule est exclu pour tout le besoin. |
| Sperre TÜV | `fahrzeugNutzungssperre` (`fuhrpark/logic.js:97`) | Le lecteur l'appelle à la date de fin du besoin, et le moteur exclut le véhicule. |
| Places (5.3 : conducteur compris) | `sitzplaetze` (`fahrgemeinschaft/logic.js:400`), plus le motif `plaetze` (`fuhrpark/planBedarf.js:37`) | `personen` compte le conducteur. Places inconnues → « Plätze nicht gemessen » → zu_bestaetigen. |
| Conducteur admissible ; s'il manque, tous les passagers sont touchés (7.4, R09) | `fuehrerscheinStatus` (`fuhrpark/logic.js:841`, `fahrbereit`). Le Befund covoiturage existe : `fahrgemeinschaftBefund`, dans `zwillingRegler/verhalten/fahrgemeinschaftZwilling.js:24` (il recompose le groupe). | Il faut au moins un permis valable dans l'équipe. Sinon, verdict nicht_moeglich, `fehlend: fahrer`, `betroffenePersonen` = toute l'équipe. Le Befund covoiturage reste l'autorité pour recomposer un groupe. Le moteur V2 ne le refait pas : il ne juge que l'arrivée de l'équipe. |
| Réserve V-R admissible sur B ou C (9.1) | **Aucune** marque « réserve », aucune liste de chantiers admis dans le Fuhrpark. | Champs du contrat `reserve` et `zulaessigFuer`. Le lecteur les met à `null` (donnée manquante, voir §5). Les bancs les renseignent. |
| Location V-L (9.1) | Aucun objet « location » dans l'app. | `extern: true` → jamais « bereit » (« Bestätigung des Vermieters fehlt »). C'est une demande humaine seulement (CONTRAT §0). Le lecteur ne produit jamais de véhicule externe. |
| Un véhicule ne sert pas deux trajets incompatibles (5.1, R08) | `fahrzeugFrei` (`fuhrpark/planBedarf.js:99`) contrôle une seule personne, jour par jour. | Couplage commun véhicules × engagements, par groupes d'intervalles qui se chevauchent. Les protégés passent d'abord, puis les candidats sûrs avant les incertains. |
| Lits vérifiés nuit par nuit, nuitées-personnes (7.4, 7.8, R06, R42) | Belegungen `{maId, name, von, bis, bett}`. Règle des nuits : `bis` est la **dernière nuit incluse** (`unterkunft/buchhaltung.js:65`, `unterkunft/logic.js:43`). Lits nommés : `bettenListe` (`unterkunft/logic.js:75`). Même tête : `selbeKopf` (`logic.js:182`). Deux maisons : `hausKonflikte` (`logic.js:192`). Le hotfix nuit par nuit `unterkunftNaechte` (`lib/zwilling/paar1215.js:261`) porte sur les **Entscheidungen**, pas sur les Belegungen. | Moteur nuit × personne sur les **seules maisons enregistrées** (actives). Une Belegung nominative est une **preuve**. Une place libre est une **capacité** (zu_bestaetigen). Un lit manquant donne une **tâche de recherche**. La capacité est consommée une seule fois par nuit, tous engagements réunis. Deux maisons la même nuit : avertissement (règle 15, `hausKonflikte`). |
| Aucun lit attribué deux fois (R43) | `bettKonflikte` (`unterkunft/logic.js:138`) avertit sans bloquer (règle 15). | Un lit nommé porté par deux personnes la même nuit ne prouve **aucune** des deux (BETT_DOPPELT). Ce n'est qu'un verdict : rien n'est refusé dans le module. |
| Lit manquant → recherche | `suchLinks` et `suchFiche` (`unterkunft/entscheidung.js:772`, `:789`). La prise `externeSuche` (`unterkunft/ukBedarf.js:110`) est éteinte. | Verdict **zu_bestaetigen** + `suche[]` par suite de nuits consécutives (`anreise`, `abreise` exclue, `personen`, liens, fiche, `bucht: false`, `externeSuche: "aus"`). Aucune API Booking ni Airbnb. `externeSuche` n'est ni importée ni appelée. Josan ne réserve jamais. |
| Stock par article, lieu et intervalle (7.8, R48, R49) | `artikelStand` (`material/logic.js:1010`) : `bestand`, `defekt`, `draussen`, `jeBaustelle`, `imLager`. Sorties prévues : `materialVerlauf` (`material/logic.js:312`). Le hotfix `materialGruppieren` et `einmalJeZeile` (`lib/zwilling/paar1215.js:338`) regroupe par article **par nuit et par demande**. Noms rattachés : `hotfixLagerZuordnen1215.js`. | Lieux : « Lager » (`imLager`) et chaque Baustelle (`jeBaustelle`). Le temps est découpé aux bornes de toutes les demandes et réservations. Les demandes se servent sur chaque morceau dans l'ordre (protégés d'abord) : le stock est compté **une fois**, tous chantiers réunis. Une ligne retransmise (même `zeilenId`) compte une fois. Si le manque ne vient que d'un doublon, le verdict est zu_bestaetigen. Si les pièces manquantes sont sur une autre Baustelle, le verdict est zu_bestaetigen (retour, contrôle et transport ne sont pas lisibles, R49). |
| Transferts déjà dans l'app | Les Bewegungen (ausgabe, rückgabe, verlust, schaden) sont déjà soldées par `artikelStand`. Aucun transfert Baustelle→Baustelle daté n'existe. | Rien de plus que ce qu'`artikelStand` solde. Le transfert inter-chantiers est une donnée manquante (§5). |
| Bureau : titulaire, suppléant, à la date (5.1, 7.3, 11.2) | Le serveur juge déjà la journée : Vertretungsplan, `tagesbericht_vertretungsplan` (`tagesbericht/repository.js:526`), projeté par `planProjizieren` (`tagesbericht/vertretungQuelle.js:138`), cellules `gehalten/vertreten/ungedeckt/konflikt`, `raenge`, `fenster`. `profilVerteilungV2.json` donne profil ↔ étape, pas les personnes. | Pas de second calcul : la cellule du jour devient un Verdikt. `gehalten`/`vertreten` → bereit, `ungedeckt` → nicht_moeglich, `konflikt` → zu_bestaetigen. Sans cellule (au-delà des 62 jours, jour non ouvré) → zu_bestaetigen, « Daten fehlen ». Capacité du relais : « nicht gemessen ». Aucun motif d'absence (le serveur n'en rend pas). |
| Moteur pur (CONTRAT §1) | `paar1215.js`, `unterkunft/entscheidung.js`, `fuhrpark/logic.js`, `fahrgemeinschaft/logic.js` et `material/logic.js` importent **transitivement** `src/supabase.js`, et pour quatre d'entre eux des fichiers de `src/modules/lohn/**` (vérifié par un parcours des imports). | Les moteurs n'importent que `unterkunft/logic.js` (pur, vérifié) et `lib/schalterKarte.js`. Les règles des autres modules arrivent **injectées par l'appelant** (liste nommée dans `lesen/werkzeuge.js`, aucun import, même dynamique). C'est le cas aussi de `planProjizieren` : `tagesbericht/vertretungQuelle.js` atteint `src/lib/lohnEinstellungenWirkung.js` et `src/lib/lohnKontoProfile.js` (banc de pureté). Le couplage `zuteilen` est copié de `paar1215.js` (`v2/ressourcen/zuteilung.js`) pour cette raison seule. Il est à remonter dans `kern` si R-A le veut. |
| Coûts (P1 465 €, lit 55 €, location 90 €) | Aucun prix de location. Le prix des lits passe par les décisions Unterkunft (`preisProNachtAus`, `unterkunft/erfahrung.js`), pas par les Belegungen. | **Aucun montant** dans les verdicts R-C. Le coût, c'est le lot T-B. |

## 2. Ce qui est fait

Code (tout sous `src/modules/v2/ressourcen/`) :

- `kernBruecke.js` : le pont vers le kern de R-A (§4). Il n'ajoute aucune règle : il donne des noms courts aux fonctions du kern (`nacht`, `aufenthaltNaechte`, `enthaelt`, `tagSegment`…). Le Verdikt vient de `kern.verdikt` (id FNV-64 stable, règle 1 avec le motif `QUELLE_NICHT_GELESEN`, contrôle `pruefeVerdikt`, `kopie: true`).
- `zuteilung.js` : couplage par chemins augmentants (copie justifiée de `paar1215.zuteilen`) et groupes de conflits.
- `fahrzeug.js` : `fahrzeugePruefen({ bedarfe, fahrzeuge, belegt, quellen })` → `{ verdikte, zuteilungen }` ; `fahrzeugEignung`, `fahrerStand`.
- `betten.js` : `bettenPruefen({ bedarfe, unterkuenfte, werkzeuge: { suchLinks, suchFiche }, quellen })` → verdicts avec `personenNaechte { soll, nachgewiesen, kapazitaet, fehlt, offen }`, le détail `naechte[]` et `suche[]`.
- `material.js` : `materialPruefen({ bedarfe, artikel, reservierungen, quellen })` ; `postenGruppieren`.
- `buero.js` : `bueroPruefen({ funktionId, datum, plan })`.
- `index.js` : `V2_RESSOURCEN_SCHALTER`, `v2RessourcenAn()` et `ressourcenPruefen()`. Ce dernier réunit les quatre domaines et donne le plus mauvais état par engagement.
- `lesen/` : `quelle.js` (`quelleLesen` : un échec ou une réponse vide donne « nicht gelesen », jamais un faux vide), `werkzeuge.js` (la liste nommée des outils de l'app que l'appelant injecte ; un outil absent donne « nicht gemessen » ou « unbekannt »), `fahrzeugeLesen.js`, `bettenLesen.js`, `materialLesen.js` et `bueroLesen.js`. Les lecteurs prennent des fonctions de lecture fournies par l'appelant et **n'écrivent rien**.

Chaque cas produit un Verdikt au format du contrat (`id, zustand, gruende[{code,text,quelle}], fehlend[], quellen, kopie: true`), plus `engagementId`, `domaene` et un détail propre au domaine. Les textes sont en allemand, sans « h ».

Choix tranchés :

1. **Lits.** Un lit manquant n'est **jamais** « nicht_moeglich » : le verdict est zu_bestaetigen, avec la tâche de recherche (consigne). Une place libre sans Belegung nominative vaut capacité, pas preuve.
2. **Nuit.** C'est celle du kern : Nacht(D) = [D 18:00, D+1 06:00) Berlin. Un besoin de lit sans aucune nuit reçoit le segment fixe [0, 1) pour que son id reste stable (le kern exige un segment).
3. **Véhicules.** Deux engagements dont les intervalles se touchent par une chaîne (A chevauche B, B chevauche C) sont traités dans le même groupe, même si A et C ne se chevauchent pas : un véhicule y sert une fois. C'est prudent (cela peut sous-affecter, jamais doubler). Limite à lever avec R-B ou T-C si besoin.
4. **Doublon de matériel.** Sans manque, le doublon est dit et le verdict reste « bereit ». Avec un manque qui ne vient que du doublon, le verdict passe à zu_bestaetigen.
5. **Bureau.** La cellule du serveur fait foi : on ne recalcule pas.

## 3. Bancs (tests)

`src/modules/v2/ressourcen/__tests__/r-c-ressourcen.test.js` (35 tests) et `r-c-lesen.test.js` (4 tests, avec les vraies règles de l'app) :

- **Crise du ch. 09 (une panne et un lit manquant).** C est donné en premier, et pourtant A garde V-A et B prend la réserve V-R (V-B en panne). C n'a que la location : zu_bestaetigen. Le lit de C : 1 sur 2 prouvé, zu_bestaetigen, tâche de recherche 15→16.12 avec les liens Booking et Airbnb existants et la fiche, `bucht: false`, `externeSuche: "aus"`. Si la location disparaît, V-R reste à B et C passe nicht_moeglich. Si V-R tombe, B passe nicht_moeglich et V-L reste à C. L'ordre inversé donne le même résultat (R02).
- **Double stock.** Deux chantiers, mêmes heures, stock 2 : le protégé est servi, l'autre manque 2. Les deux passent sur des nuits différentes. Sur un chevauchement partiel, chaque morceau est compté une fois. Les réservations du plan ailleurs réduisent le Lager. Pour R49, les pièces sur une autre Baustelle donnent zu_bestaetigen ; déjà sur place, elles sont comptées.
- **Nuit isolée.** Une seule nuit prouvée au milieu de cinq : `[0,0,1,0,0]`, deux recherches (14→16, 17→19). Pour R42 : 1 sur 5 ; un séjour qui finit la veille ne couvre rien. Pour R06 : 20 nuitées, 1 prouvée, 19 ouvertes (4 en capacité, 15 sans lit). Pour R43 : le même lit pour deux personnes ne prouve rien, et une maison « Beendet » est ignorée.
- **Radios (R48).** Deux lignes de 2 pour un stock de 2 : demande 4, manque 2, doublon à confirmer. La retransmission avec le même identifiant donne un besoin de 2 et aucun manque.
- **Véhicules.** Intervalle complet (libre à 22:00 mais pas jusqu'à 06:00 → refus), R08, places, conducteur absent (R09), Zuordnung étrangère ou de l'équipe, source non lue.
- **Bureau.** Titulaire, suppléant rang 1, `ungedeckt`, `konflikt`, jour sans cellule, plan non lu, aucune donnée privée.
- **Temps.** 22:00 Berlin = 21:00 UTC en hiver. Jour de 23 Std. (29.03) et de 25 Std. (25.10).

Résultats (lancés sur cette branche) :

| Fuseau | Résultat |
|---|---|
| `TZ=UTC npx vitest run src/modules/v2/ressourcen` | 53/53 verts (39 bancs, 14 de pureté) |
| `TZ=Europe/Berlin …` | 53/53 verts |
| `TZ=America/Los_Angeles …` (contrôle supplémentaire) | 53/53 verts |
| `TZ=UTC` et `TZ=Europe/Berlin npx vitest run src/modules/v2` (avec le kern et L0 de R-A) | 110/110 verts |

`npx eslint src/modules/v2` : propre. Gardes voisines (TZ=Europe/Berlin) : `zwillingRegler/messung`, `s01-quellen-register`, `design.c2-schoenheit`, `hf-texte-1214`, `r355-css-kommentare-build`, `l7-grenzen-1213`, `hotfix-regler-1213` → 19 fichiers, 191 tests verts ; `messung-schalter-manifest.mjs --pruefen` → à jour. La suite complète (`vitest run`) dépasse 25 min dans ce conteneur et a été coupée sans résumé : à faire tourner par REPRISE sur l'intégration. **Banc de pureté** `__tests__/r-c-reinheit.test.js`, construit sur l'aide `kern/__tests__/reinheit.js` de R-A. Il suit tous les imports, statiques et dynamiques, de **chaque** fichier du lot, moteurs ET lecteurs. Résultat : rien n'atteint supabase, le réseau, le stockage, un paquet externe, `lohn*`, `lohnsaetze`, `src/lib/lohn*`, `src/modules/lohn/**`, `AbwesenheitenView` ni `woche.js` (constat de R-B). Les règles de l'app ne sont importées que par les **bancs** (`r-c-lesen.test.js`), jamais par le lot.

## 4. Socle (kern)

**Alignement fait.** J'ai fusionné `reprise/v2-r-a-1216` @3b64b3d020 dans cette branche et supprimé `vertrag.local.js`. Les moteurs passent par `kernBruecke.js`, qui n'utilise que le kern. Ce que l'alignement a changé :

- l'id du verdict : FNV-64 du kern, et non plus FNV-32 ;
- le motif d'une source non lue : `QUELLE_NICHT_GELESEN` du kern, et non plus `DATEN_FEHLEN` ;
- toutes les sources de `quellen` sont désormais obligatoires (règle du kern), alors qu'avant certaines étaient seulement indicatives ;
- la nuit : [18:00, 06:00) ;
- `fehlend.anzahl` est un entier : un manque de matériel fractionnaire est arrondi au-dessus ;
- `kern.verdikt` refuse un « bereit » qui a encore des manques ; aucun moteur R-C ne le produit.

Le couplage `zuteilung.js` (copie de `paar1215.zuteilen`) reste dans le lot : le kern n'en a pas.

## 5. Clé, règles dures, ce qui manque

- **Clé.** `concept:v2_ressourcen_1216` est livrée AUS. Sa fiche est `docs/schalter/concept-v2-ressourcen-1216.md`, avec un Rückweg. Le manifeste a été régénéré **par script** (`node scripts/messung-schalter-manifest.mjs`) : 2 lignes de `schalterManifest.json`, à régénérer de nouveau après fusion. Aucun écran n'importe le lot, donc clé AUS = l'app identique à l'octet.
- **Règles dures.** Paie : non lue, non touchée. App.jsx et AssistentFrage.jsx : intouchés. Aucun nom réel (sites A/B/C, personnes P-…, profils prof-…). Aucun secret. Aucune migration. Aucune écriture en staging ni en prod. `git add` fichier par fichier. Pas de PR, pas de force-push.
- **Données manquantes** (le verdict devient « zu_bestaetigen » ; c'est à REPRISE de décider d'une migration) :
  1. Fuhrpark : **date de retour d'atelier** d'une panne (le véhicule est exclu pour tout le besoin) ;
  2. Fuhrpark : **calendrier horaire** du véhicule (seules des Zuordnungen au jour existent) ;
  3. Fuhrpark : **marque « réserve »** et **chantiers admis** (`reserve`, `zulaessigFuer`) ;
  4. **Location** de véhicule (aucun objet, aucun prix) ;
  5. Unterkunft : **heure d'arrivée et d'accès** au logement (concept 9.1) ; l'annulation d'une Belegung est une suppression, sans trace lisible ;
  6. Material : **transfert Baustelle→Baustelle daté**, **contrôle au retour** et **délai de livraison** (R49) ;
  7. Material : **numéro d'inventaire** par unité (matériel individualisé, 7.8). L'app compte des quantités ;
  8. Büro : **capacité du relais** (durée de traitement) et Vertretungsplan au-delà de 62 jours ;
  9. Les **prix** de location et de lit hors Entscheidung : aucun montant n'est produit par R-C.
- **Non fait (volontairement).** Aucune UI (attente de la maquette R-D). Aucun branchement dans `machbarkeit` ni dans `wochePruefen`. Aucun geste Autopilot.

---

# Vague 2 — propagation (§12), droits (§16.5), banc de recette commun (§3.3, §3.4, §18)

Branche `reprise/v2-r-c-1216`. J'ai fusionné `reprise/v2-r-a-1216` (@434302b130) et `reprise/v2-socle-1216` (@7c2990486a, `COUVERTURE.md`). Nouvelle clé : `concept:v2_propagation_1216`, livrée **AUS**, fiche `docs/schalter/concept-v2-propagation-1216.md`, manifeste régénéré par script. Aucune UI, aucune écriture, aucun envoi.

## ADAPTATION (vague 2)

| Ce que dit le concept | Ce que l'app a vraiment (fichier:ligne) | Ce qu'on fait |
|---|---|---|
| §12.1 Événements entre modules | Porte serveur `zwilling_ereignis_melden` (`supabase/migrations/20261213730700_n4_zwilling_ereignis_n3_material.sql:23`). Profils qui réagissent : `zwilling_ereignis_profile` (`…/20261213170000_zwilling_concept_reste.sql`, 11 `art`). Émetteurs côté écran : `n3Emittenten1213.js` (neuer_auftrag, baustellenende, aufnahme, nachweis_ablauf), `planAenderung.js:21`, `assistenten.js:89` (ln_abgelehnt). Absence : `zwilling_ausfall_melden` (`laden.js:67`, sans motif). `panne` et `sperrpause` sont acceptés par le serveur, mais **aucun écran ne les émet**. | Catalogue des 17 lignes du §12.1 avec leur état réel : 8 « server+emitter », 2 « server_ohne_emitter », 5 « befund » (un module calcule déjà le constat), 2 « v2 » (rien dans l'app). Les profils qui réagissent sont **recopiés du serveur** ; un test relit la migration et vérifie la copie. Quand l'app n'émet rien, l'événement naît du verdict V2 (`ereignisseAusVerdikten` : panne, conducteur, lit, matériel, fonction ungedeckt). |
| §12.2 Un dossier par incident | Le serveur déduplique déjà un fait par `ereignis:<art>:<objektArt>:<objektRef>`. | Même règle d'identité : un fait arrivé par deux canaux compte une fois, et ses canaux sont gardés. Un incident correspond à un objet source. La propagation suit les Zuteilungen, marque les objets visités et garde les chemins. Deux incidents sur une même vacation restent deux causes, et leurs heures sont calculées sur l'union (`kern.minutenEinmal`). Un rapprochement par texte seul reste une proposition « zu_bestaetigen ». |
| §12.3 Notifications | SIGNALE (`concept:signale_v2_1216`) distribue. **La branche `reprise/signale-fix-1216` n'existe pas sur le dépôt distant** (vérifié par `git ls-remote`). | R-C fournit les signaux et n'envoie rien. Le destinataire est un profil, jamais une personne, et le lieu est `mein_zwilling`. L'escalade (vers `chefin`) n'a lieu qu'à l'échéance, si le résultat n'est pas vérifié. La forme est exportée dans `SIGNAL_FORM` pour le raccord ; REPRISE l'adapte si SIGNALE diffère. |
| §16.5 Droits, confidentialité, audit | Liste protégée du serveur : `GESCHUETZT` (`zwillingZustand/zustand.js:19`). Le serveur filtre les faits par profil (RLS). | On réduit ce qu'un verdict montre, sans créer de droit. Un site invisible donne « Auf diesem Zeitfenster nicht verfügbar ». Les arts protégés sont invisibles, même dans leur existence. Aucun motif de santé ou de paie ne sort. Les identifiants de personnes ne vont qu'à la Leitung. Aucun montant ne figure dans un verdict ; une somme n'est donnée que si elle porte sur au moins 3 éléments, et seulement aux profils Geld. La vue, l'export et l'assistant passent par une seule porte. L'audit ne contient ni nom ni contenu. |
| §3.3, §3.4, §18 Recette | Six essais rejoués par R-A (`l0/__tests__/sechs-versuche.test.js`). Les moteurs des autres agents sont sur leurs branches. | Catalogue commun de 68 cas : E1–E6, H1–H2, R01–R60. Chaque cas désigne son moteur (agent, module) et son test. Son état est **calculé** d'après les fichiers présents ; aucun cas n'est retiré. |

## Ce qui est fait (vague 2)

- `src/modules/v2/propagation/ereignisse.js` — `EREIGNISSE`, `SERVER_PROFILE`, `GESUNDHEIT_ARTEN`, `ereignisNormalisieren`, `ereignisseAusVerdikten`.
- `src/modules/v2/propagation/dossier.js` — `ereignisseEinmal`, `textVorschlaege`, `ausbreiten`, `dossiersBilden`.
- `src/modules/v2/propagation/benachrichtigung.js` — `signaleBilden`, `buendeln`, `signalZustand` (lu, pris en charge, exécuté et vérifié sont quatre états, et seul le dernier ferme), `meinZwillingStand`, `SIGNAL_FORM`.
- `src/modules/v2/propagation/sichtbarkeit.js` — `verdiktFuer`, `fuerKanal`, `zugriff` (suppléance expirée), `aggregat` (au moins 3 éléments), `auditEintrag`.
- `src/modules/v2/propagation/index.js` — clé `concept:v2_propagation_1216`.
- `src/modules/v2/recette/katalog.js` — `SECHS_VERSUCHE`, `HISTORISCH`, `FAELLE` (R01–R60), `LIEFERUNG` (§18.5, L0 à L7), `PROTOKOLL_FELDER`, `stand`, `lieferNachweis`.

## Section → fichier → test

| § | Fichier(s) | Test(s) |
|---|---|---|
| 3.3 (6 essais) | `recette/katalog.js` ; moteurs `l0/*` (R-A), `ressourcen/betten.js`, `ressourcen/material.js` | `l0/__tests__/sechs-versuche.test.js` (E1–E6, R-A) ; `recette/__tests__/recette.test.js` (E3, E6 rejoués) |
| 3.4 (2 historiques) | `recette/katalog.js` ; `ressourcen/betten.js` | `recette.test.js` H2 (90 nuits toutes vérifiées, aucun prix inventé) ; H1 « en attente R-B » |
| 12.1 | `propagation/ereignisse.js` | `propagation/__tests__/propagation.test.js` « §12.1 » (17 lignes, profils = migration, fichiers cités existants, santé, identité, événements V2) |
| 12.2 | `propagation/dossier.js` | `propagation.test.js` « §12.2 » ; `recette.test.js` R22 |
| 12.3 | `propagation/benachrichtigung.js` | `propagation.test.js` « §12.3 » ; `recette.test.js` R26 |
| 16.5 | `propagation/sichtbarkeit.js` | `propagation.test.js` « §16.5 » ; `recette.test.js` R30, R31, R32, R33, site invisible |
| 18.1 | `recette/katalog.js` + moteurs | `recette.test.js` R02, R06, R07, R08, R09 ; R05 (`kern.test.js`), R10 (`sechs-versuche`) |
| 18.2 | idem | `recette.test.js` R22 ; R23 (`l0/messung.test.js`) ; les autres « en attente T-A / T-B / T-D » |
| 18.3 | idem | `recette.test.js` R26, R29, R30–R33 ; R27 (`messung.test.js`) ; R34 « en attente R-D » ; R35 « moteur livré — à rejouer » (REPRISE) |
| 18.4 | idem | `recette.test.js` R42, R43, R48, R49 ; R44–R47, R51–R52, R54–R55 (R-A) ; R37–R41, R50 « en attente R-B » ; R56–R59 « en attente T-A / T-D » |
| 18.5 | `recette/katalog.js` (`LIEFERUNG`, `PROTOKOLL_FELDER`, `lieferNachweis`) | `recette.test.js` « §18.5 » |

**État du banc commun sur cette branche** (calculé par `stand` ; aucun cas retiré) :

| Catégorie | Nombre | Cas |
|---|---|---|
| Belegt (moteur et test présents) | 33 | E1–E6, H2, R05–R10, R22, R23, R26, R27, R30–R33, R42–R49, R51, R52, R54, R55 |
| Exécutés par le banc commun (marqués « ausgeführt » à l'exécution) | 19 | E3, E6, H2, R02, R06–R09, R22, R26, R29–R33, R42, R43, R48, R49 |
| En attente R-B | 13 | H1, R01–R04, R14, R29, R37–R41, R50 |
| En attente T-A | 6 | R11, R15–R18, R57 |
| En attente T-B | 6 | R12, R13, R19, R28, R36, R60 |
| En attente T-D | 7 | R20, R21, R24, R25, R56, R58, R59 |
| En attente R-D | 1 | R34 |
| Moteur livré, à rejouer | 2 | R35 (REPRISE), R53 (R-A, sans test cité) |

Les deux premières catégories se recouvrent. R01, R02, R29 et R37–R41 ont déjà une partie prouvée par R-A ou R-C ; ils restent « en attente R-B » tant que `src/modules/v2/personal` n'est pas fusionné. À l'intégration, les états changent d'eux-mêmes dès que les dossiers des autres agents sont présents. Chaque agent complète `test` dans `katalog.js` pour ses cas.

## Tests (vague 2)

| Commande | Résultat |
|---|---|
| `TZ=UTC npx vitest run src/modules/v2` | 8 fichiers, 158/158 verts (kern et L0 de R-A, ressourcen, propagation, recette) |
| `TZ=Europe/Berlin npx vitest run src/modules/v2` | 158/158 verts |
| `npx eslint src/modules/v2` | propre |
| `node scripts/messung-schalter-manifest.mjs` | régénéré (+1 clé) |

**Pureté.** `propagation/*` et `recette/katalog.js` passent l'aide `kern/__tests__/reinheit.js` (R-A), avec la liste interdite : `lohn*`, `lohnsaetze`, `src/lib/lohn*`, `src/modules/lohn/**`, `AbwesenheitenView`, `woche.js` et `supabase.js`. Seuls les **tests** lisent les sources du dépôt (migrations, fichiers cités) : c'est une lecture réelle, en agrégats, sans aucun nom.

## Données manquantes et points ouverts (vague 2)

1. **SIGNALE** : la branche `reprise/signale-fix-1216` est introuvable. L'interface `SIGNAL_FORM` est à confronter à SIGNALE à l'intégration.
2. **Émetteurs absents** : `panne` (serveur prêt, aucun écran : `fuhrpark/hooks.js:112` écrit la panne sans émettre l'événement) et `sperrpause`. Pour l'instant, c'est le verdict V2 qui fait naître l'événement.
3. **Aucun événement dans l'app** pour la fin de vacation, la facture ou l'avoir, l'hébergement annulé (la suppression d'un Aufenthalt ne laisse pas de trace d'événement) et le changement de commande hors Sperrpause.
4. **Profil d'escalade** : `chefin` est un choix R-C, faute de règle écrite. À confirmer par REPRISE et SIGNALE.
5. **Seuil d'agrégat** : 3 est un choix R-C pour R32. À confirmer.
