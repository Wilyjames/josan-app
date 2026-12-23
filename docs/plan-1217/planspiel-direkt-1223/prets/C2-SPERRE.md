# C2-SPERRE — ohne Sperre kein Blockieren (23.12.2026)

Ordre du Chef (23.12., 14:00) : « c'est dans le cas où la Sperre est activée. Sans la Sperre il ne doit y avoir aucun blocage. »
Branche `c2/sperre-1223`, base `reprise/c2-h96h-1223`.

**Constat.** La porte du plan (`darfEingeplantWerden` → `maPlanbar`) respecte déjà la règle : un papier qui MANQUE, case « sperrt », ne bloque pas, ni au client ni au serveur. Le défaut vient de lecteurs à côté, qui jugent `state:qualis` (`expiredCerts`, `qualifikationFuer`) ou la date nue, sans demander si une Sperre est activée.

**La question unique** : `sperreAktiv()` dans `src/modules/verwaltung/sperreFrage1223.js`. Elle appelle `maPlanbar`. Un papier non lu ou pas contrôlé n'est ni échu ni absent.

## Table des endroits

| N° | Endroit | Fichier | Défaut | État |
|---|---|---|---|---|
| 1 | Envoi du plan | `einsatzsteuerung/nachweisSperre1213.js` | tout papier échu retenait l'envoi | **lot 1, prêt** |
| 2 | Wochenplan, cellule et liste « frei » | `legacy/App.jsx` | pastille rouge pour tout papier échu | **lot 1, prêt** |
| 3 | Schichttausch (Zusage, Genehmigen) | `antraege/tauschPruefung1213.js` | refusé pour tout papier échu | **lot 1, prêt** |
| 4 | Interrupteur général, client | `verwaltung/plansperreHaupt1223.js`, `sipo425.js` | n'existait pas | **lot 1, prêt** (absent = état d'aujourd'hui) |
| 5 | Propositions de semaine et de remplaçant | `lib/planung/wochenVorschlag.js`, `wochenLots.js`, `lib/planungsAssistent.js` | écartés une 2ᵉ fois après la porte | **lot 2, prêt** |
| 6 | Machbarkeit et prévision de capacité | `lib/zwilling/machbarkeit.js`, `lib/bedarfsprognose.js` | idem, crée un faux manque | **lot 2, prêt** |
| 7 | Interrupteur général, serveur ; écran | migration 20261223152000, `PlansperreJeFunktion.jsx` | n'existait pas | **lot 3, prêt** |
| 8 | Page Planspiel : « Nachweis fehlt » arrête le départ, rouge | `seite/nehmen.js` (bedingungen), `rechner.js` | un rappel (« nicht gesperrt ») devient un arrêt | **lot 4, prêt** (patch `C2-SPERRE-seite.patch`, à appliquer par SEITE) |
| 9 | Fassung : « Die Abfahrt ist gesperrt » | `planspielFassung/direkt/bauer/bew.js`, `dokumente.js`, `faelle/betrieb.js` | domaine non « bereit » ferme le départ | **lot 4, prêt** |
| 10 | Ville : missions, service, crise | `plan1222/ville-entscheidungen/auftrag.js`, `dienst.js`, `v2/ansicht/inverse/kriseReserve1222.js` | personne écartée, « verhindert » | **lot 4, prêt** |
| 11 | Constats rouges | `plan1222/motor/befunde.js`, `dinge/ausApp.js`, `optimum/heute.js`, `ville-fristen/` | date échue = rouge | **lot 4, prêt** |
| 12 | Maisons Verwaltung et QM | `modell1222/domaenen/verwaltung.js`, `qm.js` | partiellement jugé | **lot 4, prêt** |
| 13 | Prévision des échéances | `lib/vorschauAblauf.js` et ses lecteurs (startseite, bandPrognose, maPastille) | rouge sans juge | **lot 4, prêt** |
| 14 | App Mitarbeiter « deine Schicht fällt weg » | `maHeute/maKette.js` | annoncé sans juge | **lot 4, prêt** |
| 15 | Tuile Verwaltung rouge, points de Notation | `koordination/logic.js`, `zwillingRegler/q2/notationFakten.js`, `verhalten/personalZwilling.js` | tout type de papier | **lot 4, prêt**, sauf Notation (à décider, 5) |
| 16 | Serveur : cloches | `erinnerungen_verarbeiten` (kritisch pour tout type), `dok_ablauf_ma_soll` (« nicht mehr planbar ») | sans juge | **lot 5, prêt** (migration à poser) |

Déjà justes : `darfEingeplantWerden`, `planungsVorschlaege.js`, `ketten/repository.js`, `smart/verbunden.js`, `smart/beifahrerPlan.js`, `personenLesen.js` avec `nurAppSperre`, `nachweisGilt1223.js`, `plan_sperre_ma_gesperrt`, `ma_voraussetzung_offen`, `ma_gesperrte_funktionen`, `planbar_medizinisch` (jamais bloqué par un papier absent, case « sperrt »).

## À décider (COORD2 / Chef)

1. **Führerschein** : rien n'est changé. Le refus vaut pour le permis échu **et** pour le permis absent : décision du propriétaire du 07.08. (JOSAN-P1-033, citée dans `fuhrpark/repository.js`). Les phrases disent déjà pourquoi et quoi faire : « Führerschein abgelaufen seit TT.MM.JJJJ — Fahren ist nicht erlaubt — erst den neuen Führerschein eintragen », « Kein Führerschein erfasst — … eintragen, dann erneut zuordnen ». Faire du permis absent un simple rappel demande la réponse du Chef.
2. **Papier pas encore contrôlé** (« ungeprüft ») : la porte le bloque quand la Sperre est activée, comme le dit la case (« abgelaufen / ungeprüft »). Je n'y touche pas ; l'envoi, lui, ne le retient pas.
3. **Type « Pflicht »** : ferme toutes les fonctions, sans case par fonction. Lu ici comme une Sperre activée.
4. **Porte de la paie** : elle passe par le même `maPlanbar`. L'interrupteur général « aus » l'ouvre donc aussi. Aucun calcul de paie n'est touché.
5. **Notation** (`zwillingRegler/q2/notationFakten.js`) : une personne perd des points pour tout document en retard, même sans Sperre. Ce n'est pas un blocage, je n'y touche pas : au Chef de dire.
6. **Schicht sans fonction** (section 8.3, point 8) : la porte juge alors toutes les fonctions de la personne. Pas changé : sinon, effacer la fonction suffirait pour contourner une Sperre activée. 0 cas aujourd'hui. Avis de C2-SPERRE : garder.

## Lot 1 — épreuves

`src/__tests__/c2-sperre-1223/` : échu ou absent × case « nicht verlangt », « sperrt », « sperrt auch wenn fehlt » × interrupteur général, pour la question, la porte, la pastille et l'envoi. Tausch : sans Sperre, Sperre d'une autre fonction, Sperre activée (`n3-q2-1213/2-tausch-pruefung.test.js`).
Verts en UTC et en Europe/Berlin. Aucune migration. Aucun réglage changé. Pas essayé dans un navigateur.
Les anciens bancs de l'envoi et du Tausch tenaient l'ancienne règle : leurs données portent maintenant une Sperre activée.

## Lot 2 — propositions, Machbarkeit, prévision

- La porte juge seule. Un Schein échu, ou absent chez une personne inscrite pour la fonction, n'écarte plus personne des propositions de semaine, de la Machbarkeit et de la prévision. Reste écartée comme avant : la personne sans titre **et** sans la fonction.
- Sans clé. Aucune migration, aucun réglage.
- Bancs changés : ceux qui tenaient l'ancienne règle portent maintenant une Sperre activée dans leurs données ; les fichiers figés à l'octet reçoivent la liste fermée `SPERRE_1223`.
- Suite ciblée (192 fichiers, UTC) : restent rouges `c2-constats-repli-1219` ②, `k713-1215` ⑥, `dossier-warum-1219` (`styles.js`) et `kern-seite` (`css:v2_ueberschriften_1222`), tous déjà rouges à la base c0a636e28fb. 33 fichiers rejoués en Europe/Berlin : verts. Suite complète et navigateur : pas faits.

## Lot 3 — interrupteur général : serveur et écran

- **À poser** : `supabase/migrations/20261223152000_plansperre_haupt_1223.sql`. Inverse : `supabase/rollback/20261223152000_plansperre_haupt_1223_inverse.sql`. La requête de contrôle est dans l'en-tête (attendu : ein, geflickt, stempel = true). Elle ne pose pas la clé : après elle, rien ne change.
- Écran, en haut de « PLANSPERRE — JE FUNKTION » : « Plansperre: ein / aus », un bouton avec confirmation, et une phrase : combien de types ferment, combien de personnes aujourd'hui et dans 30 jours. Éteint, le compte dit qui serait bloqué.
- Banc serveur (PGlite, toutes les migrations, droits de production) : pose sans effet ; « aus » ouvre plan, registre et client ; « ein » rend exactement l'état d'avant ; aucune cloche ; clé posée à la main vue au tick suivant ; 16 profils ; inverse au bit près.
- Banc navigateur (Chromium, 360 et 1280) : abandonner, confirmer, rien ne déborde.
- Gardes : 345 fichiers sans navigateur ni PGlite et 9 fichiers PGlite. 6 fichiers rouges, tous rouges aussi sur h96k (4bb1e27e897) : `constats-repli-1219`, `k713-1215`, quatre bancs dont le mock n'a pas `onlineManager` (`audit-schirm-rendu`, `w3-eingang-pruefen`, `w5-ein-wort`, `ln-postfach-design-1212`). `meine-schritte-v2-1215` a dépassé son délai sous charge et passe rejoué seul. Suite complète : pas faite.

## Lot 4 — Planspiel, départ, remplaçants, constats rouges, app Mitarbeiter

- Datencenter : « Pflicht nicht gedeckt » ne garde que ce que la porte ferme ; le reste devient une Erinnerung avec « Kein Sperrgrund ».
- Planspiel : un Nachweis échu est rouge seulement si l'app arrête la personne. Porte pas lue : « nicht gelesen », jamais « gesperrt ». Le départ n'est plus arrêté par un rappel, qui reste écrit à côté. Sans Sperre, aucun remplaçant n'est calculé.
- Remplaçants, missions, réserve de crise : un titre échu n'écarte plus sans Sperre. Une personne sans titre **et** sans la fonction reste écartée.
- App Mitarbeiter : « deine Schicht fällt weg » seulement avec Sperre ; sinon « deine Schicht bleibt geplant ».
- Unterweisung échue : orange, « Kein Sperrgrund » (la porte du plan ne la juge pas). Tuile Verwaltung : rouge seulement si quelqu'un est vraiment fermé.
- Sans clé, sans migration, sans réglage.
- **Page** : `C2-SPERRE-seite.patch` se pose depuis la racine (`git apply`). Vérifié : il s'applique sur `reprise/plan-1217` du 23.12., la syntaxe est bonne ; pas essayé dans la page.
- **À reconstruire par SEITE** : le noyau de la page (`direkt-kern.js`, `kern/`) copie ce code. Avant la reconstruction, la page garde l'ancienne règle.
- Bancs : `c2-sperre-1223/planspiel-app-ohne-sperre.test.js`, 14 tests, 8 rouges sur h96k (4bb1e27e897), tous verts ici. Suite ciblée de 462 fichiers en UTC : 11 rouges, dont 9 tenaient l'ancienne règle (adaptés, verts), `audit-schirm-rendu` déjà rouge à la base, `wochen-vorrat` hors délai sous charge et vert rejoué seul. Fichiers changés rejoués en Europe/Berlin : verts. 12 bancs Chromium verts ; `zwillingRegler` entier (219 fichiers) rejoué après la dernière correction : vert.
- Pas faits : suite complète ; bancs que le projet exclut de la suite (`scripts/pglite-ausschluss-1219.json`).

## Lot 5 — cloches et phrases

- **À poser** : `supabase/migrations/20261223152100_ablauf_glocken_sperre_1223.sql`, **après** 20261223152000. Inverse : `supabase/rollback/20261223152100_ablauf_glocken_sperre_1223_inverse.sql`. La requête de contrôle est dans l'en-tête (attendu : true, true, true).
- Escalade d'un document échu : « kritisch » seulement si son échéance ferme la personne (Sperre activée) ; sinon « wichtig », « Bitte erneuern lassen. Erinnerung, kein Sperrgrund. ». Les autres escalades ne changent pas.
- Cloche du Mitarbeiter et du bureau : « nicht mehr planbar » seulement si la porte ferme la personne. Même règle au client (`verwaltung/ablaufSperrt1223.js`) et au serveur.
- Mêmes destinataires et mêmes moments, aucune cloche de plus. **Les cloches déjà parties gardent leur ancien texte et leur priorité** ; leur type est `eskalation_dokument_ablauf`.
- Phrases : « liegt vor, noch nicht geprüft » pour une pièce présente non contrôlée ; « Plansperre eingeschaltet: … » dans les refus du plan ; l'endroit du réglage dans « Mitarbeiter nicht planbar ». Le réglage est écrit en toutes lettres, sans lien cliquable dans la phrase.
- Bancs : `c2-sperre-1223/ablauf-glocken-pglite.test.js` (6 tests : avant, activée, « aus », autres escalades, refus du plan, inverse au bit près). Les bancs voisins du serveur qui tenaient l'ancien texte sont adaptés ; ceux que le projet exclut de la suite (`audit-e6`, `autopilot-verw-dok-1214`, `g9-server-avis`, `w1k2-waechter-uhr`) ont été joués à part : verts.
- 248 fichiers ciblés en UTC : 4 rouges, dont 1 adapté (la nouvelle phrase, verte) et 3 déjà rouges sur h96k (`banc-spielen` ⑥, `ueberwachung-r8`, `perf-wp1-ablauf-einmal-gelesen`). 84 fichiers rejoués en Europe/Berlin : seul `perf-wp1` reste rouge.
- Demandes de COORD2 (14:43) : `plansperre.haupt_1223` est dans `KERN_SCHALTER`. Moteur « Vom Ziel her » : un papier absent chez une personne qui a la fonction sur sa fiche ne l'écarte plus (à confirmer). `ecrans-172-1217` est vert ; `dossier-warum-1219` reste rouge à cause des lignes d'`App.jsx` du lot 1 (C2-ROUGES-SUITE le referme) ; `kern-seite` reste rouge pour `css:v2_ueberschriften_1222`, déjà à la base.
- Suite complète : pas faite. Navigateur : rien de visible n'a changé à part des phrases, pas rejoué.

## Lot 6 et décisions

- Notation : la fiche dit d'où vient la perte de points, et que ce n'est pas un blocage (`9862e67f368`).
- Décisions de COORD2 (15:48) : le Führerschein continue de bloquer ; la Notation reste, avec sa phrase.
- Ordre de pose : `20261223135000` (déjà là), puis `152000`, puis `152100`, puis l'app h97b. La clé `plansperre.haupt_1223` ne se pose pas à la main : absente, la Sperre reste allumée. Les 160000, 160100 et 160200 ne touchent aucune de ces fonctions.
- Suite du travail (recette du 22.12.) : `C2-SPERRE-129.md`.
