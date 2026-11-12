# SIM5 · Couverture de l'Ist — consolidée au 25.10.2026

Commandé par le propriétaire le 25.10 : dire exactement ce qui a été mesuré et ce qui ne
l'a pas été, sur tout le périmètre de la simulation (`paket/00-SOURCE-SIMULATION.pdf`,
39 pages, et son référentiel dérivé). Ce document **rassemble** — il ne mesure
rien lui-même. Aucun accès staging, aucun test modifié, aucune mesure d'écran :
travail documentaire seul, conforme à l'ordre reçu.

## Pourquoi ce document existe

`COUVERTURE.md` (racine du dossier `SIM5-2026-10-21/`) est figé au 21.10
19:29:47 — 436/436 étapes NOT_RUN, 80/80 contrôles profil NOT_RUN, 20/20
transversaux NOT_RUN, 56/56 oracles NOT_RUN — parce que son script
(`RUN/scripts/consolider-ist.mjs`) ne lit que `RUN/ist/*.json`, et que les
re-mesures du 24–25.10 ont toutes livré leur résultat sous forme de
`RENDU.md` (+ `ECARTS.jsonl`/`BLANCS.jsonl`/`ist/*.json` **locaux à leur
branche**) plutôt que d'écrire dans `RUN/ist/` sur la branche de référence.
La couverture réelle existe, mais elle est éparpillée sur douze branches non
fusionnées. Ce document la rassemble, branche par branche, sans rejouer un
seul geste.

## Méthode et règle de preuve

- **Source de départ** : `COUVERTURE.md` du 21.10 (436 étapes, 80 contrôles,
  20 transversaux, 56 oracles — tous NOT_RUN), qui donne la liste exhaustive
  des IDs du contrat (`paket/02-SOLL-144-ETAPES.json`,
  `paket/06-CONTROLE-REFERENTIEL.json`).
- **Sources dépouillées** : `sim5-remesure-s1`, `s1b`, `s1c`, `s2`, `s2b`,
  `s3`, `s4`, `s4b`, `s5`, `s5b`, `sim5-korrektur-lohn`,
  `verif-anforderungen-2410` — chaque `RENDU.md`, `ECARTS.jsonl`,
  `BLANCS.jsonl` et les fichiers `ist/*.json` propres à leur
  `REMESURE-24-10/<LIGNE>/` ont été lus intégralement (lecture git, aucun
  checkout, aucune branche modifiée).
- **Règle absolue, tenue instance par instance** : un statut n'est posé que
  si une branche le déclare explicitement pour CET id précis (avec son
  verdict et sa preuve). Quand une branche décrit un résultat **global** ou
  **partiel** (« chapitre fait », « partiel », un chiffre agrégé sans
  détail par salarié) sans nommer l'instance exacte, **l'instance reste
  NOT_RUN** — jamais un PASS deviné. Ces cas sont listés à part
  (« mesuré partiellement », « contradiction non résolue ») plutôt que
  silencieusement absorbés.
- **ENGINE ne ferme pas une étape d'écran** (`CONSIGNES-SIM5.md §5`,
  confirmé par S3 et par `RUN/ist/oracles-moteur.json` lui-même) : la preuve
  ENGINE du 21.10 (56/56 oracles concordants au moteur, 0 écart,
  `RUN/ist/oracles-moteur.json`, head `a418cd0a2`) existe et sert de
  référence de calcul, mais ne compte **aucun** des 56 oracles numériques
  comme PASS au sens de ce document — seule une preuve `BROWSER_STAGING`
  ferme une instance. Les 3 PASS numériques listés plus bas (`MATERIAL-STOCK-*`)
  le sont sur preuve écran, pas moteur.
- **Chaque ligne de statut cite sa source** : `branche@commit (date)`. Le
  commit cité est le dernier connu de la branche au moment de ce
  dépouillement (25.10, matin) ; si la branche a reçu un commit plus récent
  depuis, cette ligne de couverture est antérieure à ce commit et doit être
  revérifiée.

## Tableau de bord de la campagne (NUMÉRATEUR / DÉNOMINATEUR)

### Étapes (step_instances) — 436/436

| Statut | Compte | Sur |
|---|---|---|
| PASS | 36 | 436 |
| FAILED | 6 | 436 |
| BLOCKED_ENV | 22 | 436 |
| BLOCKED_CALENDAR | 39 | 436 |
| SOLL_TO_DECIDE | 1 | 436 |
| NOT_RUN | 332 | 436 |

### Contrôles de profil (department_checks) — 80/80

| Statut | Compte | Sur |
|---|---|---|
| PASS | 24 | 80 |
| FAILED | 2 | 80 |
| BLOCKED_ENV | 5 | 80 |
| BLOCKED_CALENDAR | 0 | 80 |
| SOLL_TO_DECIDE | 0 | 80 |
| NOT_RUN | 49 | 80 |

### Transversaux (crosscuts) — 20/20

| Statut | Compte | Sur |
|---|---|---|
| PASS | 4 | 20 |
| FAILED | 0 | 20 |
| BLOCKED_ENV | 1 | 20 |
| BLOCKED_CALENDAR | 0 | 20 |
| SOLL_TO_DECIDE | 0 | 20 |
| NOT_RUN | 15 | 20 |

### Oracles numériques (numeric_oracles) — 56/56

| Statut | Compte | Sur |
|---|---|---|
| PASS | 3 | 56 |
| FAILED | 0 | 56 |
| BLOCKED_ENV | 0 | 56 |
| BLOCKED_CALENDAR | 0 | 56 |
| SOLL_TO_DECIDE | 0 | 56 |
| NOT_RUN | 53 | 56 |


## Ambiguïtés méthodologiques trouvées en consolidant — nommées, pas résolues

Ce que ce dépouillement a trouvé comme **désaccords entre lignes**, plutôt
que de trancher à leur place :

1. **Les 80 contrôles DEP : deux méthodologies différentes, pas annoncées
   comme telles.** S2 (`DEP-lohn`, `DEP-lnb`, 10/10) et S5 (`DEP-unterkunft`,
   `DEP-fahrgemeinschaft`, 10/10) rendent un **PASS plein** sur la seule
   preuve « menu conforme + écrans interdits rabattus » (niveau porte). S3
   (`DEP-kraftstoff`, `DEP-statistiker`, `DEP-projektmanager`, 15 cellules)
   rend la **même preuve** mais refuse explicitement de la compter comme
   fermant ses 15 cellules : elle écrit noir sur blanc que la dimension
   « objet de CE salarié retrouvé » (le `M0x` de `DEP-<role>-M0x`) est **hors
   périmètre** d'une re-mesure des droits, et reste ouverte. Ce document a
   suivi la déclaration de chaque ligne **telle qu'elle l'a écrite**
   (S2/S5 → PASS, S3 → NOT_RUN) plutôt que d'imposer une seule lecture — mais
   le désaccord lui-même doit être tranché par la coordination : soit la
   preuve « porte » suffit pour les 80, soit aucune des trois lignes ne l'a
   vraiment fermée.
2. **S141/S142 : le référentiel et la mesure ne parlent pas des mêmes
   instances.** Le contrat (`02-SOLL-144-ETAPES.json`) définit `S141-M01` à
   `S141-M05` et `S142-M01` à `S142-M05` (10 instances, une par salarié). S5
   mesure et rend « **S141 PASS entier** », « **S142 PASS pour la lecture**
   » comme s'il s'agissait de **deux vérifications bureau uniques**, sans
   jamais nommer un seul `M0x`. Aucune des dix instances réelles n'a donc de
   verdict exploitable : elles restent NOT_RUN dans ce document, et le
   RENDU de S5 décrit une chose que le contrat n'a pas définie à cet
   endroit-là — à signaler à la ligne qui tient le référentiel.
3. **S141-S144, propriétaire disputé.** S2B affirme (en lisant `RUN.md` et
   `PLAN-DE-JEU.md`) que **« les instances S141 à S144 … se jouent toutes
   sous `p-rolle-chefin` »**, compte de S1 — donc hors de son périmètre QM.
   S5 mesure pourtant S141-S144 **sous ses propres comptes**
   (`unterkunft`/`fahrgemeinschaft`), sans mentionner `p-rolle-chefin`. Les
   deux lignes ne peuvent pas avoir raison en même temps. Ce document
   laisse `S143` en « contradiction non résolue » et `S144` en « mesuré
   partiellement » (S5 le dit elle-même « PARTIEL par construction ») —
   sans arbitrer qui a le périmètre.
4. **X04-CLOSED-MONTH, un seul ID, quatre mesures par domaine.** Fuhrpark
   (S4, PASS, refus correct au 15.09), Kraftstoff (S1B, refus correct
   « Monat 2026-10 ist abgeschlossen »), Material (S4B, **ambigu** : aucune
   garde `monatsWache` trouvée dans `material/logic.js`, à trancher
   « voulu » ou « manque réel »), Lohn (KORREKTUR-LOHN, bloqué en amont,
   aucune Schicht à tester). Le contrat ne porte qu'UN SEUL `X04-CLOSED-MONTH`
   : avec un domaine encore ouvert (Material) et un bloqué (Lohn), ce
   document ne le ferme pas globalement.
5. **X02-WRONG-ACTOR, mixte.** Sous-cas (b) mutation refusée : PASS
   (S3, 0/0). Sous-cas (c) fuite réseau couche 4 (table dédiée) : **non
   rejoué cette passe**, S3 s'appuie sur une preuve du 21.10 (108 lectures,
   0 fuite) qu'elle ne redémontre pas le 24.10. Sous-cas (a) refus avant
   écriture réelle : **BLOCKED_ENV inchangé**. Un seul ID pour trois
   sous-preuves d'âge différent — laissé NOT_RUN/mixte plutôt que fermé.
6. **`RUN/ist/profils-80.json` n'existe sur AUCUNE des douze branches
   dépouillées.** `PERIMETRES-SIM5.md` confie à S3 la consolidation finale
   des 80 contrôles profil × salarié dans ce fichier ; S3
   (`sim5-remesure-s3@538c74091`) ne l'a pas écrit, et aucune des quatre
   autres lignes qui tiennent une part des 80 (S2, S2B, S4, S5, S5B) ne l'a
   fait à sa place. Ce n'est pas seulement un NOT_RUN d'instance : c'est le
   geste de consolidation lui-même qui manque, indépendamment de ce que ce
   document rassemble ici à la main.

## ① Ce qui reste NOT_RUN, nommé, groupé par cause

## Étapes (step_instances)

**Bloqué KW45 (semaine du scénario non encore affectée / publiée) (34)**

S021-M01, S021-M02, S021-M03, S021-M04, S021-M05, S028-M02, S028-M03, S028-M04, S028-M05, S032-M01, S032-M02
S032-M03, S032-M04, S032-M05, S033-M01, S033-M02, S033-M03, S033-M04, S033-M05, S046-M04, S046-M05, S048-M04
S048-M05, S064, S073-M04, S073-M05, S079-M01, S079-M02, S079-M03, S112-M01, S112-M02, S112-M03, S112-M04, S112-M05

**Bloqué en amont (S028 — affectation du personnel — non joué) (14)**

S029, S030, S031, S067-M01, S067-M02, S067-M03, S067-M04, S067-M05, S089-M01, S089-M02, S089-M03, S100, S101, S102

**Mesuré partiellement (un volet confirmé, un autre encore blanc) — pas de PASS global (5)**

S003, S054-M01, S054-M05, S057, S144

**Contradiction entre lignes sur le périmètre de l'instance — non résolue (1)**

S143

**Simplement jamais joué (cause nommée spécifique dans une branche) (89)**

S004-M04, S004-M05, S012-M01, S012-M02, S012-M03, S012-M04, S012-M05, S018-M01, S018-M02, S018-M03, S018-M04
S018-M05, S038-M04, S038-M05, S042-M01, S042-M03, S042-M04, S042-M05, S046-M01, S046-M02, S048-M01, S048-M02
S049-M02, S049-M03, S049-M04, S049-M05, S050-M01, S050-M02, S050-M04, S050-M05, S053-M02, S053-M03, S053-M04
S054-M02, S054-M03, S054-M04, S056-M01, S056-M02, S056-M03, S056-M04, S056-M05, S063-M01, S063-M02, S063-M03
S063-M05, S065-M01, S065-M02, S066-M01, S066-M02, S066-M03, S066-M04, S066-M05, S068, S069-M01, S069-M02, S069-M03
S069-M04, S069-M05, S070-M01, S070-M02, S070-M03, S070-M04, S070-M05, S071-M04, S071-M05, S072, S073-M02, S073-M03
S079-M04, S079-M05, S089-M04, S089-M05, S098, S103, S104, S105, S106, S107, S108-M02, S108-M03, S108-M04, S108-M05
S109-M01, S109-M02, S109-M03, S109-M04, S109-M05, S110, S111

**Simplement jamais joué (aucune branche dépouillée n'en parle) (189)**

S006-M01, S006-M02, S006-M03, S006-M04, S006-M05, S008-M01, S008-M02, S008-M03, S008-M04, S008-M05, S010, S011-M01
S011-M02, S011-M03, S011-M04, S011-M05, S013-M03, S013-M04, S013-M05, S014-M01, S014-M02, S014-M03, S014-M04
S014-M05, S015-M01, S015-M02, S015-M03, S015-M04, S015-M05, S016-M01, S016-M02, S016-M03, S016-M04, S016-M05
S017-M01, S017-M02, S017-M04, S017-M05, S019-M02, S019-M03, S019-M04, S019-M05, S022-M01, S022-M02, S022-M03
S022-M04, S022-M05, S023, S024, S025, S026, S034-M01, S034-M02, S034-M03, S034-M04, S034-M05, S035-M01, S035-M02
S035-M03, S035-M04, S035-M05, S036, S037-M01, S037-M02, S037-M03, S037-M04, S037-M05, S039-M01, S039-M02, S039-M03
S039-M04, S039-M05, S040-M01, S040-M02, S040-M03, S040-M04, S040-M05, S041-M01, S041-M02, S041-M03, S041-M04
S041-M05, S043-M01, S043-M02, S043-M03, S043-M04, S043-M05, S044-M01, S044-M02, S044-M03, S044-M04, S044-M05
S045-M01, S045-M02, S045-M03, S045-M04, S045-M05, S047-M01, S047-M02, S047-M03, S047-M04, S047-M05, S058, S059-M01
S059-M02, S059-M03, S059-M04, S059-M05, S060, S061-M01, S061-M02, S061-M03, S061-M04, S061-M05, S062, S074-M01
S074-M02, S074-M03, S074-M04, S074-M05, S075-M01, S075-M02, S075-M03, S075-M04, S075-M05, S076-M01, S076-M02
S076-M03, S076-M04, S076-M05, S077-M01, S077-M02, S077-M03, S077-M04, S077-M05, S078-M01, S078-M02, S078-M03
S078-M04, S078-M05, S080-M01, S080-M02, S080-M03, S080-M04, S080-M05, S083-M01, S083-M02, S083-M03, S083-M04
S083-M05, S087, S088, S091, S096, S097, S113, S114, S115, S116, S117, S118-M01, S118-M02, S118-M03, S118-M04
S118-M05, S119, S120, S121, S122, S123, S124, S125, S132, S133, S134, S135, S136, S139, S140, S141-M01, S141-M02
S141-M03, S141-M04, S141-M05, S142-M01, S142-M02, S142-M03, S142-M04, S142-M05


## Contrôles de profil (department_checks)

**Simplement jamais joué (cause nommée spécifique dans une branche) (49)**

DEP-chefin-M01, DEP-chefin-M02, DEP-chefin-M03, DEP-chefin-M04, DEP-chefin-M05, DEP-einsatzleiter-M01
DEP-einsatzleiter-M02, DEP-einsatzleiter-M03, DEP-einsatzleiter-M04, DEP-einsatzleiter-M05, DEP-fahrgemeinschaft-M02
DEP-fuhrpark-M02, DEP-fuhrpark-M03, DEP-fuhrpark-M04, DEP-kraftstoff-M01, DEP-kraftstoff-M02, DEP-kraftstoff-M03
DEP-kraftstoff-M04, DEP-kraftstoff-M05, DEP-master-M01, DEP-master-M02, DEP-master-M03, DEP-master-M04
DEP-master-M05, DEP-mitarbeiter-M01, DEP-mitarbeiter-M02, DEP-mitarbeiter-M03, DEP-mitarbeiter-M04
DEP-mitarbeiter-M05, DEP-projektmanager-M01, DEP-projektmanager-M02, DEP-projektmanager-M03, DEP-projektmanager-M04
DEP-projektmanager-M05, DEP-statistiker-M01, DEP-statistiker-M02, DEP-statistiker-M03, DEP-statistiker-M04
DEP-statistiker-M05, DEP-teamleiter-M01, DEP-teamleiter-M02, DEP-teamleiter-M03, DEP-teamleiter-M04
DEP-teamleiter-M05, DEP-verwaltung-M01, DEP-verwaltung-M02, DEP-verwaltung-M03, DEP-verwaltung-M04
DEP-verwaltung-M05


## Transversaux (crosscuts)

**Mesuré partiellement (un volet confirmé, un autre encore blanc) — pas de PASS global (2)**

X02-WRONG-ACTOR, X04-CLOSED-MONTH

**Simplement jamais joué (cause nommée spécifique dans une branche) (13)**

X01-GOOD-ACTOR, X05-MISSING-REASON, X06-CAS, X07-DOUBLE-CLICK, X08-IDEMPOTENCE, X09-AUDIT, X10-NOTIFICATION
X11-RETURN, X13-OFFLINE, X14-ACCOUNT, X17-EXPORT, X19-ORIGIN, X20-MANUAL


## Oracles numériques (numeric_oracles)

**Bloqué en amont (S028 — affectation du personnel — non joué) (5)**

SHIFT-GROSS-M01, SHIFT-GROSS-M02, SHIFT-GROSS-M03, SHIFT-GROSS-M04, SHIFT-GROSS-M05

**Simplement jamais joué (cause nommée spécifique dans une branche) (2)**

PSA-COST, PSA-STOCK-DELIVERED

**Simplement jamais joué (aucune branche dépouillée n'en parle) (46)**

ADVANCE-AFTER-STORNO, ADVANCE-REMAINDER, AZK-CLOSING, BUERO-M05, C-EXTRA-COST, C-EXTRA-REVENUE, C-FINAL-COST
C-FINAL-RESULT, C-FINAL-REVENUE, C-PROFIT-DELTA, COMPANY-COST, COMPANY-FINAL-COST, COMPANY-FINAL-RESULT
COMPANY-FINAL-REVENUE, COMPANY-RESULT, COST-A, COST-B, COST-C, FINAL-GROSS-ALL, FINAL-MONTH-GROSS-M05
FINAL-PAID-MINUTES, FUEL-BALANCE, FUEL-PROPOSAL, GROSS-ALL, MONTH-GROSS-M01, MONTH-GROSS-M02, MONTH-GROSS-M03
MONTH-GROSS-M04, MONTH-GROSS-M05, NIGHT-NET, OTHER-COSTS, PAID-MINUTES, PROJECT-COST, PROJECT-RESULT
PROJECT-REVENUE, RATE-AFTER, RESULT-A, RESULT-B, RESULT-C, REVENUE-A, REVENUE-B, REVENUE-C, UP-M03, WAGES-A, WAGES-B
WAGES-C



## ② Les écarts ouverts (candidats et confirmés), avec leur branche porteuse

### Confirmés, toujours ouverts (aucune correction posée)

| Écart | Instances | Dernière confirmation | Cause / piste |
|---|---|---|---|
| `ABW-S013-S017-S019-S020-PERSISTANCE-RECONFIRME-24-10` | S013-M01, S013-M02, S017-M03, S019-M01, S020 | `sim5-remesure-s1@08a39f44d` (25.10) — re-mesuré sur build `index-Cj1OXjO1.js`, symptôme identique à la mesure d'origine (21-22.10) | `dokumentSpeichern` attend `sSet(...)` avant `spure()` ; `storage.js:711 seriellSchreiben` ne libère jamais si la file sérielle `state:verwaltung` reste bloquée derrière une écriture antérieure — **verrou de toute la campagne** : S028 (chapitre 6) et la quasi-totalité des chapitres 7-29 en dépendent |
| `ABW-FUHRPARK-03` | DEP-fuhrpark-M01, S053-M01 | Reconfirmé une 3ᵉ fois par `sim5-remesure-s1b@0d2ae156f` (25.10, build `index-BofGVxvM.js`), après `sim5-remesure-s4@c72f5137d` (24.10) et la mesure d'origine du 22.10 | Übernahme signée (Alice/SIM5-VA, 100km, 21.10) mais Fahrzeugliste affiche « niemand zugeordnet » — l'assignation se perd entre l'Übernahme et l'affichage |
| `DEP-fahrgemeinschaft-M01` (E1) | DEP-fahrgemeinschaft-M01, DEP-fahrgemeinschaft-M02 (même cause), S065-M01/M02 (liés) | `sim5-remesure-s5b@d0cc145e4` (24.10) | TRIP-A existe (Alice/M01 conductrice) sans le passager M02 prévu par la fixture — objet non modifié par prudence inter-lignes, signalé pour arbitrage, pas encore tranché |

### Candidats, non arbitrés (preuve d'écran posée, contre-épreuve ou décision manquante)

| Écart candidat | Branche porteuse | État |
|---|---|---|
| `S063-M04` — « Problem melden » (Unterkunft) écrit réellement sans logement assigné | `sim5-remesure-s1c@7b2319393` (25.10) | **SOLL_TO_DECIDE** : deux lectures possibles (écart ou choix assumé), rendu à d2/le propriétaire avec recommandation de S1C, pas encore tranché. Défaut annexe noté : aucune déduplication au double clic (relève de X07/X08). |
| `ABW-CANDIDAT-ASSISTENT-URLAUB-STORNIERT-01` — bandeau Assistant persistant sur un Urlaub STORNIERT (M02) | `sim5-remesure-s1b@0d2ae156f` (24.10) | Candidat, cause probable nommée (`antragOffen()` ne reconnaît pas `storniert` comme fermé), pas contre-vérifié par une seconde ligne. Route probable O2/O3. |
| `ABW-CANDIDAT-NACHWEIS-DOUBLON-M01-01` — Nachweis dupliqué sur le profil de M01 | `sim5-remesure-s1b@0d2ae156f` (24.10) | Candidat, cause non tranchée (fixture volontaire vs écriture dupliquée vs rendu qui compte deux fois) |
| `ABW-LOHN-MONAT-ZWEI-SCHIRME-OKTOBER-01` — `/lohnauto` (16 lignes) et `/monat` (0 ligne) désaccordent sur le même mois | `sim5-korrektur-lohn@7771d0a42` (25.10) | Candidat prouvé une fois, réserve écrite explicite : la fixture autorise un écart de périmètre (vue filtrée), pas forcément un bug — attend contre-épreuve |
| `BLANC-KORREKTUR-LOHN-S15-LIGNE-3-SANS-REGLE-01` — « confirmée non réalisée » (ligne③ du Grand scénario n°15) n'a aucune branche de calcul dans `statusWirkung` | `sim5-korrektur-lohn@7771d0a42` (25.10) | Pas un défaut mesuré : un trou de règle métier identifié par lecture de code, décision à prendre par le propriétaire avant toute instance |

### Fermés depuis le 21-22.10 (pour mémoire, re-mesurés et confirmés corrigés)

| Écart | Fermé par | Preuve |
|---|---|---|
| `ABW-LOHN-CATALOGUE-100SI-01` | `sim5-korrektur-lohn@7771d0a42` | donnée corrigée (catalogue 100 SI 0→1), M02/M04 relus 19€/18€ sur deux builds |
| `ABW-LOHN-MO5-ZUSATZ-INDIVIDUEL-FEST-01` | `sim5-korrektur-lohn@7771d0a42` | +3€ reposé dans `± Zusätze`, Elena relue 23€/h, provenance `eigen` |
| `BLANC-LOHN-CATALOGUE-FUNKTION-01` (22-23.10) | idem | cause identique, fermée dans le même geste |
| `BLANC-S1B-S004-S012-PROFIL-ADRESSE` | `sim5-remesure-s1b@0d2ae156f` | adresse saisie et persistée, M01-M03 |
| `BLANC-S1B-S038-JAMAIS-AUTOSERVICE` | idem | dépôt self-service PASS, M01-M03 |
| X16 (25 écarts du 21.10) | `sim5-remesure-s5@a2a236e17` | 0 écart, 6 langues × 2 largeurs × 17 écrans |
| `ABW-X18-DST-01` | idem | phrase de règle affichée et traduite correctement |
| `BL-X12-01` (350→9 lignes après rechargement) | idem | confirmé artefact de chargement, pas un défaut — 460 lignes stables |
| `ABW-MATERIAL-LAGERABGLEICH-GMSR-CROSS-BAUSTELLE-01` (candidat du 23.10) | `sim5-remesure-s4b@2f4390811` | **NON REPRODUIT** le 24.10 — candidat clos par non-reproduction, ne route rien vers O6 |

### Hors des 4 dénominateurs, mais réels — `verif-anforderungen-2410` (mesure ENGINE/vitest, pas BROWSER_STAGING)

Cette branche vérifie quatre Anforderungen ad hoc de le propriétaire (kraftstoff,
unterkunft, bestätigungen, bouton Plan senden), **hors du contrat des 436
étapes** — à ne pas confondre avec une fermeture d'instance SIM5.

| Écart | État | Source |
|---|---|---|
| Le dimanche précédant une semaine non envoyée, le MA peut déjà bestätigen | **Fermé** sur le train 11 | `verif-anforderungen-2410@b59756e36` |
| La semaine Plan senden s'ouvre le dimanche, pas le lundi de Berlin | **Fermé** sur `origin/kw44-releve@bee692b87` | idem |
| Le bouton Plan senden affirme à tort « Alle Eingeplanten haben den Plan erhalten » | **Fermé** sur `origin/kw44-releve@bee692b87` | idem |
| Le miroir serveur de la Weg-Toleranz (migration RPC) est écrit mais **non joué** | **Ouvert** | idem — `supabase/migrations/20261024150000_kraftstoff_weg_toleranz_rpc.sql`, non appliqué sur le staging |

### Hors des 4 dénominateurs, mais réel — `sim5-korrektur-lohn`, Grand scénario n°15

Ordre de d2/le propriétaire du 25.10 : mesurer le « Grand scénario n°15 — Lohn
complet », une exigence nommée dans `ANFORDERUNGEN-WORTLAUT.md:3178`, **hors
du contrat des 436 étapes** (aucune de ses huit lignes n'a d'ID dans
`paket/02-SOLL-144-ETAPES.json`) — à ne pas confondre avec une fermeture
d'instance SIM5.

| Constat | État | Source |
|---|---|---|
| 0 des 8 lignes du scénario n'a d'instance jouable | **Bloqué en amont** | `sim5-korrektur-lohn@7771d0a42` (25.10, build `index-BmqQyz9R.js`) — cause tracée à l'écran : aucune Schicht sur KW43/44/45 pour M01-M05 (recherche nominative 0/16, `/monat` vide, KW45 « Keine Schichten ») |
| Cause amont nommée | `BLANC-KORREKTUR-LOHN-S15-AUCUNE-SCHICHT-01` | même source — S028 (affectation du personnel) non posée ; propriétaires `p-rolle-einsatzleiter`/`p-rolle-master`, et `p-rolle-verwaltung` pour la ligne ⑧ du scénario |
| Ligne ③ du scénario sans règle de calcul dans le code | `BLANC-KORREKTUR-LOHN-S15-LIGNE-3-SANS-REGLE-01` | idem — pas un défaut mesuré, un trou de règle métier lu au code ; décision à prendre par le propriétaire avant toute instance (déjà listé en écart candidat ci-dessus) |

Ce scénario dépend de la même chaîne S028 qui bloque déjà 14 étapes et 5
oracles ailleurs dans ce document (voir ① « Bloqué en amont ») : sa
réouverture n'est pas un geste séparé, c'est la même cause.

## ③ Détail des verdicts posés, instance par instance, avec leur source

### Étapes — FAILED (6)

| ID | Source | Note |
|---|---|---|
| S013-M01 | sim5-remesure-s1@08a39f44d (25.10) | ABW-S013-S017-S019-S020-PERSISTANCE-RECONFIRME-24-10 : Speichern cliqué, zéro requête réseau |
| S013-M02 | sim5-remesure-s1@08a39f44d (25.10) | ABW-S013-S017-S019-S020-PERSISTANCE-RECONFIRME-24-10 : Speichern cliqué, zéro requête réseau |
| S017-M03 | sim5-remesure-s1@08a39f44d (25.10) | idem, même écart de persistance |
| S019-M01 | sim5-remesure-s1@08a39f44d (25.10) | idem |
| S020 | sim5-remesure-s1@08a39f44d (25.10) | idem |
| S053-M01 | sim5-remesure-s4@c72f5137d (24.10) | même écart que DEP-fuhrpark-M01 (ABW-FUHRPARK-03) : aucun véhicule affiché bien qu'assigné |

### Étapes — PASS (36)

| ID | Source | Note |
|---|---|---|
| S001 | sim5-remesure-s1@08a39f44d (25.10) | 16 comptes existent (indirect) |
| S002-M01 | sim5-remesure-s1@08a39f44d (25.10) | 5 fiches MA stables (indirect) |
| S002-M02 | sim5-remesure-s1@08a39f44d (25.10) | 5 fiches MA stables (indirect) |
| S002-M03 | sim5-remesure-s1@08a39f44d (25.10) | 5 fiches MA stables (indirect) |
| S002-M04 | sim5-remesure-s1@08a39f44d (25.10) | 5 fiches MA stables (indirect) |
| S002-M05 | sim5-remesure-s1@08a39f44d (25.10) | 5 fiches MA stables (indirect) |
| S004-M01 | sim5-remesure-s1b@0d2ae156f (25.10, lot 3) | adresse saisie et persistée (ferme BLANC-S1B-S004-S012-PROFIL-ADRESSE) |
| S004-M02 | sim5-remesure-s1b@0d2ae156f (25.10, lot 3) | adresse saisie et persistée (ferme BLANC-S1B-S004-S012-PROFIL-ADRESSE) |
| S004-M03 | sim5-remesure-s1b@0d2ae156f (25.10, lot 3) | adresse saisie et persistée (ferme BLANC-S1B-S004-S012-PROFIL-ADRESSE) |
| S005-M01 | sim5-remesure-s1@08a39f44d (25.10) | rôles assignés aux 5 (indirect) |
| S005-M02 | sim5-remesure-s1@08a39f44d (25.10) | rôles assignés aux 5 (indirect) |
| S005-M03 | sim5-remesure-s1@08a39f44d (25.10) | rôles assignés aux 5 (indirect) |
| S005-M04 | sim5-remesure-s1@08a39f44d (25.10) | rôles assignés aux 5 (indirect) |
| S005-M05 | sim5-remesure-s1@08a39f44d (25.10) | rôles assignés aux 5 (indirect) |
| S007 | sim5-remesure-s1@08a39f44d (25.10) | droits Kombinationen corrects, sigles renommés affichés |
| S009 | sim5-remesure-s1@08a39f44d (25.10) | KUNDE-MUSTER présent, type LNW=FWD conforme |
| S027 | sim5-remesure-s1@08a39f44d (25.10) | 3 chantiers Musterstadt A/B/C existent sur KW45 |
| S028-M01 | sim5-remesure-s1@08a39f44d (25.10) | Alice Muster (inéligible) correctement refusée, alerte lisible |
| S038-M01 | sim5-remesure-s1b@0d2ae156f (25.10, lot 3) | dépôt congé self-service, EINGEREICHT, ferme BLANC-S1B-S038-JAMAIS-AUTOSERVICE |
| S038-M02 | sim5-remesure-s1b@0d2ae156f (25.10, lot 3) | dépôt congé self-service, EINGEREICHT, ferme BLANC-S1B-S038-JAMAIS-AUTOSERVICE |
| S038-M03 | sim5-remesure-s1b@0d2ae156f (25.10, lot 3) | dépôt congé self-service, EINGEREICHT, ferme BLANC-S1B-S038-JAMAIS-AUTOSERVICE |
| S042-M02 | sim5-remesure-s1b@0d2ae156f (25.10, lot 3) | Krankmeldung, AU jointe, EINGEREICHT |
| S049-M01 | sim5-remesure-s1b@0d2ae156f (25.10, lot 3) | Vorschuss 150€, confirmé par le journal réseau (PATCH app_state + rpc glocke_senden) |
| S050-M03 | sim5-remesure-s1b@0d2ae156f (25.10, lot 3) | Gespräch, EINGEREICHT |
| S052 | sim5-remesure-s4@c72f5137d (24.10) | fiche véhicule, permis lié, TÜV-Ampel, Verbrauch paramétrés |
| S053-M05 | sim5-remesure-s4@c72f5137d (24.10) | Elena/SIM5-VC correctement liée |
| S055 | sim5-remesure-s4@c72f5137d (24.10) | Fahrzeugpostfach, ADAC, TÜV & Wartung confirmés pour les 3 véhicules SIM5 |
| S065-M03 | sim5-remesure-s5b@d0cc145e4 (24.10-25.10) | TRIP-B créé et corrigé (conducteur Cem/M03), relu identique après rechargement |
| S065-M04 | sim5-remesure-s5b@d0cc145e4 (24.10-25.10) | passagère Daria/M04 ajoutée à TRIP-B, relue après rechargement |
| S065-M05 | sim5-remesure-s5b@d0cc145e4 (24.10-25.10) | TRIP-C créé (conducteur Elena/M05), relu identique |
| S071-M01 | sim5-remesure-s1b@0d2ae156f (25.10, lot 3) | retour Material soumis, toast, conservation du stock respectée |
| S071-M02 | sim5-remesure-s1b@0d2ae156f (25.10, lot 3) | retour Material soumis, toast, conservation du stock respectée |
| S071-M03 | sim5-remesure-s1b@0d2ae156f (25.10, lot 3) | retour Material soumis, toast, conservation du stock respectée |
| S073-M01 | sim5-remesure-s1b@0d2ae156f (25.10, lot 3) | assistant 5 étapes mené jusqu'au récapitulatif correct (0,4km, 0,07€), refus propre « Monat 2026-10 ist abgeschlossen » (garde-fou hors périmètre, pas un écart) |
| S099 | sim5-remesure-s1@08a39f44d (25.10) | Datencenter fonctionnel (filtres, tri, recherche) sous Verwaltung |
| S108-M01 | sim5-remesure-s1b@0d2ae156f (25.10, lot 3) | Abweichung signalée (Erfasst), un seul signalement réel autorisé par d2 |

### Étapes — BLOCKED_ENV (22)

| ID | Source | Note |
|---|---|---|
| S081-M01 | sim5-remesure-s2@53391eaeb (24.10) | BLANC-S2-REMESURE-CH16-01 : inféré (chaîne S081/S082→S080→S028), non ré-écranné |
| S081-M02 | sim5-remesure-s2@53391eaeb (24.10) | BLANC-S2-REMESURE-CH16-01 : inféré (chaîne S081/S082→S080→S028), non ré-écranné |
| S081-M03 | sim5-remesure-s2@53391eaeb (24.10) | BLANC-S2-REMESURE-CH16-01 : inféré (chaîne S081/S082→S080→S028), non ré-écranné |
| S081-M04 | sim5-remesure-s2@53391eaeb (24.10) | BLANC-S2-REMESURE-CH16-01 : inféré (chaîne S081/S082→S080→S028), non ré-écranné |
| S081-M05 | sim5-remesure-s2@53391eaeb (24.10) | BLANC-S2-REMESURE-CH16-01 : inféré (chaîne S081/S082→S080→S028), non ré-écranné |
| S082-M01 | sim5-remesure-s2@53391eaeb (24.10) | idem |
| S082-M02 | sim5-remesure-s2@53391eaeb (24.10) | idem |
| S082-M03 | sim5-remesure-s2@53391eaeb (24.10) | idem |
| S082-M04 | sim5-remesure-s2@53391eaeb (24.10) | idem |
| S082-M05 | sim5-remesure-s2@53391eaeb (24.10) | idem |
| S084 | sim5-remesure-s2@53391eaeb (24.10) | BLANC-S2-REMESURE-S028-01 : S028 toujours non joué, /ln/kw45-2026 affiche « Niemand ist eingeplant » |
| S085 | sim5-remesure-s2@53391eaeb (24.10) | BLANC-S2-REMESURE-S028-01 : S028 toujours non joué, /ln/kw45-2026 affiche « Niemand ist eingeplant » |
| S086 | sim5-remesure-s2@53391eaeb (24.10) | BLANC-S2-REMESURE-S028-01 : S028 toujours non joué, /ln/kw45-2026 affiche « Niemand ist eingeplant » |
| S090-M01 | sim5-remesure-s2@53391eaeb (24.10) | même cause (S028 non joué), chaîne S090→S028 |
| S090-M02 | sim5-remesure-s2@53391eaeb (24.10) | même cause (S028 non joué), chaîne S090→S028 |
| S090-M03 | sim5-remesure-s2@53391eaeb (24.10) | même cause (S028 non joué), chaîne S090→S028 |
| S090-M04 | sim5-remesure-s2@53391eaeb (24.10) | même cause (S028 non joué), chaîne S090→S028 |
| S090-M05 | sim5-remesure-s2@53391eaeb (24.10) | même cause (S028 non joué), chaîne S090→S028 |
| S092 | sim5-remesure-s2@53391eaeb (24.10) | même cause (S028 non joué) |
| S093 | sim5-remesure-s2@53391eaeb (24.10) | même cause (S028 non joué) |
| S094 | sim5-remesure-s2@53391eaeb (24.10) | même cause (S028 non joué) |
| S095 | sim5-remesure-s2@53391eaeb (24.10) | même cause (S028 non joué) |

### Étapes — BLOCKED_CALENDAR (39)

| ID | Source | Note |
|---|---|---|
| S046-M03 | sim5-remesure-s1b@0d2ae156f (25.10, lot 3) | sondé : Plan KW45 non publié, « keine Einsätze » |
| S048-M03 | sim5-remesure-s1b@0d2ae156f (25.10, lot 3) | sondé : « DIESE WOCHE KEINE EINGEPLANTEN SCHICHTEN » |
| S051-M01 | sim5-remesure-s1b@0d2ae156f (25.10, lot 3) | aucune Schicht du jour (24.10, samedi) — bloqué calendaire tant qu'aucune Schicht du jour n'existe |
| S051-M02 | sim5-remesure-s1b@0d2ae156f (25.10, lot 3) | aucune Schicht du jour (24.10, samedi) — bloqué calendaire tant qu'aucune Schicht du jour n'existe |
| S051-M03 | sim5-remesure-s1b@0d2ae156f (25.10, lot 3) | aucune Schicht du jour (24.10, samedi) — bloqué calendaire tant qu'aucune Schicht du jour n'existe |
| S051-M04 | sim5-remesure-s1c@7b2319393 (25.10) | idem, samedi 24.10 sans Schicht |
| S051-M05 | sim5-remesure-s1c@7b2319393 (25.10) | idem, samedi 24.10 sans Schicht |
| S126-M01 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN (02-06.11) encore future au 24.10 |
| S126-M02 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN (02-06.11) encore future au 24.10 |
| S126-M03 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN (02-06.11) encore future au 24.10 |
| S126-M04 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN (02-06.11) encore future au 24.10 |
| S126-M05 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN (02-06.11) encore future au 24.10 |
| S127-M01 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S127-M02 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S127-M03 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S127-M04 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S127-M05 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S128-M01 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S128-M02 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S128-M03 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S128-M04 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S128-M05 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S129-M01 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S129-M02 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S129-M03 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S129-M04 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S129-M05 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S130-M01 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S130-M02 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S130-M03 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S130-M04 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S130-M05 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S131-M01 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S131-M02 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S131-M03 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S131-M04 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S131-M05 | sim5-remesure-s2@53391eaeb (24.10) | semaine FIN encore future |
| S137 | sim5-remesure-s2@53391eaeb (24.10) | clôture mensuelle possible seulement à partir du 30.11.2026 |
| S138 | sim5-remesure-s2@53391eaeb (24.10) | clôture mensuelle possible seulement à partir du 30.11.2026 |

### Étapes — SOLL_TO_DECIDE (1)

| ID | Source | Note |
|---|---|---|
| S063-M04 | sim5-remesure-s1c@7b2319393 (25.10) | écriture réelle « Problem melden » réussie sans logement assigné, 2 lectures possibles (écart ou choix assumé) — tranchage demandé à d2/le propriétaire, pas encore rendu |

### Contrôles de profil — FAILED (2)

| ID | Source | Note |
|---|---|---|
| DEP-fahrgemeinschaft-M01 | sim5-remesure-s5b@d0cc145e4 (24.10-25.10) | E1 : TRIP-A existe mais sans le passager M02 attendu par la fixture — candidat non arbitré, signalé à la coordination |
| DEP-fuhrpark-M01 | sim5-remesure-s4@c72f5137d (24.10) | ABW-FUHRPARK-03 reconfirmé — « niemand zugeordnet » malgré Übernahme signée ; re-confirmé une 3e fois par S1B sur un nouveau build (index-BofGVxvM.js) |

### Contrôles de profil — PASS (24)

| ID | Source | Note |
|---|---|---|
| DEP-fahrgemeinschaft-M03 | sim5-remesure-s5b@d0cc145e4 (24.10-25.10) | conducteur/passagère retrouvés avec identité, véhicule et période justes |
| DEP-fahrgemeinschaft-M04 | sim5-remesure-s5b@d0cc145e4 (24.10-25.10) | conducteur/passagère retrouvés avec identité, véhicule et période justes |
| DEP-fahrgemeinschaft-M05 | sim5-remesure-s5b@d0cc145e4 (24.10-25.10) | conducteur/passagère retrouvés avec identité, véhicule et période justes |
| DEP-fuhrpark-M05 | sim5-remesure-s4@c72f5137d (24.10) | SIM5-VC bien assigné (observation secondaire non tranchée sur une colonne Führerschein-Datenbank, sans conséquence) |
| DEP-lnb-M01 | sim5-remesure-s2@53391eaeb (24.10) | idem |
| DEP-lnb-M02 | sim5-remesure-s2@53391eaeb (24.10) | idem |
| DEP-lnb-M03 | sim5-remesure-s2@53391eaeb (24.10) | idem |
| DEP-lnb-M04 | sim5-remesure-s2@53391eaeb (24.10) | idem |
| DEP-lnb-M05 | sim5-remesure-s2@53391eaeb (24.10) | idem |
| DEP-lohn-M01 | sim5-remesure-s2@53391eaeb (24.10) | 10/10 PASS (menu + écrans interdits, niveau porte) — méthodologie identique à S3 (voir note méthodologique) |
| DEP-lohn-M02 | sim5-remesure-s2@53391eaeb (24.10) | 10/10 PASS (menu + écrans interdits, niveau porte) — méthodologie identique à S3 (voir note méthodologique) |
| DEP-lohn-M03 | sim5-remesure-s2@53391eaeb (24.10) | 10/10 PASS (menu + écrans interdits, niveau porte) — méthodologie identique à S3 (voir note méthodologique) |
| DEP-lohn-M04 | sim5-remesure-s2@53391eaeb (24.10) | 10/10 PASS (menu + écrans interdits, niveau porte) — méthodologie identique à S3 (voir note méthodologique) |
| DEP-lohn-M05 | sim5-remesure-s2@53391eaeb (24.10) | 10/10 PASS (menu + écrans interdits, niveau porte) — méthodologie identique à S3 (voir note méthodologique) |
| DEP-material-M01 | sim5-remesure-s4b@2f4390811 (24.10) | les 5 passent de BLOCKED_ENV à PASS : identité+période confirmées au Journal pour les 5 sujets |
| DEP-material-M02 | sim5-remesure-s4b@2f4390811 (24.10) | les 5 passent de BLOCKED_ENV à PASS : identité+période confirmées au Journal pour les 5 sujets |
| DEP-material-M03 | sim5-remesure-s4b@2f4390811 (24.10) | les 5 passent de BLOCKED_ENV à PASS : identité+période confirmées au Journal pour les 5 sujets |
| DEP-material-M04 | sim5-remesure-s4b@2f4390811 (24.10) | les 5 passent de BLOCKED_ENV à PASS : identité+période confirmées au Journal pour les 5 sujets |
| DEP-material-M05 | sim5-remesure-s4b@2f4390811 (24.10) | les 5 passent de BLOCKED_ENV à PASS : identité+période confirmées au Journal pour les 5 sujets |
| DEP-unterkunft-M01 | sim5-remesure-s5@a2a236e17 (24.10) | 10/10 PASS (menu 17/17, 0/24 interdits servis) — avant repartage de comptes |
| DEP-unterkunft-M02 | sim5-remesure-s5@a2a236e17 (24.10) | 10/10 PASS (menu 17/17, 0/24 interdits servis) — avant repartage de comptes |
| DEP-unterkunft-M03 | sim5-remesure-s5@a2a236e17 (24.10) | 10/10 PASS (menu 17/17, 0/24 interdits servis) — avant repartage de comptes |
| DEP-unterkunft-M04 | sim5-remesure-s5@a2a236e17 (24.10) | 10/10 PASS (menu 17/17, 0/24 interdits servis) — avant repartage de comptes |
| DEP-unterkunft-M05 | sim5-remesure-s5@a2a236e17 (24.10) | 10/10 PASS (menu 17/17, 0/24 interdits servis) — avant repartage de comptes |

### Contrôles de profil — BLOCKED_ENV (5)

| ID | Source | Note |
|---|---|---|
| DEP-qm-M01 | sim5-remesure-s2b@3f37a44a3 (24.10) | aucun Abweichung du monde SIM5 n'est encore rattaché à un salarié M01-M05 |
| DEP-qm-M02 | sim5-remesure-s2b@3f37a44a3 (24.10) | aucun Abweichung du monde SIM5 n'est encore rattaché à un salarié M01-M05 |
| DEP-qm-M03 | sim5-remesure-s2b@3f37a44a3 (24.10) | aucun Abweichung du monde SIM5 n'est encore rattaché à un salarié M01-M05 |
| DEP-qm-M04 | sim5-remesure-s2b@3f37a44a3 (24.10) | aucun Abweichung du monde SIM5 n'est encore rattaché à un salarié M01-M05 |
| DEP-qm-M05 | sim5-remesure-s2b@3f37a44a3 (24.10) | aucun Abweichung du monde SIM5 n'est encore rattaché à un salarié M01-M05 |

### Transversaux — PASS (4)

| ID | Source | Note |
|---|---|---|
| X12-PERSIST | sim5-remesure-s5@a2a236e17 (24.10) + sim5-remesure-s5b@d0cc145e4 (24.10-25.10) | 460 lignes stables avant/après rechargement (artefact de chargement écarté, pas un défaut) ; favoris/Regeln confirmés persistants. Note : le sous-cas « langue au device, pas au compte » reste une décision déjà tranchée SOLL_TO_DECIDE par le propriétaire (fix/ABW-X12-PERSIST-01.md), non remise en cause ici. |
| X15-EMPTY | sim5-remesure-s5@a2a236e17 (24.10) | distinction inconnu/vide/zéro confirmée sur /fahrgemeinschaft — relevé identique au 21.10, non périmé. Évidence limitée au domaine unterkunft/fahrgemeinschaft ; pas de corroboration trouvée sur les autres domaines. |
| X16-LANG | sim5-remesure-s5@a2a236e17 (24.10) + sim5-remesure-s5b@d0cc145e4 (24.10-25.10) | 0 écart (6 langues × 2 largeurs × 17 écrans, confirmé FIXED) ; 375px confirmé sans recouvrement réel (artefact de capture écarté) |
| X18-DST | sim5-remesure-s5@a2a236e17 (24.10) | phrase de règle affichée et traduite correctement en de/fr/ro ; confirmé FIXED |

### Transversaux — BLOCKED_ENV (1)

| ID | Source | Note |
|---|---|---|
| X03-LIVE-RIGHT | sim5-remesure-s3@538c74091 (24.10) | attend toujours une main master/chefin/teamleiter habilitée (DARF_RECHTE_AENDERN), terrain prêt (cible serveur nommée, latences écrites) |

### Oracles numériques — PASS (3)

| ID | Source | Note |
|---|---|---|
| MATERIAL-STOCK-ISSUED | sim5-remesure-s4b@2f4390811 (24.10) | loi de conservation vérifiée sur 34 articles (0 rupture) ; le scénario fixture exact (3/5/10 pièces) n'est plus ré-isolable après tant de passes cumulées, mais la loi tient — PASS explicite de S4B |
| MATERIAL-STOCK-PARTIAL | sim5-remesure-s4b@2f4390811 (24.10) | loi de conservation vérifiée sur 34 articles (0 rupture) ; le scénario fixture exact (3/5/10 pièces) n'est plus ré-isolable après tant de passes cumulées, mais la loi tient — PASS explicite de S4B |
| MATERIAL-STOCK-RETURNED | sim5-remesure-s4b@2f4390811 (24.10) | loi de conservation vérifiée sur 34 articles (0 rupture) ; le scénario fixture exact (3/5/10 pièces) n'est plus ré-isolable après tant de passes cumulées, mais la loi tient — PASS explicite de S4B |


## Ce que ce document ne fait pas

- Il ne mesure rien : chaque ligne ci-dessus cite une mesure déjà faite par
  une autre ligne, jamais une nouvelle.
- Il ne tranche aucune des cinq ambiguïtés méthodologiques ci-dessus : elles
  sont nommées pour que la coordination décide, pas absorbées dans un total.
- Il ne corrige pas `RUN/COUVERTURE.md` ni `RUN/IST-observations.json` : ce
  sont des fichiers partagés par les douze lignes, et la fusion des
  `RUN/ist/*.json` de chaque branche (ou l'écriture de `IST-observations.json`
  au nom des douze lignes) reste un geste de fonte, pas de ce dépouillement.
- Pour tout item encore listé NOT_RUN ci-dessus sans cause nommée
  (« aucune branche dépouillée n'en parle ») : cela signifie exactement
  cela, pas plus — aucune des douze branches lues ne mentionne cet id.
  Une autre branche non listée par d2, ou un fichier non lu ici, peut
  encore porter sa mesure.
