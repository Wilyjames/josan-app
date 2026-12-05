# Lot 29-bis — message de la garde de `netz_steuerung_zurueck` (M40-NZ)
Branche `m10/netz-zurueck-garde-bis-1205` **@ac7b30a6bf** (lot 75ff3a2b2e, partie de la prod 4291a90c71, + fusion de la prod **0c3bbd76e0** = lot 32). Auteur M40-NZ. Deux commits. Rien n'est posé.
Source : D73 de M40 (point 7), décision 134 (points 1, 2, 3, 5, 6), décision 138 de M10 (29-bis en tête).

## Le défaut (constat RC, D73)
Sur l'écran Steuerung, un refus de la garde du lot 29 affichait « Bitte einen Grund angeben (3–300 Zeichen). ».
`netzSteuerung.js#steuerungFehler` teste `/Schutz/` puis `/Grund/` (22023) AVANT le 22023 générique ; le message du lot 29 contenait
« Grund**einstellung** ». Le refus était juste (rien d'écrit), le texte trompait. Mon banc ⓑ du lot 29 testait `fehlerAus`, pas `steuerungFehler`.

## Le correctif — 20261205101100 (minute 11, %15 = 11)
- (7) `netz_steuerung_zurueck` redéfinie : le corps de 20261205100700 **à la seule ligne du message près** (+ une ligne de commentaire
  « lot 29-bis »). Toujours 22023, aucun changement de front. Nouveau message, sans « Grund » ni « Schutz » :
  « Zurücksetzen auf Version N abgelehnt: Dieser Stand würde Lohn-Abläufe oder die Standardstufen unter die Entscheidung vom 02.12
  senken. Erlaubt bleibt das Zurücksetzen auf die Version vor dieser Entscheidung. »
  `steuerungFehler` le montre désormais **mot pour mot** (branche 22023 générique), `fehlerAus` aussi.
- 20261205100700 n'est **pas** réécrite. Même clé `netz:zurueck_garde_1205`. AUS : le corps de 000520 plus un bloc inerte (inchangé par rapport au lot 29).
  Même signature, droits réémis à l'identique ; la marque « -- lot 29 (netz-zurueck-garde » reste.
- Inverse `supabase/rollback/20261205101100_netz_steuerung_zurueck_garde_bis_inverse.sql` (forme D43) : 55000 sous la clé ; sinon le corps de 100700 à l'octet ; rejouable.
- (6) `supabase/rollback/20261202000520_netz_echt_alles_inverse.sql` : dans le bloc de garde existant, **55000 tant que `netz_steuerung_zurueck`
  porte la marque du lot 29** (`strpos(prosrc, …)` via `to_regprocedure`, forme D43) — il faut jouer d'abord les inverses de 101100 puis de 100700.
  C'était la remarque R1 du lot 29. Un inverse déjà posé est modifié (fichier de rollback, jamais joué d'office ; aucune migration réécrite).
- (1) fiche `docs/schalter/netz-zurueck-garde-1205.md` et ETAT-CIBLE.json/.md : précondition **`netz:pause_fragt_1204` = an**.
- (2) « à l'octet » remplacé par « corps de 000520 plus un bloc inerte » (fiche, ETAT-CIBLE).
- (3) manifest-abweichungen.json : `koerper:netz_steuerung_zurueck(p_version integer, p_grund text, p_simulation uuid)` sous `ausstehend["20261205100700"]`
  et sous `ausstehend["20261205101100"]`.

## Les autres écrans (point 7)
Seul `steuerungRepo.zurueck` (netzVorschlaege.js) appelle `netz_steuerung_zurueck`. Deux écrans l'utilisent :
- **NetzSteuerung.jsx** → `steuerungFehler` : message du serveur montré tel quel (banc).
- **NetzCockpit.jsx, ancien ⏸** (seulement si `netz:pause_fragt_1204` n'est **pas** AN) : `zurueck` vers la dernière version de TEST.
  Sous la décision « tous les Abläufe », ce retour baisse la paie et le défaut → la garde le refuse (22023). L'écran ne montre pas le
  message : hors 55000 / simulation / gesperrt, il dit « Nicht gespeichert – bitte erneut versuchen. ». **Rien n'est changé dans le
  Cockpit** (pas demandé). D'où la précondition (1) : avec `pause_fragt` AN, ⏸ n'appelle plus `zurueck` (il pose la question). Remarque 1 de M3.
- Les autres `.zurueck(` du front (NetzRegelTest, EskalationKetteTeil, SignalSchwelleTeil) appellent d'autres RPC.

## Banc neuf `src/lib/zwilling/__tests__/netz-zurueck-garde-bis-1205-pglite.test.js` (16 tests)
Monde de la prod SANS 101100 (100700 posée), décision « tous les Abläufe » (Lohn à 1, défaut 3), lignes posées par le chemin réel de la Steuerung ; retours en transactions annulées.
- ⑦ ROUGE d'avant constaté : le message du lot 29 → `steuerungFehler` = « Bitte einen Grund angeben » ; après 101100 : message exact, ni /Grund/ ni /Schutz/ ;
  `steuerungFehler(fehlerAus(…)).text === message` ; seule la ligne du message diffère du prosrc de 100700 ; seule la fonction change, droits identiques.
- ⑤ défaut SEUL baissé (V3 met la Lohn à 0, retour sur V2 : aucune ligne Lohn ne baisse, défaut 3 → 1) → refusé ; passait clé AUS.
- ⑤ décision éteinte (`netz:echt_alles_1202` retirée) : le retour R5 passe clé AN, identique à clé AUS.
- ⑤ retour plus ancien que `vorher_version` (version 1) → refusé (voulu, point 4) ; passait clé AUS. `vorher_version` passe toujours, identique.
- ⓐ AUS : chaque retour identique à 100700 seule ; clé AN : mêmes refus / mêmes permis que 100700, seul le texte change.
- ⑥ inverse de 101100 (55000 sous la clé, puis corps de 100700, rejouable) ; inverse de 000520 : 55000 avec la marque, passe après l'inverse de 100700.
**Rouge avant / vert après** : corps de 101100 remplacé par celui de 100700 → **7 rouges** ; avec 101100 → 16/16.

## Listes voisines (ajouts, aucune assertion retirée)
- `vertretung-pglite` NACH : + 20261205101100 (trié).
- `netz-echt-alles-1202-pglite` : base sans 101100 ; ⑩ : assertion **ajoutée** (55000 avec la marque, clé AUS), puis inverses de 101100 et 100700 dans l'ordre inverse, puis l'inverse de 000520 comme avant.
- `netz-zurueck-garde-1205-pglite` (lot 29) : son monde est aussi sans 101100 (il joue 100700 lui-même).

## Preuve (décision 137)
- (A) tête **ac7b30a6bf contient la prod du journal** (afd5b1e51c + 20261205100700 + 20261205100800 = 0c3bbd76e0, fusion sans rebase) ; tous les bancs ci-dessous refaits APRÈS cette fusion.
- (B) recouvrement delta de prod (4291a90c71..0c3bbd76e0, le lot 32) / lot 29-bis :
  - fichiers : `docs/schalter/ETAT-CIBLE.json`, `docs/schalter/ETAT-CIBLE.md`, `vertretung-pglite.test.js` (NACH) — 3 conflits, réglés par union (D59) ; rien d'autre ;
  - fonctions SQL : aucune en commun (lot 32 : `netz_steuerung_anwenden` ; 29-bis : `netz_steuerung_zurueck`) ;
  - tables : aucune écrite par l'un ou l'autre ; clés : aucune en commun (`zwilling:schritt_steuerung_1204` / `netz:zurueck_garde_1205`).
  Le recouvrement n'est pas vide (3 fichiers de liste/doc) : relecture de la fusion par RC demandée avec le lot.
- (C) md5 du prosrc de base attendu pour `netz_steuerung_zurueck(integer,text,uuid)` (= 20261205100700) : **3d2796cfe43f703b0286ec0d2a165a5c** ;
  après 101100 : e005ec497e0cd1521ac189a520fd88ac.

## Bancs (`--maxWorkers=1`, flock), UTC ET Berlin
| banc | UTC | Berlin |
|---|---|---|
| netz-zurueck-garde-bis-1205 (neuf) | 16/16 | 16/16 |
| zone du lot : 122 fichiers (netz_steuerung_*, echt-alles, zurueck-garde lot 29, anwenden-zu lot 32, t11, t12-etat-cible, vertretung, manifeste w2, inverses, scanners statiques des migrations, steuerungFehler) + lauf4 + audit* + design* — 734 fichiers | 729/734 (voir ci-dessous) | 733/734 (voir ci-dessous) |
| db-manifest vergleich | 0 écart | 0 écart |
| build (4 adresses factices, D70) | 140 assets (MAX_ASSETS 140), 0 domaine ni clé réels dans dist/ | — |
| eslint (fichiers JS du delta) | 0 | — |

Avant la fusion du lot 32 (tête 75ff3a2b2e) : zone du lot 121/121 fichiers, 1658/1658 en UTC et en Berlin.

**Rouges, aucun du lot :**
- `lauf4/liens.test.js` ⑦ (UTC et Berlin) : « registre en retard sur le code : relancer node scripts/v10/lauf4/liens.mjs » — 20 lignes, toutes sur
  `src/modules/fuhrpark/repository.js` (décalage de lignes après adac-speichern, prod afd5b1e51c). **Même rouge sur la prod nue 0c3bbd76e0**
  (worktree détaché, 10/11). Le lot ne touche aucun fichier fuhrpark. Je ne régénère pas le registre ici (hors lot) : à donner au porteur de adac-speichern ou à trancher.
- UTC seulement : `lauf4/banc-befunde`, `banc-doublon`, `banc-last`, `banc-spielen` refusent par leur garde `zeitzonePruefen` (« TZ=Europe/Berlin attendu ») :
  bancs Berlin seuls par construction ; verts à Berlin.

## Clés à allumer après la pose
Aucune nouvelle. `netz:zurueck_garde_1205` reste AN (décision 138). Précondition à vérifier : `netz:pause_fragt_1204` = an.

## Mise à jour 05.12 ~11:20Z — fusion de train19 (D67)
- Tête **6edf9df64a** = ac7b30a6bf (RC GO) + fusion de **train19 9e6fed5808** (prod 09:59Z : 20261205100000, régénération lauf4). Un conflit : vertretung NACH, union triée (161). Registres lauf4 repris de train19 sans conflit.
- (B) recouvrement train19 / 29-bis : le seul fichier NACH ; aucune fonction, table ni clé commune.
- Bancs refaits après la fusion (734 fichiers) : **Berlin 734/734** ; UTC 730/734 (4 bancs lauf4 réservés à Berlin, voulus). **liens ⑦ vert.** Manifeste 0 écart (UTC, Berlin). Build factice 140 assets, aucune valeur réelle.
- `rollen-inventar-wache` (hors zone) : rouge hérité de la prod (netzLauf.js:38, netz_cockpit_teil():37-38), sans lien avec le lot.
