# RELECTURE-VAGUE6 — relecture indépendante de la vague 6 de la pose n (lot interne I76, compte 2, 19.12.2026)

Base : pose n `origin/reprise/pose-1218-n-essai` @ **e1a1bffb40**. Branche : `reprise/c2-relecture-vague6-1219`.
Méthode : celle de F49 RELECTURE-POSE-N et I64 RELECTURE-DELTA-N. Diff de chaque numéro contre e1a1bffb40, vrais bugs de logique
seulement, puis vérification des règles absolues : paie jamais ouverte ; aucun montant, motif ni ville ; un MA ne voit que
lui ; clé AUS = octet. **Aucun correctif dans leur code** (zones compte 1) : seulement deux patchs, dans `docs/plan-1217/compte2/besoins/vague6/`.

## Les numéros (source : `origin/reprise/plan-1217:docs/plan-1217/POSE-N-LISTE.md`)

| n° | ligne POSE-N-LISTE | branche @ sha (ls-remote) | état contre e1a1bffb40 |
|---|---|---|---|
| 52 | l.60 | reprise/planspiel3-sicht-ma-1218 @ 65dd1c8023 | **déjà dans la pose** (`merge-base --is-ancestor`) : rien à relire |
| 71 | l.82 | reprise/c2-audit-12-1219 @ 2dec4196a6 (le nôtre) | s'applique ; seul conflit : `fichenIndex.json` (généré) → régénéré par son script ; audit12-1219 15/15 |
| 73 | l.84 | reprise/dossier-rueckweg-16-6-1218 @ 81487c2748 | 1 fichier, banc seul (rueckweg-16-6-dossier-pglite 4/4) |
| 74 | l.85 | reprise/c-sprache-n-1218 @ 0a0caa03ae | 21 fichiers, fusion propre |
| 76 | l.87 | reprise/planspiel3-a26-1219 @ 84f6d80e52 | 13 fichiers, fusion propre |
| 77 | l.88 | reprise/dossier-a2-entscheidung-1218 @ 0bc4298ac0 | conflits : `fichenIndex.json` et `schalterManifest.json` (générés) → régénérés |
| 47 | l.55 | reprise/p-signal-innen-1218 @ ae2f463136 | conflits : générés, plus `docs/plan-1217/etat/P.md` (doc) ; 72 fichiers réels (le diff à 3 points en montre 137 : plusieurs bases de fusion) |
| 75 | l.86 | reprise/rollen-a35-1218 @ bd80407ab4 | 1 fichier de données (`scripts/rechte/rollen-inventar-bestand.json`), fusion propre |

Arbre jetable : e1a1bffb40 + 71, 73, 74, 76, 77, 47, 75, dans cet ordre (`merge --no-ff`, hooks actifs). Les fichiers générés sont
régénérés par leurs scripts : `zwilling-fichen-index.mjs`, `messung-schalter-manifest.mjs`, `planspiel-1215/app-bauen.mjs`.

## Bugs confirmés

| # | n° | gravité | constat | contre-épreuve | suite |
|---|---|---|---|---|---|
| **V6-1** | 47 × pose n | moyen (fonction, **pas de fuite**) | Le catalogue `signalPlan.js` de la pose n porte **11** types `ohneAblauf` : les 5 visés par n° 47, plus `stammdaten_unvollstaendig`, `quelle_veraltet`, `v2_pilot_anhalten`, `v2_freigabe_neu_pruefen`, `ressource_zurueck` et `lektion_revision`. `OHNE_ABLAUF` est lu du catalogue (11), mais `LESER_JE_TYP` n'a que 5 lecteurs. L'ordre « chaque signal sans Ablauf ouvre un intérieur » n'est donc pas tenu pour 6 types, et le banc de n° 47 `signal-ohne-ablauf.test.js` (« exactement les 5 »), **vert sur sa branche**, **rougit après fusion**. Rien ne s'ouvre pour les 6 types : pas de lecteur, pas d'entrée d'hôte. Aucune donnée n'est donc montrée clé AUS. | `besoins/vague6/02-banc-it-fails-ohne-ablauf-leser.patch` : `it.fails` « aucun type ohneAblauf sans lecteur », **1 expected fail**, UTC et Berlin, sur l'arbre fusionné. | **BESOIN COMPTE 1** : un lecteur par type, chacun SOUS la clé du type (`schalter` → `signalAktiv`), et le banc « exactement les 5 » remplacé par « autant de lecteurs que de types ». Pas de patch : ce n'est pas petit (6 lecteurs et leurs gardes). |
| **V6-2** | 47 | faible (langue/tampon) — **rouge livré par la branche elle-même** | `montagen-1218.test.jsx` ④ « chaque clé des QUELLEN a son mot » est rouge **sur ae2f463136 seul** : `autopilotStufen`, `netzVerlauf` et `schalter` (QUELLEN de `lesen/innen/ablauf.js:26`) n'ont pas de mot dans `QUELLE_WORT` (`host/innenMotor.jsx:33`). Effet : pas de tampon « Stand » pour ces 3 sources. `quelleWort` rend `null` pour une clé en minuscules, donc aucune clé de code n'est affichée. | Le banc existant, rouge (1 échec). | **Patch petit et évident** : `besoins/vague6/01-innenMotor-quellen-wort.patch`, 3 mots allemands sur la ligne voisine (« Stufen des Autopiloten », « Verlauf der Vernetzung », « Schalter »). `apply --check` OK sur ae2f463136 et sur l'arbre fusionné. montagen-1218 passe à 21/21 en UTC et en Berlin. |
| **V6-3** | 77 × pose n | à qualifier (banc rouge ; effet dans l'app non prouvé) | `entscheidung-anlegen-a2-chromium.test.js` (le banc navigateur de n° 77) : **2/2 vert sur 0bc4298ac0**, **2/2 rouge** sur e1a1bffb40 + n° 77 seul et sur l'arbre de la vague (relancé deux fois, timeout 30 s sur `[data-anker="v2-entscheidung-anlegen"] [data-feld="objekt"]`). Erreur de page : **`init_storage is not a function`** au chargement du bundle esbuild du banc. C'est un import circulaire autour de `src/lib/storage.js`, créé par ce que la pose n a ajouté depuis la base de n° 77 (50213c418f). L'écran ne se monte pas dans le banc. Dans l'app (Vite/rollup, sans enveloppes `init_*`), ce n'est pas prouvé. | Le banc existant, rouge après fusion (bissection : rouge dès e1a1bffb40 + 77, n° 47 hors de cause). | **BESOIN COMPTE 1** : trouver le cycle (`EntscheidungAnlegen.jsx` → `lib/vernetzung/*` / `dossier/speicher.js` → … → `lib/storage.js`). Puis ouvrir l'écran dans l'app construite (factice), clé AN, avant d'allumer `concept:v2_entscheidung_anlegen_1219`. |

## Relu sans bug de logique

- **76** (a26/a27/a31) :
  - Population : un profil inconnu invalide toute la population (`gruende` → `gueltig` faux → `drin` faux). C'est plus étroit, jamais plus large.
  - `abweichungAnlegen` : rejeu obligatoire pour les 4 motifs de correction ; `nachspielen` normalisé.
  - `V2Pilot` : clé `concept:v2_vergleich_1219` AUS → `V2PilotKern` avec les mêmes props qu'hier (`daten` et `darfRecht` undefined) → même rendu. AN → droit `sonder.vollzugriff` par `hatRecht`, qui accepte bien un tableau de profils (`lib/rechte.js:29`). Totaux seulement, aucun nom ni lieu.
- **77** (Entscheidung anlegen) :
  - Clé écran ET clé du dossier stocké ; droit `ansicht.entscheidungen`.
  - Gestes de paie exclus deux fois (`gestenWahl`, `dossierBauen`).
  - Aucun montant. Les RPC dossier sont refusées à MA / sans profil (déjà vrai pour `speichern`), et l'écran n'est ouvert qu'au droit du bureau.
  - Remarques (pas des bugs) : `verantwortlich: "Büro"` n'est pas un id de profil, alors que l'en-tête dit « le PROFIL » ; `tun()` n'a pas de `catch` (un échec de `dienste.lesung()` donne une promesse rejetée sans message à l'écran).
  - `MeinZwillingD1.jsx` n'est pas épinglé (l'épinglé est `MeinZwilling.jsx`).
- **74** (langue) :
  - Les textes changés sont dans des modules montés seulement sous leur clé : Krise sous `concept:v2_krise_voll_1218`, zeit sous les clés zeit et écran-zeit. Ceux de `ausfuehrung` / `autonomie` sont sous `fix:v2_sprache_1219`.
  - J'ai vérifié que `lage.karte` existe là où il est lu : `torPruefen` reçoit la lage BRUTE (`tore.js:95`) et calcule `autopilotLage` lui-même ; `k` est défini dans `zulaessigkeit.js`.
  - Le regex de `sprache.js` est sans lookbehind (iOS < 16.4).
- **47** (en dehors de V6-1 et V6-2) :
  - `bg_anzeige_frist` : liens `mitarbeiter:` retirés et noms filtrés. On ne voit que le nombre et l'état.
  - `kv_spiegel_fehler` : Glocken seulement pour les destinataires du catalogue.
  - `nachricht` : jamais l'expéditeur ni le texte.
  - `innenQuellenJe` (clé `planspiel:innen_quellen_1218` AUS → le même objet) : il lit seulement si le profil a une vue du lecteur (`darfInnen`). J'ai relu les corps des lectures appelées (Kraftstoff `leitstand` l.1254 / `fahrzeuge` l.2645, Fuhrpark `uebersicht` l.217, Material, Unterkunft, Fahrgemeinschaft, Projekte, QM) : **aucune écriture**. Les montants des Projekte / Nachträge ne passent que par la liste blanche des lecteurs.
- **73** (banc seul) et **75** (données d'inventaire des droits, lues par les bancs) : rien à relever.
- **71** (le nôtre) : il s'applique sur e1a1bffb40 (seul conflit : le généré `fichenIndex.json`) et audit12-1219 donne 15/15 sur l'arbre fusionné.

## Scan 403 (outil `scripts/c2-403/scan.mjs`, version I73 avec `erschoepft`) sur e1a1bffb40 + la vague

- Scan complet de l'arbre fusionné : **703 cibles**. Contre e1a1bffb40 seul (703) : **0 nouveau refus, 0 refus disparu, 0 cellule 54001**.
- Contre-épreuve `--branche=HEAD --gegen=e1a1bffb40` : 44 cibles atteintes par les imports nouveaux (`innenQuellenJe` → dépôts Kraftstoff
  et Fuhrpark ; `EntscheidungAnlegen` → `rechte.js`, `vernetzung/ausfuehren.js`, `dossier/speicher.js` ; `innenMotor` → `vernetzung/leser.js`).
  Toutes refusent déjà exactement les mêmes comptes dans e1a1bffb40. Les lectures que `innenQuellenJe` appelle vraiment ne sont refusées
  qu'à anon (401). Les écritures Kraftstoff / Fuhrpark (`anfrage_annehmen`…) sont importées avec le dépôt, mais **jamais appelées** par l'intérieur.
- **Nouveaux refus : aucun.**

## Bancs de la vague sur l'arbre fusionné (chacun seul, UTC)

- **21 verts sur 26.**
- 2 rouges **préexistants dans e1a1bffb40** (sans la vague) : `v2/zeit/__tests__/zeit.test.js` et `v2/pilot/__tests__/pilot-173-174.test.js`.
- 2 rouges dus à n° 47 : V6-1 (`signal-ohne-ablauf`, interaction) et V6-2 (`montagen-1218`, livré rouge).
- 1 rouge dû à n° 77 × pose n : `entscheidung-anlegen-a2-chromium` (V6-3).

## BESOIN COMPTE 1
1. **V6-2** : appliquer `besoins/vague6/01-innenMotor-quellen-wort.patch` avec n° 47 (ou corriger n° 47 avant la vague).
2. **V6-1** : 6 lecteurs pour les types sans Ablauf de la pose n, sous leurs clés. Poser `02-banc-it-fails-ohne-ablauf-leser.patch`
   (contre-épreuve), puis retirer `.fails` quand c'est corrigé. Sinon : adapter le banc « exactement les 5 » à la liste réelle,
   mais ce serait accepter le manque.
3. **V6-3** : le cycle d'import autour de `lib/storage.js` (n° 77 × pose n), puis un essai de l'écran dans l'app construite, avant d'allumer sa clé.
