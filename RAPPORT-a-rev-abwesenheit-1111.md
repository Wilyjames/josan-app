# RAPPORT — revue abwesenheit (`a/rev-abwesenheit-1111`)

Poste M1.c-zeit (compte M1) — reprise de la Revue 02 (autre compte, tête af1acb4d57, sans rapport dans git : le relevé est dans `coord/uebergabe:CHEFS-1111/groupe-2.md`, lignes « 02 abwesenheit »).

## Fait avant la reprise (Revue 02 + Audit 02, lu par `git log`)
| hash | id | ce qui change |
|---|---|---|
| 3b2f3d331 | mod-1 | après une Rückfrage, le motif du bureau n'est plus rangé comme texte du Mitarbeiter (`antragGrund`) |
| 866bfff10 | mod-2 | cloches « Krank im Urlaub » / « Krank gemeldet (Durchführung) » en TT.MM.JJJJ |
| f25688110 | mod-3 | une absence ancienne sans nom ne blanchit plus l'Übersicht |
| f1c755b2a | mod-4 | le mois tapé à la main (11.2026) filtre l'Übersicht |
| 86c09ab4e | rev-1 | une Krankmeldung portant maId couvre la Schicht |
| 89a4b3279 | rev-2 | avis « Krank im Urlaub » en TT.MM.JJJJ |
| dedd096b7 | rev-3 (TRANCHÉ) | « 1 Tag » au singulier (P015-F8, P095-F5, P025-F5) |
| 5ffd01b89 | rev-4 (TRANCHÉ) | Einsatz-Freigaben non lues : « nicht geladen » + « Erneut laden » |
| 29143a3b0 | rev-5 (TRANCHÉ) | l'Übersicht suit le jour de Berlin (P015-F7) |
| d8a36611e | rev-6 (TRANCHÉ) | carte « Rest vorher → nachher » : maId d'abord, nom sinon |
| 3917cc8ec | rev-7 | avertissement eslint levé dans AbwesenheitWaechter |
| 459e54ebf, 3b6e6be0a | rev-8, rev-12 | absence de la Zeiterfassung : « vom Büro erfasst » (P015-F10, ZB-ext1) |
| dfebfe922 | rev-10 | message de décision au Mitarbeiter non perdu en collision (P095-F2, part module) |
| 2ac103a6e | rev-13 | un second poste n'écrase plus la décision d'un autre (P025-F7, part module) |
| 22fa743fd, 7f257be11, af1acb4d5 | rev-9, 11, 14 | bancs de parcours 015 / 095 / 025 repris sans « .rouge » |

Déjà fondu dans la candidate du train 30 par le wagon 2.1 : jusqu'à 22fa743fd8. Pas encore dans `coord/train-ecrans-5` déployé (@ac82d59cc9).

## Reprise M1.c-zeit (11.11)
- `a/mod-abwesenheit-1111` (f1c755b2a2) déjà contenue : rien à fusionner.
- `origin/coord/train-ecrans-5` @ac82d59cc9 fusionnée (merge, sans conflit).
- Réserve des LOTS : voir le même paragraphe dans `RAPPORT-a-rev-zeitbefund-1111.md` — seuls quatre bancs d'abwesenheit sont changés par le Lot C lui-même (`agenten-szenario-s25-…`, `…s36-die-tuer-…`, `…s36-ein-tag-…`, `audit1011-genehmigen-fragt-mit-rest`) : pas touchés avant son VERDICT. Les sources citées pour `a/lot-j-geld-sicht-1111` n'y sont que par la fusion du wagon 2.1.

## Bancs (après fusion du train)
- Tous les bancs qui lisent `modules/abwesenheit` ou `abwesenheitRepository` (56 fichiers) + `src/modules/zeitbefund` → **0** (87 fichiers, 962 tests).
- `src/__tests__/{parcours-015,parcours-025,parcours-095,mod-abwesenheit,mod-rev-abwesenheit}-1111` → **0** (19 fichiers, 50 tests).
- `npx eslint src/modules/zeitbefund src/modules/abwesenheit src/__tests__/mod-abwesenheit-1111 src/__tests__/mod-rev-abwesenheit-1111` → **0** (aucun avertissement).
- `npm run build` → **0**, 133 fichiers dans `dist/assets`.
- Invariants : App.jsx 22520, styles.js 21440, roles.js 1901.

## Migrations
Aucune (plage M1.c-zeit 20261111413000–413399 non utilisée).

## POINT D'ARRÊT
Wagon 1 rendu à A. Suite : revue en profondeur (fonction, serveur, lenteur, collisions, CSS 390/820/1440) des parties non relues.

## SAUVEGARDE §8 (11.11, ~09:00Z) — M1.c-zeit s'arrête ici
- Aucun changement de code depuis le wagon 1 (a9e0905ca9). Ce commit-là porte une ligne « Co-Authored-By » avec un nom de modèle (défaut du harnais) : laissé (aucun force-push), signalé.
- Fautes reçues non traitées : PR-gf-c-15 (bus `20261111T041519Z-M2_p-gf-c-M1_c-zeit-repx` : décider depuis une liste périmée renverse une décision en silence) ; P025-F7 (bus `…tgvr`) : part module déjà dans 2ac103a6e, à vérifier puis acquitter.
- **POINT D'ARRÊT** : wagon 1 rendu à A (a9e0905ca9), VERDICT non reçu. Revue en profondeur non commencée.

## TRANSMISSION §9 (11.11, ~09:55Z) — relève M1.c-zeit arrêtée sur ordre (M1 → M2)
- Aucun changement de code par la relève. Pas de merge de `origin/coord/train-ecrans-5` (fddbebab1e) fait : 8 devant / 483 derrière. Build et bancs à rejouer après le merge (merge, jamais rebase). Aucun patch en attente.
- Wagon 1 (a9e0905ca9) : VERDICT de A toujours non lu par ce poste.
- Messages du bus NON traités : `20261111T041519Z-M2_p-gf-c-M1_c-zeit-repx` (PR-gf-c-15, MAJEUR paie : décision renversée depuis une liste périmée, genehmigt → abgelehnt, ok:true) ; `20261111T035243Z-M1_r15a-M1_c-zeit-tgvr` (P025-F7 repository.js:56,161,165 : vérifier au banc si 2ac103a6e le couvre, puis acquitter). Les autres messages (zeitbefund) sont listés dans RAPPORT-a-rev-zeitbefund-1111.md.
- **POINT D'ARRÊT (transmission)** : 1. merge train-ecrans-5, bancs, build ; 2. PR-gf-c-15 (banc rouge d'abord ; correction qui réduit un droit / change la paie derrière interrupteur AUS) ; 3. P025-F7 ; 4. revue en profondeur (serveur, lenteur, collisions, CSS 390/820/1440) non commencée.

---

## REPRISE M2 (11.11, ~12:15Z) — M1.c-zeit continue au point d'arrêt §9
- Merge `origin/coord/train-ecrans-5` (fddbebab1e) → 12fb484bd1 (propre, aucun rebase). Bancs abwesenheit + voisins : 89 fichiers / 762 verts ; eslint 0.
- PR-gf-c-15 (rev-14) : la porte `entscheiden` accepte `erwartet` (1er argument) comme alias de `vorher` (P025-F7, 2ac103a6e) et rend `veraltet: true` avec `ueberholt`. Lignes remplacées (317 lignes, comme avant). Banc .rouge de m2/p-gf-c-1111 joué tel quel : VERT ; banc .rouge P025-F7 du parcours 025 (a/parcours-025-1111) joué tel quel : VERT. Copie du module : `__tests__/pr-gf-c-15-entscheid-veraltet.test.js`. 90 fichiers / 763 verts.
- Pas d'interrupteur : sans `erwartet`/`vorher` la porte agit comme avant ; aucun droit retiré, aucun temps compté changé.
- Part App.jsx:13409 (passer `vorher: a.status`, montrer le refus, Verlauf sur `tor.antrag.status`) : à A.u-app2 (déjà routée par r15a pour P025-F7 ; redite dans le RENDU).
- P025-F7 : part module vérifiée au banc → acquittée.

### POINT D'ARRÊT
Wagon 3 c-zeit (PR-dispo-c-12 sur zeitbefund + PR-gf-c-15 ici) à rendre à A. Puis PR-tl-c-03, F22b.

## POINT D'ARRÊT FINAL (11.11, ~12:15Z)
- Trains 31 (d39850566f) et 31b (05b3aff10f) fusionnés par merge ; 90 fichiers / 763 verts. PR-gf-c-15 (rev-14, 4e038fa73b) rendue dans le wagon 3. Aucune migration. Poste FINI ; détail : RAPPORT-a-rev-zeitbefund-1111.md.
