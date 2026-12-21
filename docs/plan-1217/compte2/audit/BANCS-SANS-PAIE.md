# I158i — C2-BANCS-C2-SANS-PAIE (compte 2, 19.12.2026)

But : aucun banc c2 déjà posé ne lit la paie (règle C1 07:44Z). La recette est celle de `audit/BUEHNE-KERN.md` (I158h).

## Recensement (sans lire la paie)

Tête 843dd21f65 au départ, branches basées sur 7f29601cca (aucun des fichiers touchés n'a changé entre les deux).

- Candidats trouvés par `git grep` avec les pathspecs PAIE_AUSSCHLUSS complets :
  - (a) importe `anschluss/__tests__/_rechte.js` ;
  - (b) importe `c2-echt-r-serie-1219/_buehne.jsx` ;
  - (c) lance un `git grep` sur src sans `maLohnSicht.js` dans ses exclusions ;
  - (d) contient `readdirSync` ET `readFileSync` sans aucun filtre `lohn`/`LOHN`/`PAIE`.
- Auteur : celui du commit qui a AJOUTÉ le fichier (`git log --diff-filter=A`). 80 fichiers c2 ; 54 marqués ; 48 après les exclusions
  (vsk I150k, repli-22 I163e, allumage-21 et echt-zugang I167b, a61-reste I157e, prognose-echt I166c, moteurs-1216 et
  pilot-kopie-wort I148k).
- Chaque banc a d'abord été rejoué tel quel, sans wache, en UTC : c'est le compte « avant ». Il a ensuite été rejoué sous
  `paie-garde.wache.mjs` (6389f71fe3). C'est le surveillant qui a tranché : une marque (d) sans lecture de paie n'était pas un défaut.

## Les trois causes, et leur correction

1. **`_rechte.js` / `_buehne.jsx` → rechteKatalog → roles.js → paie** : les trois `vi.mock` de la recette, insérés en tête du banc,
   chemins relatifs au banc : `lohnKontoProfile` {kontoProfile, istLohnRecht}, `lohnEntscheide1111` {lohnEntscheidAn,
   LOHN_ENTSCHEIDE_SCHALTER, lohnEntscheideQuelle}, `modules/lohn/lohnGruppeQuelle` {lohnGruppeQuelleSetzen}.
2. **La regex `LOHN` de `c2-sans-kopie-1219/schluessel.js` tient compte de la casse.** `c2Schluessel()` (appelée par
   `_buehne.jsx karte()`) LISAIT donc `src/components/LohnAusgleichHinweis.jsx` (trouvé par un journal des lectures : lecture
   alphabétique de src/components). Correction, selon COORD 08:41Z : `LOHN` reste intacte, aucune ligne de garde n'est retirée ;
   le filtre de `c2Schluessel` ajoute `|| /(^|\/)lohn/i.test(rel)` AVANT la lecture. Le changement est le même dans les lots -a et
   -b, donc la fusion est propre.
3. **Parcours de src/ sans filtre** (16 bancs, plus 4 sans lecture de paie mesurée, lot -e) : `readdirSync` est remplacé, en tête
   du banc, par une version qui ne rend jamais une entrée de paie (`PAIE_REGEL` en copie exacte de paie-garde.mjs:15, `/i`). C'est
   le même principe que `gardeFs` (l.29) : le parcours ne voit pas le fichier, donc ne le lit pas.
   - Le filtre se fait sur le NOM, avant toute lecture.
   - `c2-garde-hotes-1219` parcourt `dist/` : les chunks `Lohn*` (ex. `LohnBereich-*.js`) ne sont plus lus. Sa recherche d'hôtes
     ne les couvre donc plus.
4. **`git grep` sans PAIE_AUSSCHLUSS** (3 bancs) : les pathspecs complets, en copie exacte de
   `docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs:15`.
   - `gedaechtnis/voreinstellung-1219` passait par `execSync("git grep … || true")`. wache refuse ce `git grep` en chaîne shell
     dès que les pathspecs entre guillemets nomment `lohn*`. Il passe par `execFileSync("git", [...])`, comme les autres.

## Résultat, banc par banc

Colonnes : lot · banc · compte « avant » (tête, sans wache, UTC) · compte sous wache UTC · Berlin · surveillant UTC · Berlin.

| Lot | Banc | Avant | Sous wache (UTC · Berlin) | [wache] (UTC · Berlin) |
|---|---|---|---|---|
| a | `__tests__/c2-datenwahl-repli-1219/datenwahl-repli-1219.test.jsx` | 9 passed (9) | 9 passed (9) · 9 passed (9) | 421 lectures, 0 paie · 421 lectures, 0 paie |
| a | `__tests__/c2-echt-r-serie-1219/echt-r-serie-1219.test.jsx` | 52 passed (52) | 52 passed (52) · 52 passed (52) | 641 lectures, 0 paie · 641 lectures, 0 paie |
| a | `__tests__/c2-echt-r-serie-1219/echt-r23-veraltet-1219.test.jsx` | 5 passed (5) | 5 passed (5) · 5 passed (5) | 634 lectures, 0 paie · 634 lectures, 0 paie |
| a | `__tests__/c2-echt-r-serie-1219/echt-r25-rechnungen-1219.test.jsx` | 11 passed (11) | 11 passed (11) · 11 passed (11) | 638 lectures, 0 paie · 638 lectures, 0 paie |
| a | `__tests__/c2-echt-r-serie-1219/echt-repli-kopie-1219.test.jsx` | 3 passed (3) | 3 passed (3) · 3 passed (3) | 641 lectures, 0 paie · 641 lectures, 0 paie |
| a | `__tests__/c2-echt-rouges-1219/krise-echt-9-5.test.jsx` | 8 passed (8) | 8 passed (8) · 8 passed (8) | 442 lectures, 0 paie · 442 lectures, 0 paie |
| a | `__tests__/c2-echt-rouges-1219/steuerung-ziel-echt-10-6.test.jsx` | 6 passed (6) | 6 passed (6) · 6 passed (6) | 508 lectures, 0 paie · 508 lectures, 0 paie |
| a | `__tests__/c2-rouges-8-1219/lage-echt-10-2.test.jsx` | 1 failed | 6 passed (7) | 1 failed | 6 passed (7) · 1 failed | 6 passed (7) | 466 lectures, 0 paie · 466 lectures, 0 paie |
| a | `__tests__/c2-rouges-8-1219/signale-echt-12-3.test.js` | 5 passed (5) | 5 passed (5) · 5 passed (5) | 357 lectures, 0 paie · 357 lectures, 0 paie |
| b | `modules/v2/__tests__/rechte-c2-ecrans-1219.test.jsx` | 15 passed (15) | 15 passed (15) · 15 passed (15) | 478 lectures, 0 paie · 478 lectures, 0 paie |
| b | `modules/v2/__tests__/rechte-v2-1219.test.jsx` | 21 passed (21) | 21 passed (21) · 21 passed (21) | 544 lectures, 0 paie · 544 lectures, 0 paie |
| b | `modules/v2/__tests__/rechte-v2-weitere-1219.test.jsx` | 19 passed (19) | 19 passed (19) · 19 passed (19) | 583 lectures, 0 paie · 583 lectures, 0 paie |
| b | `modules/v2/ansicht/fristen/__tests__/fristen-echt-1219.test.jsx` | 10 passed (10) | 10 passed (10) · 10 passed (10) | 640 lectures, 0 paie · 640 lectures, 0 paie |
| b | `modules/v2/ansicht/zwilling/__tests__/relecture-graphe-1219.test.jsx` | 4 passed (4) | 4 passed (4) · 4 passed (4) | 342 lectures, 0 paie · 342 lectures, 0 paie |
| b | `modules/v2/ansicht/zwilling/__tests__/zwilling-graphe-1219.test.jsx` | 17 passed (17) | 17 passed (17) · 17 passed (17) | 507 lectures, 0 paie · 507 lectures, 0 paie |
| b | `modules/v2/ansicht/zwilling/__tests__/zwilling-reel-1219.test.jsx` | 24 passed (24) | 24 passed (24) · 24 passed (24) | 507 lectures, 0 paie · 507 lectures, 0 paie |
| b | `modules/v2/szenario/__tests__/arbeit11.test.js` | 10 passed (10) | 10 passed (10) · 10 passed (10) | 306 lectures, 0 paie · 306 lectures, 0 paie |
| b | `modules/v2/szenario/__tests__/echt-r33-i160d-1219.test.js` | 36 passed (36) | 36 passed (36) · 36 passed (36) | 420 lectures, 0 paie · 420 lectures, 0 paie |
| c | `__tests__/c2-garde-hotes-1219.test.js` | 6 passed (6) | 6 passed (6) · 6 passed (6) | 265 lectures, 0 paie · 265 lectures, 0 paie |
| c | `modules/v2/ansicht/__tests__/audit-04-05-1219.test.jsx` | 10 passed (10) | 10 passed (10) · 10 passed (10) | 467 lectures, 0 paie · 467 lectures, 0 paie |
| c | `modules/v2/bildschirme/__tests__/bildschirme-1219.test.js` | 12 passed (12) | 12 passed (12) · 12 passed (12) | 270 lectures, 0 paie · 270 lectures, 0 paie |
| c | `modules/v2/messen/__tests__/nutzen-18-6.test.js` | 15 passed (15) | 15 passed (15) · 15 passed (15) | 284 lectures, 0 paie · 284 lectures, 0 paie |
| c | `modules/v2/modell/__tests__/schalter-ebenen-1219.test.js` | 3 passed (3) | 3 passed (3) · 3 passed (3) | 267 lectures, 0 paie · 267 lectures, 0 paie |
| c | `modules/v2/modell/__tests__/voreinstellung-1219.test.js` | 20 passed (20) | 20 passed (20) · 20 passed (20) | 276 lectures, 0 paie · 276 lectures, 0 paie |
| c | `modules/v2/personal/__tests__/antwort-wirkung-1219.test.js` | 9 passed (9) | 9 passed (9) · 9 passed (9) | 279 lectures, 0 paie · 279 lectures, 0 paie |
| c | `modules/v2/personal/__tests__/voreinstellung-1219.test.js` | 8 passed (8) | 8 passed (8) · 8 passed (8) | 288 lectures, 0 paie · 288 lectures, 0 paie |
| c | `modules/v2/ressourcen/__tests__/rueckkehr-1219.test.js` | 14 passed (14) | 14 passed (14) · 14 passed (14) | 276 lectures, 0 paie · 276 lectures, 0 paie |
| c | `modules/v2/szenario/__tests__/voreinstellung-1219.test.js` | 6 passed (6) | 6 passed (6) · 6 passed (6) | 299 lectures, 0 paie · 299 lectures, 0 paie |
| d | `modules/v2/gedaechtnis/__tests__/voreinstellung-1219.test.js` | 12 passed (12) | 12 passed (12) · 12 passed (12) | 275 lectures, 0 paie · 275 lectures, 0 paie |
| d | `modules/v2/zeit/__tests__/maxalter-1219.test.js` | 9 passed (9) | 9 passed (9) · 9 passed (9) | 53 lectures, 0 paie · 53 lectures, 0 paie |
| d | `modules/v2/zeit/__tests__/neuberechnen-1219.test.js` | 13 passed (13) | 13 passed (13) · 13 passed (13) | 382 lectures, 0 paie · 382 lectures, 0 paie |
| d | `modules/v2/zeit/__tests__/zeit-audit13-1219.test.js` | 10 passed (10) | 10 passed (10) · 10 passed (10) | 270 lectures, 0 paie · 270 lectures, 0 paie |
| d | `modules/v2/zeit/__tests__/zeit-genau-1219.test.js` | 12 passed (12) | 12 passed (12) · 12 passed (12) | 280 lectures, 0 paie · 280 lectures, 0 paie |
| d | `modules/v2/ziel/__tests__/banc-croise-8-1-1219.test.js` | 15 passed | 4 expected fail (19) | 15 passed | 4 expected fail (19) · 15 passed | 4 expected fail (19) | 325 lectures, 0 paie · 325 lectures, 0 paie |
| d | `modules/v2/ziel/__tests__/kreuz-8-1-1219.test.js` | 7 passed (7) | 7 passed (7) · 7 passed (7) | 302 lectures, 0 paie · 302 lectures, 0 paie |
| d | `modules/v2/ziel/__tests__/rahmen-audit08-1219.test.js` | 10 passed (10) | 10 passed (10) · 10 passed (10) | 280 lectures, 0 paie · 280 lectures, 0 paie |
| d | `modules/v2/ziel/__tests__/voreinstellung-1219.test.js` | 9 passed (9) | 9 passed (9) · 9 passed (9) | 279 lectures, 0 paie · 279 lectures, 0 paie |
| e | `modules/v2/__tests__/modes-10-3-1219.test.jsx` | 14 passed (14) | 14 passed (14) · 14 passed (14) | 449 lectures, 0 paie · 449 lectures, 0 paie |
| e | `modules/v2/ansicht/haus/__tests__/ziel-haus-1219.test.js` | 12 passed (12) | 12 passed (12) · 12 passed (12) | 326 lectures, 0 paie · 747 lectures, 0 paie |
| e | `modules/v2/auditreste/__tests__/audit-revue-1219.test.js` | 11 passed (11) | 11 passed (11) · 11 passed (11) | 282 lectures, 0 paie · 282 lectures, 0 paie |
| e | `modules/v2/auditreste/__tests__/preuves-lignes-1219.test.js` | 44 passed (44) | 44 passed (44) · 44 passed (44) | 265 lectures, 0 paie · 265 lectures, 0 paie |

41 bancs, 82 mesures : même compte qu'avant partout, 0 paie partout, 0 lecture refusée.
- `lage-echt-10-2` a 1 rouge, identique sur la tête sans wache (« relais vide »). Il est hors paie et n'a pas été traité.
- `banc-croise-8-1` et `kreuz-8-1` : leur compte « avant » a été mesuré après l'ajout des pathspecs. Ces pathspecs n'excluent
  que des fichiers de paie, aucun fichier attendu par ces bancs.

## Décision C1 08:00Z (voie a)

Les imports de `_rechte.js` / `_buehne.jsx` sont TOLÉRÉS. Les `vi.mock` des lots -a et -b ne sont donc pas exigés : ils sont
gardés parce qu'ils rendent ces bancs vérifiables sous wache, sans changer aucun compte.

## Non corrigés

| Banc | Pourquoi | Où |
|---|---|---|
| `c2-sans-kopie-1219/sans-kopie-1219.test.js` | BESOIN — assemble les écrans par rolldown (`mod-gemeinsam-1111/_chromium.js buendeln`) pour Chromium : rolldown lit `lib/lohn.js`, `vi.mock` ne s'applique pas | besoins/I158i/LISEZ-MOI.md |
| `c2-aus-octet-global-1219/aus-octet-global-1219.test.js` | BESOIN — idem (rolldown) ; traité par la fenêtre I164e, non touché ici ; sa référence d'empreintes est écrite par le compte 1 (`referenz-schreiben.mjs`) ; il était déjà rouge à la tête (72 empreintes) | besoins/I158i/LISEZ-MOI.md |
| `c2-migrations-aller-retour-1219`, `kanal/relecture-sql-c2-1219-pglite` | lisent `supabase/migrations` pour bâtir le schéma, y compris les migrations `lohn*`. C'est voulu : paie-garde.mjs:55 laisse `MIGRATION_PAIE` hors de `istPaie`. 0 paie sous wache. | aucun |
| `maxalter-heiss-1219-browser` (marqué a) | 1/1 sous wache, 0 paie : son import de `_rechte.js` ne charge pas la paie dans ce contexte | aucun |
| `src/__tests__/c2-echt-r-serie-1219/_buehne.jsx`, `referenzen/knotenIo.js` | aide de banc (corrigée par ses importeurs et par `schluessel.js`) ; lister n'est pas lire (garde dans referenzen20.js) | aucun |

## Branches

| Branche | Contenu |
|---|---|
| reprise/c2-seul-bancs-sans-paie-1219-a | schluessel.js + 9 bancs (a/b) sous src/__tests__ |
| reprise/c2-seul-bancs-sans-paie-1219-b | schluessel.js + 9 bancs (a) sous src/modules/v2 |
| reprise/c2-seul-bancs-sans-paie-1219-c | 10 bancs (d) |
| reprise/c2-seul-bancs-sans-paie-1219-d | 6 bancs (d) + 3 bancs (c) |
| reprise/c2-seul-bancs-sans-paie-1219-e | 4 parcours (d) sans paie mesurée, filtrés quand même ; ce rapport ; besoins/I158i |
