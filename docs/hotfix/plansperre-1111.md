# HOTFIX PLANSPERRE — 11.11.2026 (M2.hotfix-plansperre)

Branche `m2/hotfix-plansperre-1111`, partie de la prod 32b `coord/train-ecrans-5 @59df7dbdb8`.

Demande du propriétaire, mot pour mot : « Hotfix pour le plansperre.. la fonction helfer n a pas de vorausetzung..elle nepasse pas par un filtre. il doit avoir un ecran oú on peut einstellen les paramettre du sperre fonction par fonctions. »

## 1. Diagnostic

**Où la Sperre est calculée.** Une seule règle côté client : `maPlanbar` (`src/modules/verwaltung/logic.js`). Elle juge, PAR TYPE de document, les types qui sont une Voraussetzung (`istVoraussetzung`) pour les fonctions demandées. Tout la lit :
- la porte de planification `darfEingeplantWerden` (`src/modules/einsatzsteuerung/logic.js:546`) — sans fonction, la personne se lit Helfer (`mitStandardFunktion`) ;
- la paie (`maPlanbarFuerEinsaetze`, lohn), « WER IST NICHT PLANBAR » (`nichtPlanbar`), `angefragteSperren`, `regimeVorschau` ;
- pour un profil sans droit médical, les types médicaux / sans catégorie sont jugés au serveur (`planbar_medizinisch`, via `maPlanbarVerdeckt`, `medizinUrteil.js`).
Miroir serveur : `ma_voraussetzung_offen` / `ma_gesperrte_funktionen` (→ `mitarbeiter.planbar`), qui lisent `dokument_typen` (copie de `state:verwaltung.dokumentTypen`).

**Le réglage qui existait.** Deux leviers seulement :
1. par type : `pflicht` (ferme TOUTES les fonctions) ou `voraussetzungFuerFunktionen` (ferme les fonctions cochées) — écran « DOKUMENTTYPEN — REGISTER » ;
2. global : `dokumentRegel` (`nur_abgelaufen` par défaut ; `auch_fehlend`), dans les Stammdaten.

**Pourquoi Helfer passe sans filtre.**
- Le seul type qui vise 200 est le « Prüfungsschein 200 HELFER Helfer » (`voraussetzungFuerFunktionen: ["200","225"]`).
- Sous le régime par défaut `nur_abgelaufen`, une pièce **absente** ne bloque personne ; seule une pièce présente et périmée / non contrôlée bloque. Presque aucun Helfer n'a de Prüfungsschein déposé → aucun n'est jamais fermé.
- Bahnarzt et Psycho (Pflicht) ne ferment pas Helfer, BAE, SAS depuis la décision du 10.11 (`pflichtAusnahme.js`, migration 20261110111100) — décision maintenue, non touchée.
- Passer la maison entière à `auch_fehlend` fermerait d'un coup toutes les fonctions pour toute pièce manquante : aucun réglage ne permettait de durcir **une** fonction.

## 2. Ce qui est livré

**Réglage par case (Funktion × Dokumenttyp), quatre niveaux** — `src/modules/verwaltung/plansperreFunktion.js` :

| Niveau | Effet | Stockage (sur le type, `state:verwaltung`) |
|---|---|---|
| nicht verlangt | rien | — |
| Hinweis (sperrt nicht) | le manque se signale (`maPlanbar(...).hinweise`), ne ferme rien | `hinweisFuerFunktionen` (neuf) |
| sperrt (abgelaufen / ungeprüft) | comme aujourd'hui une fonction cochée | `voraussetzungFuerFunktionen` (existant, miroir serveur inchangé) |
| sperrt auch wenn fehlt | l'absence ferme aussi, **pour cette fonction seulement**, quel que soit le régime | `fehltSperrtFuerFunktionen` (neuf) |

Pflicht : se lit (« Pflicht — sperrt alle Funktionen » / « für diese Funktion ausgenommen » pour Bahnarzt/Psycho × 200/250/300), ne se règle pas ici. Types jugés au serveur (médical, sans catégorie) : seulement « nicht verlangt » / « sperrt », pour que deux profils ne lisent jamais deux règles.

**Écran** — `src/modules/verwaltung/components/PlansperreJeFunktion.jsx`, section « PLANSPERRE — JE FUNKTION » sous le registre des Dokumenttypen (Verwaltung → Dokumente), même style (`sec`, `tbl-karten`, `kf-chip`). Une puce par Funktion (100 … 425) avec le nombre de pièces qui la ferment (⚠ 0 = aucun filtre), la liste des types et leur niveau, et la Lage (« n gesperrt · m mit Hinweis » parmi ceux qui exercent la fonction, calculée par `maPlanbar`). Une case qui ferme plus qu'avant demande confirmation en nommant les personnes nouvellement fermées. Écriture par `vw.dokumentTypSpeichern` (journal `dokumenttyp_geaendert`, miroir serveur de la liste « sperrt »).

**La Plansperre lit le réglage** — `maPlanbar` (logic.js l.322 et l.329, mêmes lignes remplacées) : « streng » ajoute le motif `fehlt` limité à la fonction ; les Hinweise sortent dans `hinweise` (clé absente s'il n'y en a pas). `maPlanbarVerdeckt` (medizinUrteil.js l.277) transporte les Hinweise des types jugés en local.

**Interrupteur AUS** — `app_config.read_from["plansperre.je_funktion"] = "ein"`. AUS (défaut) : l'écran est en lecture seule et les deux listes neuves ne sont pas lues → la porte juge exactement comme avant (banc ①). Fiche : `docs/schalter/plansperre-je-funktion.md` (commande EIN / AUS pour A).

**Valeur par défaut = comportement actuel** : aucun type ne porte les listes neuves ; la liste « sperrt » est celle d'aujourd'hui ; AUS ignore de toute façon le neuf.

## 3. Migration

**Aucune.** Le réglage vit dans le stockage existant (`state:verwaltung.dokumentTypen`) ; l'interrupteur est une clé de `app_config.read_from` (déjà lisible par toute session). Limite nommée : le miroir table `mitarbeiter.planbar` (`ma_voraussetzung_offen`) ne connaît pas « sperrt auch wenn fehlt » (il suit `dokumentRegel`) ; aucun écran client ne le lit. Le refléter serait une migration à part, non écrite ici.

## 4. Fichiers

- neuf : `src/modules/verwaltung/plansperreFunktion.js`, `src/modules/verwaltung/components/PlansperreJeFunktion.jsx`, `src/modules/verwaltung/__tests__/hotfix-plansperre-1111-je-funktion.test.js`, `scripts/hotfix-plansperre/sonde.cjs`, `docs/schalter/plansperre-je-funktion.md`, ce rapport ;
- lignes remplacées (aucune insertion, numéros cités inchangés) : `src/modules/verwaltung/logic.js` l.12, l.322, l.329 ; `src/modules/verwaltung/medizinUrteil.js` l.277 ; `src/modules/verwaltung/repository.js` l.604, l.649 ; `src/modules/verwaltung/components/VerwaltungBereich.jsx` l.27, l.510.
- non touchés : App.jsx, styles.js, roles.js, src/lib, migrations, fichiers BEWEIS / drehbuch / JOURS-BANC / JOUBAR.

## 5. Bancs

- Banc neuf `hotfix-plansperre-1111-je-funktion.test.js` (11 cas, personnes fictives) : ① AUS = avant, porte comprise ; ② EIN + streng 200 → Helfer sans papier fermé (motif `fehlt`, fonction 200 seule), homme sans fonction lu Helfer fermé, Sipo libre, papier valable libère, paie sans journée inchangée ; ③ Hinweis ne ferme rien, AUS se tait ; ④ les 13 Funktionen du catalogue réglables une à une ; ⑤ case Pflicht non réglable, serverTyp limité, listes disjointes, type vierge intact ; ⑥ le magasin garde et normalise les listes, le formulaire du registre ne les efface pas ; ⑦ Bahnarzt / Psycho ne ferment toujours pas le Helfer (EIN comme AUS) ; Lage de l'écran = porte.
- Contrat n325 (`n325-der-stille-filter-nannte-seinen-grund-nicht.test.js:143`) et `agenten-11-09-rezept-pruefungsschein-funktion.test.js` : verts, aucune assertion touchée.
- Suite entière, build, sonde : voir §6.

## 6. Résultats

- banc neuf : 11/11 (code 0) ; n325 + agenten-11-09 + n181 : 114/114 (code 0) ; leser-anker-poser 21/21 après régénération de `docs/AUTOPILOT/VT2609/LAUF-4/ANKER-APP-A-POSER.md` par son générateur (+1 `data-anker`, +4 `data-testid` cuits de l'écran neuf) ;
- suite entière (`npx vitest run`, longue, jouée en parallèle) : 22 fichiers rouges vus ; chacun rejoué sur la base prod 32c (@145305cc56, worktree propre) : **mêmes rouges, mêmes cas** — aucun rouge neuf (le seul neuf, ⑬ leser-anker-poser, est corrigé ci-dessus ; `audit-schirm-rendu` : l'écran neuf se peint sans magasin, restent les 2 rouges de la base) ;
- build `npm run build` : code 0 ; eslint des fichiers neufs/touchés : 0 erreur ;
- gate-sweep (5 fichiers `gate-sweep*.test.js`) : aucun dans la liste des rouges ;
- sonde Playwright `node scripts/hotfix-plansperre/sonde.cjs <dossier> 5204` (vite local 127.0.0.1, démo, profil Verwaltung) : 20/20 OK au bureau (1440) et au téléphone (390) — AUS lecture seule ; EIN : « sperrt auch wenn fehlt » sur le Prüfungsschein 200 → confirmation nommant la personne, enregistré, la Lage passe à « 1 gesperrt » ; aucun défilement horizontal ; aucune erreur de page. La sonde a trouvé un défaut (la confirmation lisait `{ok}` alors que `frage` rend un booléen) : corrigé.

## 7. POINT D'ARRÊT

Livré. Reste à A : fusion au train ; puis interrupteur EIN quand le propriétaire veut régler (fiche `docs/schalter/plansperre-je-funktion.md`). Aucune migration à poser.
