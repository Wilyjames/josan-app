# AUDIT FINAL V2 — exigence par exigence, la preuve livrée et son état (C, 19.12.2026)

Ordre COORD 00:38 (« à la fin du concept, audit profond des oublis, erreurs, manques »). Livré **par tranches** ; cette
tranche couvre **§00 à §11** (concept lignes 1–877). Les tranches §12–§20 suivent.

**Ce document ne refait pas les chapitres d'audit du compte 2 : il les cite.** Il ajoute ce qu'aucun d'eux ne dit : **où en
est chaque écart aujourd'hui**, c'est-à-dire si sa correction est en prod, dans la pose m, dans la pose n ou nulle part, et si
la correction atteint l'écran que le concept décrit. Aucun code, aucune migration, aucune clé touchée.

## Références (toutes relues le 19.12 entre 00:40 et 01:20 UTC)

| Quoi | Où | sha |
|---|---|---|
| Concept | `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` (1 800 lignes) | sur `reprise/pose-1218-m` |
| ÉTUDE-1 (§00–§11, 429 exigences E1-001…E1-429) | `docs/plan-1217/etude-v2/ETUDE-1-concept-001-877.md`, branche `reprise/etude-v2-1-1218` | `71cf612f39` |
| Audits du compte 2, §00–§08 et §10.4, §11 | `docs/plan-1217/audit/AUDIT-*.md`, branche `reprise/c2-403-c2-1219` | `7d1e2cfca2` |
| Audits du compte 2, §09–§10, §10.1/10.2/16.5, §10.5/§12 | même dossier, branche `reprise/besoins-c2-1218` | `af7f886ac3` |
| **Prod** | tête déployée citée par COORD | `89ca6594d4` |
| Clés en prod | `docs/plan-1217/einstellung/read_from-prod.json` (relevé du 18.12, **21:48 Berlin** : avant `fix:v2_geld_sicht_1218`, allumée à 22:19:22Z) | `reprise/plan-1217` |
| **Pose m** | `reprise/pose-1218-m` | `e1543740a3` |
| **Pose n** (essai) | `reprise/pose-1218-n-essai` ; liste `docs/plan-1217/POSE-N-LISTE.md` | `2dabda9b7e` |
| Couverture des clés par les bancs | `docs/couverture-1218/COUVERTURE-POSE-M.md`, `scripts/couverture-1218/cles.mjs` | `reprise/c-couverture-1218` `cf7c38990f` |

**États** :
- **prod** = le code est dans `89ca6594d4` **et** la clé y est « an » ;
- **prod (AUS)** = le code est en prod, mais sa clé est absente ;
- **pose m** / **pose n** = le code est dans cette pose (clé AUS sauf mention du document d'allumage) ;
- **fehlt** = ni code ni branche.

Quand seule la règle de calcul existe et qu'aucun écran ne l'appelle, l'état est suivi de **« · écran fehlt »** : pour le
concept, l'exigence n'est pas tenue, puisqu'elle décrit ce que l'écran montre.

**Classes (échelle unique de ce document)** :
- **OUBLI** = rien n'existe ;
- **ERREUR** = le code fait ou dit autre chose ;
- **MANQUE** = partiel, dont le cas « moteur sans écran » ;
- **LANGUE** = texte non allemand à l'écran.

C'est l'échelle de AUDIT-00-01 à AUDIT-08 et AUDIT-11. **Trois chapitres du compte 2 emploient l'échelle inverse** (OUBLI = « un
détail manque », MANQUE = « rien dans le code ») : AUDIT-09-10 (l. 8-9), AUDIT-10-1-10-2-16-5 (l. 8-9) et AUDIT-10-5-12
(l. 7-8). Leurs verdicts sont **reclassés** ici, et la classe d'origine est donnée entre parenthèses. → **T1**.

---

## Constats transversaux (tranche §00–§11)

- **T1 · Deux échelles de classement dans les audits du compte 2.** OUBLI et MANQUE sont inversés dans trois chapitres (voir
  ci-dessus). Additionner les bilans des chapitres sans reclasser donne de faux totaux. Classe : **ERREUR** (documentaire).
- **T2 · Aucune correction des audits du compte 2 n'est en prod.** La seule exception est `fix:v2_geld_sicht_1218`
  (`reprise/fix-geld-sicht-1218` `9d602cf4fd`, en prod et allumée). Les branches `c2-audit-00-01`, `-02-03`, `-04-05`, `-06`,
  `-07`, `-08` et `-11` ne sont que dans la **pose n**. `p-audit-09-10`, `quellen-r3e4`, `quellen-lots` et `v2-terrain-r10` sont
  dans les poses **m et n**. `c2-audit-10-4-1219` n'est fusionnée nulle part en tant que branche. Son contenu arrive dans la pose
  n par `reprise/v2-mz-audit104-1218` (`6d32d6b8d7`, POSE-N-LISTE n° 21), avec un banc déplacé
  (`ansicht/mz/__tests__/mz-audit104-1218.test.jsx`). Vérifié avec `git merge-base --is-ancestor` pour chaque tête.
- **T3 · La moitié des corrections « moteur » n'a pas d'écran.** Fonctions ajoutées par les audits, présentes dans la pose n,
  et que **aucun fichier `ansicht/`, `components/` ni `.jsx`** n'appelle (`git grep` sur `2dabda9b7e`) :
  - `fuenfFragen`, `dienstStand`, `dienstZaehlen`, `belegteEntlastung`, `verbessertOderVerlagert` (§01) ;
  - `ablaeufeNachDossier`, `katalogeVergleichen` (§02), et `vergleichBericht` (§02, plus ancien) ;
  - `tauschVerlauf`, `belegStand` (§04-05) ;
  - `messwertVoll62`, `gewinnMarginalVoll`, `verlustMitKorrekturen` (§06) ;
  - `antwortWirkung` (§07) ;
  - `betraegeFuer`, `reserveSollPruefen`, `aenderungsLast`, `erwerbWirkung` (§08) ;
  - `abwesendeKonten` (§11) ;
  - `ersterSchirm` (§10.4 E-1/E-2), dont le relais `mitAudit104` n'est pas monté ;
  - `fuerKanal` (§10.1/16.5).

  Chacune corrige la règle de calcul, mais pas ce que la personne voit. Les « BESOIN COMPTE 1 » des chapitres sont **tous encore
  ouverts**, sauf ceux cités comme livrés dans les tableaux ci-dessous. Classe : **MANQUE**.
- **T4 · En prod, le chemin « données réelles » ne vérifie toujours que le personnel.** `anschluss/echt.js:151` et
  `anschluss/lage.js:18` : `DOMAENEN = ["personal"]`. `gesamtEcht.js:34` ajoute `fahrzeug`, `bett` et `material` par Schicht,
  mais **pas le bureau** (`bueroPruefen`, `ressourcen/buero.js:43`, n'est pas appelé par `gesamtPruefen`). Classe : **MANQUE**.
  Voir le grave n° 3.
- **T5 · Le relevé des clés de prod date du 18.12 à 21:48.** Il ne montre ni `fix:v2_geld_sicht_1218` (allumée à 22:19:22Z)
  ni `fix:abwesenheit_fremd_maid_1218` (22:26:03Z). Toute conclusion « clé absente en prod » ci-dessous vaut **à cette heure**
  et doit être rejouée sur un relevé frais avant décision (bloc 0 des documents d'allumage).

- **T6 · Les clés des audits du compte 2 ne sont dans aucun document d'allumage.** Aucun des fichiers
  `docs/plan-1217/allumage-pose-*.md` ne cite : `concept:v2_versprechen_1219`, `v2_bildschirme_1219`, `v2_audit_04_05_1219`,
  `v2_wahrheit06_1219`, `v2_antwort_1219`, `v2_ressourcen_1219`, `v2_ziel_rahmen_1219`, `v2_audit11_1219`, `v2_arbeit_1219`,
  `v2_audit_10_4_1219`, `v2_audit_terrain_1218` (`grep` sur `reprise/plan-1217`). Même posées, ces corrections resteraient
  éteintes. Classe : **OUBLI** (pose). Plusieurs n'ont de sens qu'avec un écran (T3) : les ajouter seules ne rendrait rien visible.

---

## Les 10 manques les plus graves de l'ÉTUDE-1 (§17), au 19.12

| # | Manque (ÉTUDE-1, 18.12 ~15:30) | État au 19.12 | Classe aujourd'hui |
|---|---|---|---|
| 1 | Rien de la V2 n'est visible en prod | Les 11 clés moteur `concept:v2_*_1216` sont « an » en prod. Les écrans (`v2_ecran_lage_1217`, `_lage_voll_1218`, `_wochenplan_1217`, `_dossier_1217`, `_vergleich_1217`, `_krise_1217`, `_mz_1217`, `_terrain_1217`, `v2_ergebnis_1218`, `v2_libellen_1218`) sont **dans le code de prod, clés absentes** (relevé 21:48). Leur allumage est écrit (`allumage-pose-l-reste.md` B.2–B.14) mais n'est pas fait. | **MANQUE** · prod (AUS) |
| 2 | CONTREDIT : le chemin réel ignore `hotfix:abdeckung_1214` | **Corrigé.** `echt.js:68` et `:78` en prod (`abdeckungAn` transmis), `echt.js:74/86/97` dans la pose m. Pas une régression : l'appel est passé dans `laufSchluessel`. | levé · prod |
| 3 | Sur le réel, seul le personnel est vérifié | **Partiel** : véhicules, lits et matériel par Schicht (`gesamtEcht.js:34`) ; le bureau n'est toujours pas vérifié (T4) | **MANQUE** · pose n |
| 4 | Pose k sans juges (RAC-F) | Les juges sans paie sont en prod (`RICHTER_OHNE_LOHN`, `echt.js:78`) | levé · prod |
| 5 | La Lage V2 n'a que sa phrase du haut | `V2LageVoll.jsx` (en-tête, liste, bascule, sources) est en prod sous `concept:v2_ecran_lage_voll_1218`, clé absente. Les compléments L1/L2/L4 (`lage_kopf_details`, `lage_gesten`, `bedingungen_libell`) sont dans la pose m, AUS (allumage-pose-m § 3–5). | **MANQUE** · prod (AUS) + pose m |
| 6 | Pas d'écran jumeau inversé, résilience, stratégie, épreuve, 16 h 40 | Écrans D-2 et suite (`ecran_steuerung`, `_szenarien`, `_modi`, `zwilling_suite`, `krise_voll`) dans la pose m. Strategie et Büro sur données réelles : `concept:v2_zwilling_echt_1218` (pose n, EN ATTENTE, allumage-pose-n § 11.7). | **MANQUE** · pose m / pose n |
| 7 | Pas de prix pour renforts et location | Toujours **aucun prix réel**. L'exercice montre « Beispielpreis (Testdaten) » aux profils Geld seulement (`concept:v2_krise_finition_1218`, pose m). La décision du prix appartient à la Chefin (ÉTUDE-1 lot H n° 1) et n'a pas été prise. | **OUBLI** (donnée) · décision ouverte |
| 8 | Pas de lien profond planning → dossier, pas de « Warum? » | `concept:v2_warum_1218` est **dans le code de prod, clé absente** (pose l reste B.6). Lien `?v2fall=` lu par le Wochenplan V2. Le retour ne restitue ni les filtres ni la position (AUDIT-09-10 l. 56). | **MANQUE** · prod (AUS) |
| 9 | `verdiktFuer` n'est pas appelé par les écrans réels | Inchangé : seuls `anschluss/sicht.js` et `propagation/sichtbarkeit.js` le nomment, en prod comme dans la pose n. Un site masqué reste visible, car l'app n'a **aucun périmètre par chantier** (AUDIT-10-1… n° 9). | **MANQUE** · décision (périmètre) |
| 10 | Modèle d'engagement incomplet (nature, LV, priorité) | `modell/auftrag.js:22-29` (fest / rahmen / angefragt / hypothese) est en prod sous `concept:v2_modell_1218` (clé absente). La **priorité contractuelle** manque toujours dans le contrat (AUDIT-07 §7.5 n° 2, non corrigé). | **MANQUE** · prod (AUS) |

---

## §00 · Synthèse, lecture, convention — AUDIT-00-01 (13 exigences, toutes OK)

Rien à ajouter : 13/13 OK, avec leurs preuves (AUDIT-00-01 l. 15-26). Aucun écart.

## §01 · La promesse du jumeau V2 — AUDIT-00-01 (23 exigences)

18 OK (AUDIT-00-01 l. 33-53). Écarts (branche `reprise/c2-audit-00-01-1219` `c4f18454a4`, clé `concept:v2_versprechen_1219`,
fiche `docs/schalter/concept-v2-versprechen-1219.md`) :

| Id | Exigence (ligne du concept) | Classe | Ce qui est livré | État |
|---|---|---|---|---|
| 1.1d | Le premier écran répond aux cinq questions, dans l'ordre (l. 94) | OUBLI | `versprechen/versprechen.js` `fuenfFragen` | pose n · **écran fehlt** |
| 1.2b | Prêtes / fragiles / empêchées / **à vérifier**, avec chemin de résolution | ERREUR + MANQUE | `dienstStand`, `dienstZaehlen`. L'écran groupe toujours `zu_bestaetigen` sous « fragil » (`ansicht/lage/modell.js:24`, pose n). Le compteur « Quellen prüfen · N » (L1, `lage_kopf_details`) ne remplace pas le 4ᵉ groupe. | pose n · **écran : ERREUR ouverte** |
| 1.3e | Le mois suivant : amélioré ou seulement déplacé ? | OUBLI | `verbessertOderVerlagert` | pose n · **écran fehlt** |
| 1.4a | Gain en heures → quelles vacations, quand, sous quelles conditions, avec quelle preuve | MANQUE | `belegteEntlastung` | pose n · **écran fehlt** |
| 1.4b | Sinon, piste à vérifier | MANQUE | « Prüfhinweis: … erst prüfen » (même fonction) | pose n · **écran fehlt** |

## §02 · Ce que montrent les écrans — AUDIT-02-03 (10 écarts)

Branche `reprise/c2-audit-02-03-1219` `877d6372e5`, clé `concept:v2_bildschirme_1219`. Les exigences conformes sont dans
AUDIT-02-03.

| Id | Exigence | Classe | Ce qui est livré | État |
|---|---|---|---|---|
| 2.1c | Entscheidungen & Abläufe : étapes regroupées par dossier ; trois compteurs séparés (l. 137) | OUBLI | `bildschirme.js` `ablaeufeNachDossier` | pose n · **écran fehlt** |
| 2.1d | Mein digitaler Zwilling : trois catégories (l. 138) | MANQUE | moteur (AUDIT-02-03 l. 19) ; écran MZ : voir §10.4 E-2/E-3 | pose n · écran partiel |
| 2.2d | Bannière + trois gestes (l. 149-151) | MANQUE | rien de neuf ; « Retrouver les annulations » renvoie encore vers l'écran V1 | **fehlt** |
| 2.2e | Annulée : sort du besoin net à sa date d'effet, reste visible en réconciliation (l. 153) | MANQUE | moteur `zeit/lage.js:44,53` ; aucun écran V2 ne transmet `storniert` ni `wirksamAb` (vérifié dans `ansicht/`, pose n) | **écran fehlt** |
| 2.2f | Vacation travaillée sans confirmation → anomalie (l. 153) | MANQUE | moteur `zeit/lage.js:55` ; non affiché | **écran fehlt** |
| 2.2g | Texte allemand | **LANGUE** | `ansicht/lage/V2LageVoll.jsx:84` : « Stornos stehen in « Schichten prüfen » » garde ses guillemets **français** dans la pose n | **ouvert** · pose n |
| 2.3b | « gemeinsame Besetzung noch offen » seulement si le contrôle commun n'a pas tourné | ERREUR | `zeit/lage.js:72` le dit toujours (pose n). Libellé corrigé dans `ansicht/libellen/modell.js:22-26` (prod, `concept:v2_libellen_1218` AUS). | **ouvert** (moteur) |
| 2.4c | Chaque résultat : recalculés, inchangés, sources non lues (l. 168) | MANQUE | `zeit/lage.js:82` `vergleichBericht`, **aucun appelant** | **écran fehlt** |
| 2.4d | Prognose gegen Ist : contre le plan relu **et** contre l'exécution documentée (l. 169) | MANQUE | `bildschirme.js` `prognoseGegenIst` (à ne pas confondre avec `unterkunft/buchhaltung.js`, homonyme) ; l'écran V1 `q2rest/PrognoseIstKarte.jsx` reste sur le plan seul | pose n · **écran fehlt** |
| 2.5b | 1 535 / 3 116 / 765 : comparer les identifiants avant un taux (l. 175) | OUBLI | `bildschirme.js` `katalogeVergleichen` | pose n · **écran fehlt** |

## §03 · Le socle existant et ses limites — AUDIT-02-03

Aucun écart au-delà de ceux du §02 (AUDIT-02-03, bilan l. 73). Les six limites du socle sont tenues en prod par les correctifs
V1 du 15.12 (AUDIT-00-01 0.2–0.7 ; ÉTUDE-1 § 15, point 2).

## §04 et §05 · Intégré / à vérifier ; objets et dépendances — AUDIT-04-05

Branche `reprise/c2-audit-04-05-1219` `abadfc75f1`, clé `concept:v2_audit_04_05_1219`. Bilan du chapitre : 3 corrigés,
5 signalés (AUDIT-04-05 l. 11-15).

| Exigence | Classe | Ce qui est livré | État |
|---|---|---|---|
| Planning : accord · inscription · confirmation au salarié · résultat (4 états) | MANQUE | `ausfuehrung/tauschVerlauf.js` | pose n · **écran fehlt** |
| N28 : pièce reçue · association confirmée · contrôle · acceptation | OUBLI | `dossier/belegStand.js` | pose n · **écran fehlt** |
| 5.5 Toute vue affiche son état de travail | MANQUE | `ansicht/ArbeitsstandMarke.jsx`, monté dans 7 écrans (`V2Dossier`, `V2Krise`, `V2LageKopf`…) | pose n · **écran livré** |
| LN : transporter objet, version, cas, **échéance et retour attendu** | MANQUE | rien (`warum/modell.js:91` `fallLink` sans échéance ni retour) | **fehlt** |
| T08 : bande premium à chaque largeur | MANQUE | rien (banc de largeur absent) | **fehlt** |
| T12 : rapprocher les alertes d'une même cause (`LvWaechter` non relié) | MANQUE | rien | **fehlt** |
| Tuile → dossier + période + retour, prouvé ensemble | MANQUE | rien (hôtes épinglés) | **fehlt** |
| 5.3 Un seul vocabulaire de la relation | ERREUR | **inchangé** dans la pose n : `dossier/beziehung.js:17` `alternativ/fakultativ/provisorisch` ≠ `zeit/vertraege.js:19` `alternative/optional/vorlaeufig` | **ouvert** |
| Argent : aucune promesse d'envoi des pièces après 72 h | ERREUR (signalée) | serveur : jamais automatique (`20261214160200`) ; la phrase client est encore à vérifier (AUDIT-04-05 l. 34) | **à rejouer** |

## §06 · La vérité des chiffres — AUDIT-06

Branche `reprise/c2-audit-06-1219` `206b3d17ef` (module `modell/wahrheit06.js`), clé `concept:v2_wahrheit06_1219`.

| Id | Exigence | Classe | Ce qui est livré | État |
|---|---|---|---|---|
| A06-1 | Estimée : ≈, méthode, intervalle **si disponible** | ERREUR | `messwertVoll62` | pose n · **écran fehlt** |
| A06-2 | Réserves consommées et effets sur le lendemain | MANQUE | `gewinnMarginalVoll` | pose n · **écran fehlt** |
| A06-3 | Sans source indépendante : « base planning » **et** couverture manquante | MANQUE | `bedarfsDeckungLuecke`, appelé par `ansicht/tafel/tafelWelt.js` | pose n · écran (Tafel) |
| A06-4 | Conserver les corrections | MANQUE | `verlustMitKorrekturen` | pose n · **écran fehlt** |
| A06-5 | Rouge seulement avec **une date et un responsable** | MANQUE | **non corrigé** : `zeit/zahlen.js:155` « überfällig · zuständig: X », sans date (pose n) | **ouvert** |
| A06-6 | Geste 2 : même périmètre (dates, sites, annulations, version, dernier maillon) | MANQUE | **non corrigé** (`zahlen.js:173`, `l0:104`) | **ouvert** |
| A06-7 | « 72 h attestées sur 80 h mesurables … 20 h sans mesure » | OUBLI | corrigé dans `wahrheit06.js` (PRÊT 2) | pose n · **écran fehlt** |
| A06-8 | Au clic, les deux responsables voient les mêmes identifiants | MANQUE | moteur `distinkt67.js:49` ; **aucun écran** | **écran fehlt** |

## §07 · Le moteur de faisabilité globale — AUDIT-07

Branche `reprise/c2-audit-07-1219` `a4b2a8a97d`, clés `concept:v2_antwort_1219` et `concept:v2_ressourcen_1219`.

| Exigence (AUDIT-07) | Classe | Ce qui est livré | État |
|---|---|---|---|
| 7.4 n° 5 : personne sans réponse jamais « disponible avec certitude », **effet du oui et du non** | OUBLI | `personal/antwortWirkung.js` | pose n · **écran fehlt** |
| 7.5 n° 6 : candidats incertains gardés pour une seconde simulation conditionnelle | OUBLI | même fichier | pose n · **écran fehlt** |
| « Prêt » dit **les versions lues** | MANQUE | `anfrage.js:200` (« Gelesene Stände: … ») | pose n |
| n° 7 : bureau, titulaire ou suppléant, avant le délai | MANQUE | **non corrigé** : `bueroPruefen` hors de `gesamtPruefen` ; la source passe par un fichier de la liste paie (jamais ouvert) | **ouvert** (T4) |
| n° 9 : préférences véhicule / matériel / projet / bureau | MANQUE | **non corrigé** : aucune de ces grandeurs n'est lue dans l'app | **fehlt** (donnée) |
| 7.5 n° 2 : **priorité contractuelle** par poste | MANQUE | **non corrigé** (aucun champ dans `kern/vertrag.js`) | **fehlt** |
| Cohérence documentaire : `ressourcen/kalender.js:11` cite une fiche inexistante | ERREUR | **inchangé** dans la pose n (`concept-v2-ressourcen-kalender-1219.md` au lieu de `concept-v2-ressourcen-1219.md`) | **ouvert** (commentaire) |

## §08 · Le jumeau inversé et la résilience — AUDIT-08

Branche `reprise/c2-audit-08-1219` `494af229ab`, clé `concept:v2_ziel_rahmen_1219`.

| Exigence | Classe | Ce qui est livré | État |
|---|---|---|---|
| Destinataires : **qui peut voir les montants** | OUBLI | `ziel/rahmen.js` `betraegeFuer` ; **aucun appelant d'écran**. Aux écrans, la règle effective est `fix:v2_geld_sicht_1218` (prod) | pose n · écran par geld_sicht |
| ④ Réserve **définie par la direction** | MANQUE | `reserveSollPruefen` (défaut 1) | pose n · **écran fehlt** |
| ⑥ Kilomètres, notifications, charge induite | MANQUE | `aenderungsLast` (kilomètres « nicht gemessen ») | pose n · **écran fehlt** |
| Effet d'une acquisition : heures **et coût restant** | MANQUE | `erwerbWirkung` | pose n · **écran fehlt** |
| Cohérence de `abwaegen` et `zielSuche` (même ordre) | ERREUR | corrigée dans le chapitre (AUDIT-08 l. 41) | pose n |

## §09 · Une crise complète — AUDIT-09-10 (échelle inverse, reclassée)

Branche `reprise/p-audit-09-10-1218` `67287c9a67` (**poses m et n**). Clé `concept:v2_audit_zwilling_1218` (pose m,
allumage-pose-n § 11.6). La finition des montants est sous `concept:v2_krise_finition_1218` (§ 11.1).

| Ligne du concept | Classe ici (d'origine) | Ce qui est livré | État |
|---|---|---|---|
| l. 653 : le texte nomme « B » comme découvert, alors que le concept dit « A **ou** B » | ERREUR (ERREUR) | lot P-B | à vérifier dans la pose m (`krise/uebung.js`) |
| l. 659-671 : trois plans **côte à côte** | MANQUE (MANQUE) | « Drei Pläne nebeneinander » | pose m · AUS |
| l. 673 / l. 675 : 145 € attribuables ; aucune conclusion de marge | OUBLI (MANQUE) | corrigé (trois phrases) | pose m · AUS |
| 8.2 via 9.4 : deux plans identiques ≠ deux alternatives | MANQUE | corrigé dans la vue côte à côte ; la Belastungsprobe (TERRAIN) montre encore P1 = P2 à 545 € | **ouvert** (Belastungsprobe) |
| l. 681 : « contre 225 € à l'ancienne » non dit | MANQUE (OUBLI) | lot P-B | **ouvert** |
| l. 694 : responsable de **chaque** confirmation | MANQUE | le concept ne les nomme pas (« nicht festgelegt ») ; aucun geste pour les désigner | **ouvert** |
| l. 696 : coût du repli dit à 16:25 ; « V-L erhalten. » (identifiant brut) | MANQUE + LANGUE (OUBLI) | lot P-B | **ouvert** |
| l. 707 : « Bett-C » dans le titre (identifiant technique) | LANGUE (OUBLI) | lot P-B, `szenario/krise.js:291` | **ouvert** |

## §10 · Les écrans et les gestes

### §10.1, §10.2 et 16.5 — AUDIT-10-1-10-2-16-5 (échelle inverse, reclassée)

| N° | Exigence | Classe ici (d'origine) | Livré | État |
|---|---|---|---|---|
| 1 | Analyse économique réservée | ERREUR | `fix:v2_geld_sicht_1218` | **prod** (22:19:22Z) |
| 2 | État des sources dans l'en-tête | MANQUE (OUBLI) | `quellenKopfDazu` (`concept:v2_quellen_1218`), monté dans `V2LageVoll.jsx` | pose m · AUS (allumage-pose-m § 2) |
| 3, 5, 7 | KW + jour clos ; Ausführung / Nachweise / Freigabe ; « Quellen prüfen · N » | MANQUE (OUBLI) | L1 `concept:v2_lage_kopf_details_1218` | pose m · AUS (§ 4) |
| 4 | « Ursache prüfen » · « Optionen vergleichen » | OUBLI (MANQUE) | L2 `concept:v2_lage_gesten_1218` | pose m · AUS (§ 5) |
| 6 | Liste **ou carte** | OUBLI (MANQUE) | lot L3 ; la carte n'existe que dans le Planspiel | **fehlt** |
| 8 | Libellé *Bedingungen* | OUBLI (MANQUE) | L4 `concept:v2_bedingungen_libell_1218`, monté dans `Leitstand.jsx` (arbitrage COORD 21:55) | pose m · AUS (§ 3) |
| 9 | Site masqué → « indisponible sur ce créneau » | OUBLI (MANQUE) | aucun périmètre par chantier dans l'app | **décision** |
| 10 | Une seule porte vue / export / assistant | MANQUE (OUBLI) | `sichtbarkeit.js` `fuerKanal` : **aucun appelant** | **écran fehlt** |
| 11, 12 | Fin d'une suppléance sur les liens ; historique dans le même périmètre | MANQUE (preuve) | aucun banc | **fehlt** (preuve) |

### §10.3 Krise, §10.6 Steuerung, §10.7 états — AUDIT-09-10 (suite)

Toutes ces lignes sont **ouvertes** et nommées par lot dans AUDIT-09-10 (l. 56-87) : retour vers la vue, les filtres et la position
(l. 732), Entreprise sur l'exercice seulement (l. 779), carte et graphe (l. 781), volet technique (l. 783), recherche dans tous les
réglages (l. 812), mode expert (l. 822), « sans réponse » comme état distinct (l. 821), deux lectures comparées (l. 820). Classe
**MANQUE**, sauf l. 781 (carte et graphe absents) : **OUBLI**.

Corrigé : « Gelesen um hh:mm » et « Erneut lesen » dans le Büro (l. 818-819), dans `concept:v2_audit_zwilling_1218` (pose m). Le
Büro réel reste EN ATTENTE (`concept:v2_zwilling_echt_1218`). Le commentaire « concept 10.5 » → 10.6 est corrigé.

**l. 823, langues** : l'app est en allemand seul par décision (`i18n.js`). ÉTUDE-1 classe ce point « CONTREDIT » (E1-402). Sa
consignation dans `docs/v2-1216/ADAPTATION.md` est demandée (lot H n° 2). **À vérifier : rien dans les sources relues ne la
montre faite.**

### §10.4 Mein digitaler Zwilling — AUDIT-10-4

Corrections sous `concept:v2_audit_10_4_1219`. La branche `c2-audit-10-4-1219` n'est fusionnée nulle part : son moteur
`v2/audit104/erster.js` arrive dans la **pose n** par `reprise/v2-mz-audit104-1218` `6d32d6b8d7`, et V2-MZ a réparti les écarts
dans `ansicht/mz/` (`audit104.js`, `fallOrt.js`, `modulWeg.js`, `host.jsx`). *Revu à 01:00 : la première version de ce tableau
donnait E-1/E-2 comme montés et E-5/E-7/E-8 comme ouverts ; c'est l'inverse.*

| Id | Classe | Livré (pose n, `2dabda9b7e`) | État |
|---|---|---|---|
| E-1 objectif du jour | OUBLI | `audit104/erster.js:27` `tagesziel`, rendu par le bloc « Heute zuerst » du relais `mitAudit104` (`audit104/schalter.js`), **qui n'est appelé par aucun fichier** | pose n · **écran fehlt** |
| E-2 trois actions = V2 + Schritte + Aufträge | MANQUE | `erster.js:67`, même relais non monté | pose n · **écran fehlt** |
| E-3 « Heute keine eigenen … » faux | ERREUR | `ansicht/mz/audit104.js` `mzErster`, importé par `V2MeinZwilling.jsx:22` | pose n · écran |
| E-4 « Wo werde ich gebraucht? » ouvrait « Im Blick » | ERREUR | même fichier, même import | pose n · écran |
| E-5 « Bestätigung nachfassen » ouvre la réponse à relancer | ERREUR | `ansicht/mz/audit104.js` `verbUndErgebnis` (`NACHFASSEN`), lu par `mz/modell.js:19` | pose n · écran |
| E-6 une alerte obligatoire urgente garde sa priorité | MANQUE | la lecture serveur ne porte pas l'échéance | **ouvert** (serveur) |
| E-7 « Bett prüfen » ouvre la nuit, « Material bereitstellen » les unités | MANQUE | `ansicht/mz/fallOrt.js` (`?v2fall=`, `?v2tag=`), lu par `unterkunft/components/FallNacht.jsx` (monté dans `UnterkunftBereich.jsx`) et `material/components/FallEinheiten.jsx` (monté dans `MaterialModulKopf.jsx`) | pose n · écran |
| E-8 « nicht gelesen » sans moyen de réessayer (Vertretung) | MANQUE | « Erneut prüfen », relu par `mz/host.jsx:10` | pose n · écran |
| E-9 filtre « für mein Profil » dans la liste commune | MANQUE | rien dans `zwillingRegler/conceptReste/` ni `ansicht/mz/` | **ouvert** |

### §10.5 Terrain et §12 (début) — AUDIT-10-5-12 (échelle inverse, reclassée)

Corrections sous `concept:v2_audit_terrain_1218` (poses m et n ; clé AUS, **absente des documents d’allumage** : à ajouter si COORD la veut). Ouverts, avec leur lot :
- l. 804 : quatre gestes sur la carte du Mitarbeiter (un seul aujourd'hui) — **MANQUE** ;
- l. 808 : connexion lente, **non mesurée** (aucun banc de réseau bridé) — **MANQUE** (preuve) ;
- l. 806/882 : la doc de `dossiersBilden` promet un champ `offen` que le code ne rend pas (`dossier.js:83`) — **ERREUR** (doc).

Le reste de §12 sera traité dans la tranche §12–§20.

## §11 · Le travail des équipes et des quinze profils — AUDIT-11

Branche `reprise/c2-audit-11-1219` `86a73951d3`, clés `concept:v2_audit11_1219` et `concept:v2_arbeit_1219`.

| N° | Exigence | Classe | Livré | État |
|---|---|---|---|---|
| 2 | Rapprocher des droits réellement configurés | MANQUE | `szenario/arbeit11.js` | pose n · **écran fehlt** |
| 8 | Le tableau est visible par les profils | MANQUE | **non corrigé** : aucun hôte n'importe `v2/arbeit` | **écran fehlt** |
| 10 | Le pilote voit les dépendances **et les délais** | MANQUE | corrigé (moteur) | pose n · **écran fehlt** |
| 16 | Une personne, plusieurs fonctions | MANQUE | `abwesendeKonten` | pose n · **écran fehlt** |
| 21 | Liste 4 : deux moteurs, deux réponses | ERREUR | corrigé (AUDIT-11 l. 45) | pose n |
| 22 | La capacité se déduit des plages de travail | MANQUE | corrigé (moteur) ; aucun appelant réel | pose n · **écran fehlt** |
| 25 | Les quatre listes sur les données réelles | MANQUE | **non corrigé** (BESOIN COMPTE 1) | **ouvert** |
| 28 | Au retour : résumé des décisions | MANQUE | **non corrigé** : `ansicht/mz/modell.js:196` passe un protocole vide | **ouvert** |
| 29/30 | Le relais perd la vue à l'échéance, lien et assistant compris ; fin réelle de la suppléance | MANQUE | **non corrigé** : aucun appelant ; fin fixée à 24 Uhr | **ouvert** |

---

## Bilan de la tranche §00–§11

**Total de la tranche**, compté par script sur les 79 lignes des tableaux ci-dessus (les 10 graves de l'ÉTUDE-1 compris). Une
ligne compte pour un écart, sous la première classe de sa cellule de classe :

| Classe | OUBLI | ERREUR | MANQUE | LANGUE |
|---|---:|---:|---:|---:|
| Lignes | 15 | 13 | 50 | 3 |

Quatre lignes n'ont pas de classe : les graves levés n° 2 et 4, un écart du §10.1 classé « (preuve) » et une ligne « à
rejouer ». Les 3 LANGUE sont 2.2g, l. 707 et la moitié LANGUE de l. 696 ; s'y ajoute « Bett-C », compté dans l. 707. Les écarts du
§10.3 / 10.6 / 10.7 sont écrits en texte (9 lignes du concept) et **ne sont pas** dans ce compte.

| État | Lignes |
|---|---:|
| Corrigé jusqu'à l'écran (prod, pose m ou pose n), ou levé | 19 |
| Corrigé **au moteur seulement** (écran fehlt, T3) | 30 |
| Ouvert, fehlt, décision ou à rejouer | 30 |

**Ce qu'il faut retenir** :
1. **En prod**, seule `fix:v2_geld_sicht_1218` porte une correction d'audit. Tous les écrans V2 sont dans le code de prod, mais
   aucune de leurs clés n'est allumée (relevé de 21:48, T5).
2. **30 lignes sont corrigées au moteur sans écran** (T3). Les compter comme « fait » serait une erreur de lecture : le concept
   décrit des écrans.
3. **Trois LANGUE restent visibles dans la pose n** : guillemets français (`V2LageVoll.jsx:84`), « V-L erhalten. » et
   « Bett-C » (identifiants techniques bruts dans des textes de la Krise).
4. **Trois décisions bloquent des exigences** et ne relèvent pas du code : prix réels (grave n° 7), périmètre par chantier
   (n° 9 et §10.1 n° 9), consignation de la langue (l. 823).

## Fermeture (19.12.2026, 02:00 UTC — ordre COORD 01:46)

Les 61 lignes « ouvertes » (31) et « moteur seul » (30) du bilan, relevées par script
dans les tableaux ci-dessus (colonne 1 = ligne de ce fichier), croisées avec `CORRECTIONS-AUDIT.md` (A1–A45) et `POSE-N-LISTE.md`
(n° 1–98), au 19.12 01:50Z. États : **corrigée** (sha), **en cours** (A-id ou attribution COORD), **ORPHELINE** (personne ne l'a ;
la dernière colonne propose la fenêtre).

| Bilan | corrigée | en cours | orpheline |
|---|---:|---:|---:|
| Lignes | 8 | 31 | 22 |

Ce que C a corrigé lui-même (doc et langue ; aucun petit câblage sous clé n’était orphelin et sans décision) : la LANGUE (2.2g, l. 696, l. 707 ; n° 74), le commentaire de
`kalender.js:11` (`reprise/c-fermeture-1219` 9e12f6dad0). Les autres orphelines sont du code ou des décisions : elles sont
proposées, une ligne chacune. Les 30 « moteur seul » sont le constat T3 : COORD les a confiées à V2 (00:47) ; **aucune n'a
d'A-id** — à ouvrir si V2 les prend une par une.

| Ligne | Section | Id | Bilan | État au 19.12 | Porteur / action proposée |
|---|---|---|---|---|---|
| 95 | Les 10 manques les | 7 | ouvert | ORPHELINE — décision | Chefin (prix réels, ÉTUDE-1 lot H n° 1) : à porter par COORD, pas de code |
| 97 | Les 10 manques les | 9 | ouvert | ORPHELINE — décision | Chefin + COORD : périmètre par chantier ; ensuite V2-RACCORD câble `verdiktFuer` |
| 113 | §01 · La promesse  | 1.1d | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 114 | §01 · La promesse  | 1.2b | ouvert | ORPHELINE | V2-TERRAIN : 4ᵉ groupe « zu prüfen » dans `ansicht/lage/modell.js` GRUPPEN, sous clé AUS (écran Lage) |
| 115 | §01 · La promesse  | 1.3e | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 116 | §01 · La promesse  | 1.4a | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 117 | §01 · La promesse  | 1.4b | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 126 | §02 · Ce que montr | 2.1c | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 128 | §02 · Ce que montr | 2.2d | ouvert | ORPHELINE | V2-TERRAIN : bannière + 3 gestes (annulations), sous clé AUS |
| 129 | §02 · Ce que montr | 2.2e | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 130 | §02 · Ce que montr | 2.2f | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 131 | §02 · Ce que montr | 2.2g | ouvert | corrigée | n° 74 `0a0caa03ae` (LANGUE, „Schichten prüfen“) |
| 132 | §02 · Ce que montr | 2.3b | ouvert | ORPHELINE | V2-RACCORD : `zeit/lage.js:72` ne dit « gemeinsame Besetzung noch offen » que si le contrôle commun n'a pas tourné (clé AUS) |
| 133 | §02 · Ce que montr | 2.4c | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 134 | §02 · Ce que montr | 2.4d | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 135 | §02 · Ce que montr | 2.5b | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 149 | §04 et §05 · Intég | Planning : accord · inscription · confir… | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 150 | §04 et §05 · Intég | N28 : pièce reçue · association confirmé… | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 152 | §04 et §05 · Intég | LN : transporter objet, version, cas, **… | ouvert | ORPHELINE | V2-MZ : `warum/modell.js` `fallLink` avec échéance et retour attendu |
| 153 | §04 et §05 · Intég | T08 : bande premium à chaque largeur… | ouvert | ORPHELINE | V2-RACCORD : banc de largeur de la bande premium (T08), bancs seulement |
| 154 | §04 et §05 · Intég | T12 : rapprocher les alertes d'une même … | ouvert | ORPHELINE | V2-TERRAIN : relier `LvWaechter` au regroupement par cause (T12) |
| 155 | §04 et §05 · Intég | Tuile → dossier + période + retour, prou… | ouvert | ORPHELINE | V2-MZ : tuile → dossier + période + retour (hôtes épinglés : par un hôte hors épingle) |
| 156 | §04 et §05 · Intég | 5.3 Un seul vocabulaire de la relation… | ouvert | ORPHELINE | compte 2 : unifier `dossier/beziehung.js:17` et `zeit/vertraege.js:19` (un seul vocabulaire), sous clé AUS |
| 157 | §04 et §05 · Intég | Argent : aucune promesse d'envoi des piè… | ouvert | ORPHELINE — à rejouer | V2-RECETTE : rejouer la phrase client « 72 h » (AUDIT-04-05 l. 34) ; le serveur est déjà conforme |
| 165 | §06 · La vérité de | A06-1 | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 166 | §06 · La vérité de | A06-2 | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 168 | §06 · La vérité de | A06-4 | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 169 | §06 · La vérité de | A06-5 | ouvert | ORPHELINE | compte 2 : `zeit/zahlen.js:155` rouge seulement avec date **et** responsable, sous clé AUS |
| 170 | §06 · La vérité de | A06-6 | ouvert | ORPHELINE | compte 2 : geste 2 même périmètre (`zahlen.js:173`, `l0:104`), sous clé AUS |
| 171 | §06 · La vérité de | A06-7 | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 172 | §06 · La vérité de | A06-8 | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 180 | §07 · Le moteur de | 7.4 n° 5 : personne sans réponse jamais … | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 181 | §07 · Le moteur de | 7.5 n° 6 : candidats incertains gardés p… | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 183 | §07 · Le moteur de | n° 7 : bureau, titulaire ou suppléant, a… | ouvert | en cours — T4 confié à V2 par COORD (00:47) | V2 (bureau réel ; source dans un fichier de la liste paie : ne pas l'ouvrir) |
| 184 | §07 · Le moteur de | n° 9 : préférences véhicule / matériel /… | ouvert | ORPHELINE — donnée | COORD : décider si ces préférences existent ; sans donnée, aucun code |
| 185 | §07 · Le moteur de | 7.5 n° 2 : **priorité contractuelle** pa… | ouvert | ORPHELINE | compte 2 : champ « priorité contractuelle » dans `kern/vertrag.js`, sous clé AUS |
| 186 | §07 · Le moteur de | Cohérence documentaire : `ressourcen/kal… | ouvert | corrigée | `reprise/c-fermeture-1219` 9e12f6dad0 (commentaire `kalender.js:11` → `concept-v2-ressourcen-1219.md`) |
| 195 | §08 · Le jumeau in | ④ Réserve **définie par la direction**… | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 196 | §08 · Le jumeau in | ⑥ Kilomètres, notifications, charge indu… | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 197 | §08 · Le jumeau in | Effet d'une acquisition : heures **et co… | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 210 | §09 · Une crise co | 8.2 via 9.4 : deux plans identiques ≠ de… | ouvert | corrigée (sous clé) | `concept:v2_krise_finition_1218` (P-B, pose n) : `belastungFinition` dit « dieselbe Lösung » |
| 211 | §09 · Une crise co | l. 681 : « contre 225 € à l'ancienne » n… | ouvert | corrigée (sous clé) | finition P-B : « Vorher lag P2 +225 € über P0 » (`belastungFinition`) |
| 212 | §09 · Une crise co | l. 694 : responsable de **chaque** confi… | ouvert | corrigée (sous clé) | n° 46 `1a2fe5e05a` (F37, `concept:v2_bestaetigung_verantwortlich_1219`) |
| 213 | §09 · Une crise co | l. 696 : coût du repli dit à 16:25 ; « V… | ouvert | corrigée | finition P-B (« Rückfall auf A und B jetzt: … ») + n° 74 `0a0caa03ae` (« Mietwagen V-L erhalten. ») |
| 214 | §09 · Une crise co | l. 707 : « Bett-C » dans le titre (ident… | ouvert | corrigée | n° 74 `0a0caa03ae` (titre « ein Bett ») ; finition P-B aussi |
| 226 | §10.1, §10.2 et 16 | 6 | ouvert | corrigée (sous clé) | `concept:v2_liste_karte_1219` (c2 c1932b05d8, pose n ; allumage § 2) |
| 228 | §10.1, §10.2 et 16 | 9 | ouvert | ORPHELINE — décision | même décision que le grave n° 9 (périmètre par chantier) |
| 229 | §10.1, §10.2 et 16 | 10 | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 230 | §10.1, §10.2 et 16 | 11, 12 | ouvert | ORPHELINE — preuve | V2-RECETTE : bancs « fin de suppléance sur les liens » et « historique même périmètre » |
| 255 | §10.4 Mein digital | E-1 objectif du jour… | moteur | en cours — A1 (V2) | `mitAudit104` à monter ; `HeuteZuerst.jsx` existe déjà sur `a256184cca` (compte 2) |
| 256 | §10.4 Mein digital | E-2 trois actions = V2 + Schritte + Auft… | moteur | en cours — A1 (V2) | idem E-1 |
| 260 | §10.4 Mein digital | E-6 une alerte obligatoire urgente garde… | ouvert | ORPHELINE | B : la lecture serveur des alertes porte l'échéance (priorité d'une alerte urgente) |
| 263 | §10.4 Mein digital | E-9 filtre « für mein Profil » dans la l… | ouvert | ORPHELINE | V2-MZ : filtre « für mein Profil » dans la liste commune, sous clé AUS |
| 280 | §11 · Le travail d | 2 | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 281 | §11 · Le travail d | 8 | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 282 | §11 · Le travail d | 10 | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 283 | §11 · Le travail d | 16 | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 285 | §11 · Le travail d | 22 | moteur | en cours — T3 confié à V2 par COORD (00:47), sans A-id | écran à monter (constat T3) |
| 286 | §11 · Le travail d | 25 | ouvert | ORPHELINE | compte 1 (BESOIN COMPTE 1) → V2-RACCORD : les quatre listes sur données réelles |
| 287 | §11 · Le travail d | 28 | ouvert | ORPHELINE | V2-MZ : `ansicht/mz/modell.js:196` résumé des décisions au retour (protocole réel) |
| 288 | §11 · Le travail d | 29/30 | ouvert | ORPHELINE | V2-SELBST : fin réelle de la suppléance (pas 24 Uhr) ; le relais perd la vue, lien et assistant compris |

Hors compte (écrits en texte, § 10.3 / 10.6 / 10.7) : 9 lignes du concept, non reprises ici ; la plupart relèvent de la finition
P-B et de F37 (déjà au tableau, l. 210-214).

*Tranche suivante : §12–§20 (concept l. 878–1800, ÉTUDE-2, AUDIT-10-5-12 suite, AUDIT-12, -13, -14-15, -16, -17, -18-20,
-19, AUDIT-PLANSPIEL).*
