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
