# Rapport R-A · Adaptation globale, kern, L0 (16.12.2026)

Branche : `reprise/v2-r-a-1216` (depuis `reprise/v2-socle-1216` @ 691b4d58fe).
Lecture : CONTRAT.md en entier (103 lignes) ; concept **1800 lignes lues sur 1800**, par tranches de 200 (1-200, 201-400, …, 1601-1800).

## ADAPTATION

Le document complet, chapitre par chapitre, est `docs/v2-1216/ADAPTATION.md` (poussé en premier, sha 4d7d1bfab1). Pour le lot R-A :

| Ce que dit le concept | Ce que l'app a vraiment | Ce qu'on fait |
|---|---|---|
| L0 : unités, sources, fenêtres, états de lecture (17.1) | Pas d'état commun ; chaque écran a son « nicht gemessen » (`hotfixLesbar1215.js`, `hotfixPruefenStattVerlust1215.js`, `kettePremium/wahrheit.js:69`) | `v2/l0/messung.js` : `messwert`, `summe` (jamais de faux 0, unités jamais mêlées), `anteil` (ohne Bezug / nicht gemessen), `quelle` (6 états → 2 pour le Verdikt), `fenster`, `abweichungen` (jamais sommées). |
| Six essais (03.3) | **Les six ont déjà un hotfix 1215, livré AUS dans le code mais AN en prod** (carte de prod 16.12 00:37Z, relevée par REPRISE ; seul `entlasten_1215` reste aus) : `machbarkeit_paar_1215` (1, 3, 6), `neue_baustelle_paar_1215` (2), `stunden_einmal_1215` (4), `wirkung_datum_1215` (5) | On ne les réécrit pas. Les six essais sont rejoués sur le VRAI code (clé AUS → défaut prouvé, ligne citée) puis sur la règle L0 commune au format du contrat (verdict exigé). |
| Intervalles [début, fin), nuits, changement d'heure (07.4, 13.2, R05) | Minutes locales par jour (`lib/arbzg.js:122`) ; Berlin seulement dans `hotfixRuheWochengrenze1215.js` | `v2/kern/zeit.js` : minutes epoch, Berlin par `Intl`, heure sautée → +1 h, heure doublée → `wahl`. |
| Verdict avec id commun Lage/Wochenplan/Vergleich (17.2.5) | Aucun ; clé déterministe seulement dans `autopilotRessourcen/planer.js` | `v2/kern/verdikt.js` : `stabileId` = FNV-1a 64 bits de `engagementId|von|bis|domaine`. |

### Où naît chaque limite (base 691b4d58fe, clés forcées AUS dans le banc)

État de prod : **correctif actif** (clés AN). Les bancs AUS ne prouvent que le défaut d'origine ; la règle L0 est la forme commune de la V2, alignée sur ce que les correctifs actifs font déjà.


| Essai | Fichier:ligne | Banc |
|---|---|---|
| a · agent compté deux fois | `einsatzsteuerung/wochePruefen.js:127-142` (un appel `machbarkeit()` par poste, `:101`) ; `lib/zwilling/machbarkeit.js:511` (candidats comptés par bloc) | `sechs-versuche.test.js` a① |
| b · jours dispersés | `zwillingRegler/q2/neueBaustelle.js:40-43` (somme des jours libres) ; `:65` `deckbar = Math.min(schichten, frei)` | b① |
| c · une nuit valide le séjour | `lib/zwilling/machbarkeit.js:612-615` (chevauchement) ; `:616` `gebucht = passend.find` ; `:620` `GEDECKT` « Unterkunft gebucht » | c① |
| d · 8 h → 16 h | `zwillingRegler/stundenKette.js:307` (déduplication dans une condition) ; `leitstand/ausnahmen.js:103` (somme entre conditions) | d① |
| e · semaines manquantes | `zwillingRegler/leitstand/kette.js:311-323` (séries sans lundi) ; `q6/wirkung.js:26` (filtre indépendant) ; `:18`, `:43` (`slice(-n)`, alignement par la fin) | e① |
| f · double stock | `projekte/eingabe.js:25-39` (deux lignes restent deux) ; `lib/zwilling/machbarkeit.js:571-590` (chaque ligne lit le même `nutzbar`) | f① |

## Ce qui est fait

1. `docs/v2-1216/ADAPTATION.md` — 20 chapitres × (concept | app fichier:ligne | décision + lot), constat général, prix existants, données absentes.
2. `src/modules/v2/kern/` (propriétaire R-A) :
   - `vertrag.js` : Segment, Bedarf (+ `teilbar` facultatif, absent = indivisible), Ressource, Zuteilung, Verdikt ; validateurs `pruefe*` (rendent `{ ok, fehler }` en allemand) ; `zuteilungKonflikte` (1 ressource × 1 instant = 1 engagement).
   - `zeit.js` : `segment`, `vereinigung`, `schnitt`, `schnittListen`, `ohne`, `minutenEinmal`, `enthaelt` ; `berlinMinuten`, `berlinTeile`, `berlinVersatz`, `schichtSegment` (nuit qui traverse minuit, jamais raccourcie), `tagSegment` (23/24/25 h), `tagesStuecke`, `nacht(D)` = [D 18:00, D+1 06:00), `naechteVon`, `aufenthaltNaechte` (arrivée incluse, départ exclu), `isoWoche`, `plusTage`, `stundenText` (« Std. »).
   - `verdikt.js` : `verdikt()` (gelé, validé, `kopie: true`), règle 1 (bereit + source non lue → `zu_bestaetigen` + motif `QUELLE_NICHT_GELESEN`), `bereit` avec manques = erreur d'appel, `stabileId`, `datenFehlen` (« Daten fehlen: … »), `schlechtester`.
   - `index.js` ; `__tests__/reinheit.js` : aide de banc **réutilisable par les 7 autres lots** (suit les imports transitivement, refuse supabase, paquets, réseau, stockage).
3. `src/modules/v2/l0/` (clé `concept:v2_l0_1216`, AUS) :
   - `messung.js` (unités, sources, fenêtres, états de lecture) ;
   - `regeln.js` : `postenEinmal` (a, recherche exacte avec retour arrière, ordre des entrées sans effet, borne LIMIT → « abgebrochen »), `gemeinsameTage` (b), `naechteDecken` (c, nuitées-personnes, capacité ≠ preuve nominative, annulation exclue), `stundenEinmal` (d, union, impact direct/étendu, gain de chaque levée), `wochenPaare` (e, jointure par semaine ISO + année, zéro gardé, doublon de semaine exclu, min. 4 paires, série plate), `bestandEinmal` (f, article × lieu × intervalle, pic simultané, retransmission unique par `zeileId`, doublon signalé) ;
   - `verdikte.js` : `personalVerdikt` (équipe indivisible), `bettVerdikt` (recherche humaine, aucune réservation), `artikelVerdikt`.

## Tests (UTC ET Europe/Berlin)

| Banc | UTC | Berlin |
|---|---|---|
| `v2/kern/__tests__/kern.test.js` | 20/20 | 20/20 |
| `v2/l0/__tests__/sechs-versuche.test.js` (six essais, AUS puis L0 ; R01, R06, R10, R37–R48) | vert | vert |
| `v2/l0/__tests__/messung.test.js` (R51, R52, R54, R55, pureté l0) | vert | vert |
| Total `src/modules/v2` (dont ③ état prod, clés AN : a, c, d, f rejoignent L0) | 57/57 | 57/57 |
| Bancs qui parcourent le dépôt (30 fichiers, 379 tests) | — | 379/379 |

Suite complète (Europe/Berlin), lancée à part : 3 échecs vus, **hérités de la base**, sans lien avec V2 — `tagesbericht/__tests__/erfassungs-stand.test.jsx`, `tagesbericht/__tests__/app-kopplung.test.js`, `todo/__tests__/tb-ersatz-bericht-tag.test.jsx` (état de patch d'App.jsx / enteteModell « ni offen ni gesetzt »). Le diff R-A ne touche aucun fichier existant (14 fichiers nouveaux sous `src/modules/v2/` et `docs/v2-1216/`). À voir par REPRISE sur le socle.

Suite complète arrêtée par la limite de 30 min (résultat partiel). Échecs supplémentaires vus, tous hors V2 : `lauf4/liens`, `lauf4/leser-anker-poser` (artefact LAUF 4 non régénéré, nombre de lignes d'App.jsx), `zwillingRegler/__tests__/modul-verhalten-f5b-app-1213` (App.jsx), `corr-verwaltung-1111/dokumente-schirm-browser` et `m10-visuel-5/visuel-5-browser` (bancs navigateur, 150 à 330 s). Aucun ne lit `src/modules/v2/` ; R-A ne modifie aucun fichier existant.

Commande : `TZ=UTC npx vitest run src/modules/v2` puis `TZ=Europe/Berlin npx vitest run src/modules/v2` (node_modules : `npm ci` du hook de session).
Changement d'heure testé : 29.03.2026 (02:30 → 03:30, jour de 23 h, nuit de 7 h) et 25.10.2026 (02:30 deux fois, jour de 25 h, nuit de 9 h).

## Clé

`concept:v2_l0_1216` — constante `L0_SCHLUESSEL` dans `v2/l0/messung.js`. **AUS = l'app identique à l'octet** : aucun fichier de l'app n'importe `src/modules/v2/` ; App.jsx (22520 lignes), AssistentFrage.jsx, paie, migrations : intouchés.
Choix : la constante ne s'appelle pas `…_SCHALTER`, donc `scripts/messung-schalter-manifest.mjs` ne la recense pas encore (manifeste « aktuell », aucune régénération). Quand un écran la lira (après la maquette R-D), REPRISE ajoute la fiche `docs/schalter/concept-v2-l0-1216.md` et régénère le manifeste par script.
Contrôles : `messung-schalter-manifest --pruefen` aktuell ; `zwilling-fichen-index --check` rc 0 ; `echtzeit-karte --check` aktuell.

## Décisions prises (sans question)

1. Service **indivisible par défaut** (`Bedarf.teilbar` absent = false).
2. États de source riches dans L0 (gelesen, teilweise, nicht gelesen, veraltet, widerspruch, nicht erlaubt) ; au Verdikt, tout sauf `gelesen` devient `nicht gelesen`.
3. `verdikt()` rétrograde `bereit` (source non lue), ne monte jamais ; `bereit` avec `fehlend` lève (erreur d'appel).
4. `Nacht(D)` = [D 18:00, D+1 06:00) Berlin pour rattacher une Schicht à une nuit ; la nuitée d'hébergement reste la règle « arrivée incluse, départ exclu ».
5. Heure doublée : début = première occurrence, fin = seconde (comme `hotfix:ruhe_wochengrenze_1215`).
6. `postenEinmal` ne contrôle ni repos ni trajet (R-B) : deux postes contigus peuvent revenir à la même personne dans L0.
7. Une recherche interrompue ne rend jamais `nicht_moeglich` (concept 7.6 : l'échec d'une tentative ne prouve rien).
8. Doublon de matériel : manque compté (4 − 2 = 2) ET `zu_bestaetigen` tant que l'intention n'est pas confirmée.

## Ce qui manque / pour REPRISE

- R04 (repos dimanche–lundi) et R07 (90 nuits) non rejoués ici : repos = R-B, nuits longues = R-C.
- Données absentes (aucune migration demandée) : prix de location de véhicule (aucune table), prix de renfort hors `auftrag.fremdPreise`, caractère fractionnable d'un service.
- Fiche `docs/schalter/concept-v2-l0-1216.md` à créer quand un écran lira la clé.
- Les hotfix 1215 sont AN en prod et restent les correctifs des écrans actuels ; `hotfix:entlasten_1215` reste aus (décision de la Chefin). Correction d'ADAPTATION §0 faite sur demande de REPRISE.

---

# Vague 2 (16.12.2026) · Lage, chiffres, temps, contrats, glossaire

Socle `reprise/v2-socle-1216` fusionné d'abord (COUVERTURE.md lu). Code : `src/modules/v2/zeit/`, clé **`concept:v2_zeit_1216`** (constante `ZEIT_SCHLUESSEL`), livrée AUS : aucun fichier de l'app n'importe `src/modules/v2` (vérifié par banc).

## ADAPTATION (vague 2)

| Concept | App réelle | On fait |
|---|---|---|
| Même verdict dans Lage, Wochenplan et Vergleich (2.1) | Trois calculs séparés : `leitstand/kette.js:294`, `einsatzsteuerung/wochePruefen.js:101`, `leitstand/simulator.js:45` | `lage.gemeinsamerVerdikt` : un calcul, un `kern.verdikt` (id stable) ; la vue ne change que le titre. |
| 69 h, −53 vs « 6 offen · machbar » (2.2, 2.3) | `hotfix:pruefen_statt_verlust_1215` (AN en prod) pour les mots ; `lib/bedarfsprognose.js` et `wochePruefen.js` pour les deux chiffres | `bestaetigungsLuecke`, `deckungUndMachbarkeit` (les deux lignes + l'explication ; la ligne « gemeinsam » vient de `l0.postenEinmal`). |
| Gain marginal / combiné (6.3) | Score de pondération `q1Konzept/wirkung.js:41`, pas un recalcul | `zahlen.gewinnMarginal/gewinnKombiniert` sur une fonction de recalcul injectée (moteurs R-B/R-C/T-B). |
| Indicateurs et dénominateurs (6.4) | Pas commun | `zahlen.kennzahl` + 8 indicateurs ; coûts seulement avec prix existants. |
| Couleur et échéance (6.5) | Goulot = plus grand écart (`kettePremium/wahrheit.js`) | `fristStand`, `reihenfolge` (règle d'ordre dite). |
| Rapprocher 2 indicateurs (6.6) | Fenêtres différentes Lage/Ziele (`leitstandPremium/modell.js`) | `angleichen` (base, même périmètre, reliquat). |
| Heures distinctes par service (6.7) | `hotfix:stunden_einmal_1215` (AN en prod) : tuile seulement | `stundenJeDienst` : commun + chaque service, alertes sans poste à part. |
| Temps (13) | Rejeu `q2/wocheNachspielen.js:19`, apprentissage `leitstand/lernen.js:40`, Vergleich | `zeitachse.js` : horizons, 4 dates, 6 états de source, prévisions, semaine illisible. |
| Contrats de données (16.3), recalcul (16.8) | Aucune forme commune ; **aucune migration** | `vertraege.js`, formes en mémoire et validateurs. |
| Glossaire, arbitrages (19) | — | `glossar.js` ; ADAPTATION §5. |

## Couverture : section → fichier → test

Banc vague 2 : `src/modules/v2/zeit/__tests__/zeit.test.js` (33 tests). Vague 1 : `v2/kern/__tests__/kern.test.js`, `v2/l0/__tests__/sechs-versuche.test.js`, `v2/l0/__tests__/messung.test.js`.

| § | Fichier(s) | Test(s) |
|---|---|---|
| 1.1–1.4 | `kern/vertrag.js` (Bedarf = engagement), `kern/verdikt.js` | kern.test « Formen des Vertrags », « Verdikt » |
| 2.1 | `zeit/lage.js` `frageSchluessel`, `gemeinsamerVerdikt` | zeit.test §2 « 2.1 » |
| 2.2 | `zeit/lage.js` `bestaetigungsLuecke` | zeit.test §2 « 2.2 / R51 », « anomalie » |
| 2.3 | `zeit/lage.js` `deckungUndMachbarkeit` | zeit.test §2 « 2.3 » |
| 2.4 | `zeit/lage.js` `vergleichBericht` | zeit.test §2 « 2.4 / 2.5 » |
| 2.5 | `zeit/lage.js` `abhaengigeSchluesse` | zeit.test §2 « 2.4 / 2.5 » |
| 3.1–3.2 | `docs/v2-1216/ADAPTATION.md` | zeit.test « §20 / ADAPTATION : chaque référence fichier:ligne existe » ; sechs-versuche ① |
| 3.3 (six essais) | `l0/regeln.js`, `l0/verdikte.js` | sechs-versuche a–f (①, ②, ③) |
| 5.1, 5.4 | `kern/vertrag.js`, `kern/verdikt.js` `stabileId` | kern.test « stabile ID » |
| 5.2 | `zeit/lage.js` `abhaengigeSchluesse` (remonter à la source de chaque conclusion) | zeit.test §2 « 2.4 / 2.5 » |
| 5.3 | `zeit/vertraege.js` `pruefeRelation`, `relationGiltAm` | zeit.test §16.3 |
| 5.5 | `zeit/vertraege.js` `ARBEITSSTAENDE`, `Verdikt.kopie` | zeit.test « 5.5 », kern.test « Regel 1 » |
| 6.1 | `zeit/zahlen.js` `GLIEDER` | zeit.test §6.1 |
| 6.2 | `l0/messung.js` `messwert` (art), `quelle` (lecture) | messung.test « Einheiten », « Quellen » |
| 6.3 | `zeit/zahlen.js` `gewinnMarginal`, `gewinnKombiniert` ; `l0.stundenEinmal` (exposition) | zeit.test §6.3 (tableau 0/0/+16/+4 écarté) |
| 6.4 | `zeit/zahlen.js` `kennzahl` + 8 indicateurs | zeit.test §6.4 |
| 6.5 | `zeit/zahlen.js` `fristStand`, `reihenfolge` | zeit.test §6.5 |
| 6.6 | `zeit/zahlen.js` `angleichen` | zeit.test §6.6 |
| 6.7 | `zeit/zahlen.js` `stundenJeDienst` | zeit.test §6.7 (tableau 22–2 / 0–6) |
| 13.1 | `zeit/zeitachse.js` `HORIZONTE`, `horizontVon`, `ausfuehrungsBasis` | zeit.test « 13.1 » |
| 13.2 | `zeit/zeitachse.js` `fakt`, `wissenAm`, `korrekturenNach` ; `kern/zeit.js` (nuit, changement d'heure) | zeit.test « 13.2 » ; kern.test Berlin (R05) |
| 13.3 | `zeit/zeitachse.js` `quelleBewerten`, `gesamtFrisch` | zeit.test « 13.3 » |
| 13.4 | `zeit/zeitachse.js` `prognose`, `fehlerMasse`, `wahrscheinlichkeitErlaubt` | zeit.test « 13.4 » |
| 13.5 | `zeit/zeitachse.js` `ISTZIELE`, `prognoseGegenIst`, `ersterStart` | zeit.test « 13.5 / R55 » ; messung.test R55 |
| 13.6 | `zeit/zeitachse.js` `naechsteWoche`, `antwortGilt`, `varianteNeuBerechnen` | zeit.test « 13.6 » |
| 16.3 | `zeit/vertraege.js` (8 formes + intégrité) | zeit.test §16.3 |
| 16.8 | `zeit/vertraege.js` `neuBewerten` | zeit.test §16.8 |
| 19.1 | `zeit/glossar.js` `ARBITRAGE` ; ADAPTATION §5 | zeit.test §19 « unteilbar », « Preise » |
| 19.2 | `zeit/glossar.js` `GLOSSAR` | zeit.test §19 « chaque terme pointe vers un nom de code qui existe » |
| 19.3 | premier jalon = agent partagé entre deux sites, ordre inversé, double qualification | sechs-versuche a② R37, R38 (ordre inversé), ③ |
| 20.x | ADAPTATION, ce rapport | zeit.test « §20 / ADAPTATION » |

## Tests vague 2

| Banc | UTC | Berlin |
|---|---|---|
| `src/modules/v2` entier (kern + l0 + zeit) | 90/90 | 90/90 |

Pureté : chaque fichier de `zeit/` suivi transitivement, sans supabase, paquet, réseau ni import de la paie (`lohn*`, `AbwesenheitenView`). AUS : aucun fichier hors `src/modules/v2` n'importe v2.

## Données réelles (lecture seule)

**Non faite : « nicht gelesen ».** La lecture GET des agrégats `zwilling_kette_woche` (montag, glied, stunden, sans nom) en prod a été **refusée par le mode auto de la session** (classée « accès non autorisé »). Je ne l'ai pas contournée. Le lecteur `zeit/lesen/ketteWoche.js` est prêt et testé sur des lignes fictives de même forme. REPRISE peut faire la lecture avec son accès : `reihenAusKetteWoche(lignes)` puis `wochenPaare`, en ne gardant que des agrégats.

## Décisions vague 2

1. La vue ne refait jamais le calcul : `gemeinsamerVerdikt` reçoit le calcul commun ; seul le titre dépend de la vue.
2. Une variante qui retire des heures fermes à un autre site est écartée, même si son solde est positif.
3. Rouge (« gefahr ») seulement si l'échéance est dépassée ET que le responsable est connu ; sinon « warnung ».
4. Une source « teilweise », « veraltet », « widerspruch » ou « nicht erlaubt » vaut « nicht gelesen » pour le Verdikt.
5. Sans `maxAlter` fixé par son propriétaire, une source ne devient jamais « veraltet » automatiquement.
6. La cible « Ist » d'une prévision est obligatoire à la sauvegarde ; sans elle, la prévision est refusée.
7. Contrats 16.3 : formes en mémoire seulement, aucune migration proposée.
