# ADAPT JUMEAU (16.12.2026) — rapport

Branche `reprise/adapt-jumeau-1216` : base `reprise/ablaeufe-audit-1216` (149d039bc7), avec `reprise/signale-1216` (dcf975f9a4) fusionnée.
Les sources ABL et SIGNALE sont lues en place, jamais recopiées. Clé : **`concept:jumeau_ablaeufe_1216`, livrée AUS**
(fiche `docs/schalter/concept-jumeau-ablaeufe-1216.md`). Rien n'a été écrit en staging ni en prod. Aucune donnée de paie lue, aucun fichier de paie ouvert.

## Périmètre de lecture
Les 50 fichiers de `docs/adapt-jumeau-1216/perimetre.txt` (15 353 lignes) :
- tous les fichiers qui importent l'ancien catalogue (`profilVerteilungV2.json`, `katalogModelle*.gen.json` via `lib/zwilling/katalog.js`, `ablauf.js`, `ablaufKette.js`, `ablaufRepository.js`, `ablaufSicht.js`, `meineSchritteV2.js`) ;
- les écrans du jumeau : les 4 rendus de Mein Zwilling, la Lage, le Leitstand, Vorausblick, Autonomie, l'App MA (`raccord7/MaZwilling.jsx`, `zwillingMa/ZwillingMaAnsicht.jsx`), ainsi que `reglerSimulation.js` ;
- les fichiers neufs (`katalogTor.js`, `entsprechung.mjs`, `meinZwillingJumeau.js`).

Exclus :
- paie (`lohn*`, `src/modules/lohn/**`, `AbwesenheitenView.jsx`) : non ouverte. Un import mène à `antraege/repository.js` (Vorschuss) : il est noté, sans être ouvert ;
- `planspiel.gen.js` : c'est un fichier généré, et ses sources sont dans le périmètre.

Constats par tranche : `docs/adapt-jumeau-1216/registre.json`, et le détail par groupe dans `registre-parts/`.

## Lecture intégrale prouvée
```
$ node scripts/lecture/registre-pruefen.mjs docs/adapt-jumeau-1216/registre.json $(cat docs/adapt-jumeau-1216/perimetre.txt)
périmètre : 49 fichiers, 15313 lignes ; registre : 49 fichiers
LECTURE INTÉGRALE PROUVÉE
```

## Lot 1 — inventaire, porte, Mein Zwilling et Leitstand du Netz
- **Inventaire** : `docs/adapt-jumeau-1216/INVENTAIRE.md` (écran → lecteur → source → fonction, 117 lignes, état par famille).
- **Porte unique** : `src/lib/zwilling/katalogTor.js`. Elle étend au jumeau le modèle `quellenFuer` du Planspiel :
  - AUS : l'ancien catalogue, le même objet ;
  - AN : le catalogue tiré du code ;
  - AN + `concept:signale_v2_1216` : les signaux SIGNALE.
- **Branché** : `meineSchritteV2.js` (Mein Zwilling « Deine Schritte nach Profil », dans les 4 rendus, et la Lage qui l'embarque ; Leitstand des Netzes « Profile » et « Schritte je Profil ») ne lit plus `profilVerteilungV2.json` : il passe par la porte.
- **Profils du compte** : `MeineSchritteV2.jsx`, sous la clé, passe tous les profils du compte (drole + droles) ; un compte qui porte 4 profils voit les pas des 4.
- **Correspondance** : `src/lib/zwilling/entsprechung1216.gen.json`, générée par script. Les 251 anciens pas se répartissent ainsi : {"lohn":22,"repris":121,"retire":66,"offen":34,"fondu":8}.
  Les 34 « offen » sont des gestes qui ne sont pas encore dans une dissection livrée (D2, D4, D5 : session ABL). Ils se résoudront en relançant le script sur le catalogue complet.
- **Générés par script** : `schalterManifest.json`, `fichenIndex.json`, la fiche `docs/schalter/` de la clé.

## Lot 2 — Mein Zwilling « Meine Signale »
- `src/modules/tagesbericht/meinZwillingJumeau.js` : les deux clés AN (jumeau + `concept:signale_v2_1216`), « Meine Signale » = les signaux que la
  source SIGNALE (`signale1216/anbindung.js · meinZwillingSignale`, appelée telle quelle) adresse à CHACUN des profils du compte, dédoublonnés ;
  nom allemand de la source (`signalName`) dans les 4 rendus (base, Premium, Fokus, D1). AUS : la réponse du serveur, le même objet.
- `MeinZwilling.jsx` : 6 lignes changées, aucune ajoutée (le catalogue ABL cite des numéros de ligne de cet écran : `rassembler.mjs --check` reste vert).
- Banc ⑥ (3 tests) : AUS même objet, AN deux profils, Lohn vide, rendu de l'écran avec et sans la clé (mêmes ancres).

## Lot 3 — Regler, « Das Netz lernt », Entlastung (lecteurs de `katalog.js`)
- `katalogSchritte(id)` (le lecteur unique de `katalog.js` pour `zwillingLernen*`, `entlastung`, `ablaufNetz`, le Regler) : pour un id
  que l'ancien catalogue ne connaît pas, il demande à la porte `jumeauKatalogSchritte(id)`. Clé AUS : [] (la réponse d'hier pour un id inconnu).
  Clé AN : les étapes de l'Ablauf du nouveau catalogue dans la forme unique (profil, endSignal, Frist si citée), pas de paie compris
  (garde-fou « paie », aktion « vorbereiten », niveau plafonné à 1 : jamais d'automatisme sur la paie).
- **Sans perte** : un id de l'ancien catalogue rend exactement les mêmes étapes clé AN et AUS (garde-fous, chaînes, ENDE_FAKT) — banc ⑦ sur
  tous les ids anciens. Les dossiers que le serveur sert encore avec les anciens ids gardent donc leur Regler d'hier.
- `katalog.js` : 2 lignes changées, aucune ajoutée. Bancs voisins (11 fichiers, 174 tests : katalog, zwillingLernen, entlastung,
  schrittSteuerung) verts dans les deux fuseaux.
- Laissé tel quel (le serveur le reflète, à changer côté serveur d'abord) : la borne `nr ≤ 8` de `traegerUrteil` et de `reglerSimulation`.

## Correctif Planspiel — source des signaux (constat PLANSPIEL-INHALT)
- `quellenLeser.js:129` : `concept:ablaeufe_v2_1216` AN + `concept:signale_v2_1216` AUS donnait `signalPlan: undefined` (le catalogue tiré du code n'a pas de `signale`).
  Désormais `...signalPlanFuer(karte)` (porte `katalogTor.js`) : plan SIGNALE (`planspielPlan`) sous la clé SIGNALE, sinon aucune clé → le lecteur garde le plan d'hier.
  Tout AUS : inchangé. Même ligne, aucune ligne ajoutée. Banc ⑧ ; bancs Planspiel/SIGNALE/quellenFuer verts (273 + 146 tests, deux fuseaux).

## Choix tranchés
1. La clé du jumeau seule bascule le catalogue. Les signaux SIGNALE demandent en plus `concept:signale_v2_1216` (clé de SIGNALE) : on ne double pas leur interrupteur.
2. Un pas `jedes` (droit de tout le bureau) ne va à aucun Mein Zwilling. `auch` (« peut aussi ») n'est pas distribué : seul le profil du Schritt le reçoit.
3. Clé AN, la Geschäftsführung voit ses propres pas (39 dans le catalogue tiré du code) et garde « Profile zeigen ». Un compte GF à plusieurs profils garde la vue GF, complétée par ses autres profils.
4. Clé AN, le bloc « Deine Schritte nach Profil » s'affiche même sans `hotfix:meine_schritte_v2_1215` (l'ordre est que chaque profil reçoive ses pas).
5. Le Planspiel garde sa porte propre (`concept:ablaeufe_v2_1216`, zone PLANSPIEL-KORREKTUR), sans y toucher.

## Bancs
- `src/lib/zwilling/__tests__/jumeau-fonctions-1216.test.js` (19 tests) passe en TZ=UTC et en Europe/Berlin ; avec les bancs voisins (hotfix v2, Mein Zwilling ×4, catalogue ABL, SIGNALE) : 134/134 dans les deux fuseaux. Il couvre :
  - AUS à l'octet, contre l'algorithme d'hier réécrit à part ;
  - chaque ligne de l'inventaire ;
  - AN, profil par profil ;
  - un compte à 4 profils ;
  - la GF ;
  - le Leitstand ;
  - les signaux ;
  - la correspondance.
- Build avec des adresses factices : 139 assets (≤ 140).
- Rouge **préexistant**, déjà rouge sur la base sans mes changements : `tagesbericht/__tests__/netz-leitstand.test.jsx` ② (empreinte d'`AblaufVerwaltung`). Ce n'est pas mon fait, et je n'ai pas remonté le chiffre.

## Défauts relevés par la lecture (signalés, pas corrigés dans ce lot)
- `quellenLeser.js` : `V2_1216.signale` n'existe pas, donc `concept:ablaeufe_v2_1216` AN sans SIGNALE donne un plan de signaux vide (Planspiel : PLANSPIEL-KORREKTUR).
- `zwillingLernenKomplett.js:216` (`traegerUrteil`) et `reglerSimulation.js:576,606` : le relais est borné à `nr ≤ 8`. Les Abläufe du nouveau catalogue qui dépassent 8 pas ne seront jamais proposés (lot Regler).
- `MeinZwilling.jsx:158-165` : les pas du catalogue (`zwilling_meine_ablaeufe`) ne sont rendus que dans Fokus ; dans Fokus, « Erledigt » sur une entrée de catalogue peut renvoyer `nicht_dein_schritt`.
- `geschichten.js:97` : `START_ZIEL` utilise les anciens ids, si bien que les liens sont rejetés sous le nouveau catalogue (Planspiel).
- Les gardes manquantes (`Leitstand.jsx:260`, `zwillingVerteilungNetz.js:34`) sont détaillées dans `registre-parts/*-inventaire.md`.

## Suite (familles)
Lot 4 Netz ; lot 5 Was wäre ; lot 6 App MA ; lot serveur (migrations écrites, coordonnées avec SIGNALE et FIX-SERVEUR).
