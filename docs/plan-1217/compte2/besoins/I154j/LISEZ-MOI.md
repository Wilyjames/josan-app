# I154j — inventaire des scripts qui lisent la PAIE, avec trois patchs pour le compte 1

L'inventaire complet est dans `docs/plan-1217/compte2/audit/PAIE-SCRIPTS.md` : 2544 candidats, 807 filtrés, 124 suspects,
tous étudiés racine par racine, dont 15 sous surveillant. Ce dossier n'en garde que les correctifs qu'on peut appliquer tout
de suite. Les autres familles (instantané figé, ou exclusion qui change un rapport) attendent une décision du compte 1.

## `a-exclusions-trouees.patch` — 7 fichiers, aucune sortie ne change
Ces fichiers ont déjà une exclusion de paie, mais elle est **trouée** : `maLohnSicht.js` manque, la regex n'a pas `/i`
(elle laisse passer `LohnAusgleichHinweis.jsx` ou `LohnkostenAblage.jsx`), ou le test arrive après la lecture.
- scripts/c2-403/scan.mjs, scripts/c2-paie/graphe.mjs, scripts/c2-sicht-ma/pruefen.mjs, scripts/signale-1218/sichtbarkeit.mjs :
  `maLohnSicht.js` ajouté à l'exclusion ;
- scripts/vernetzung/pont-bauen.mjs (zone interdite, donc patch seulement) : `/i` et `maLohnSicht.js` ;
- scripts/c2-mutation/paie-bancs-scan.mjs : la liste complète sert d'arrêt, et le banc est testé **avant** d'être lu ;
- src/__tests__/c2-sans-kopie-1219/schluessel.js (aide de banc) : `/i`.

Preuves (worktree jetable, surveillant `node --import`) :
- 0 PAIE LUE après le patch. Avant : signale 1, pont-bauen 3, paie-bancs-scan 36, schluessel 2.
- Sorties identiques à la tête : `--check` de graphe, sicht-ma, c2-403 et pont-bauen ; `cmp` pour signale ; 126 clés pour schluessel.
- paie-bancs-scan voit une chaîne de paie de plus (134 → 135) : la garde est renforcée.
- 14 bancs verts en UTC et en Europe/Berlin. Un rouge DÉJÀ sur la tête, sans lien : sans-kopie-1219, 6/7.

## `b-ecrivains-paie.patch` — 3 scripts qui RÉÉCRIVAIENT la paie, plus un module commun
- nouveau `scripts/lib/paie-pfad.mjs` : `PAIE_PFAD` (la liste des règles, la même que I154h) et `istPaie()` ;
- scripts/demo/namen-ersetzen.mjs et scripts/localize-dates.cjs : un chemin de paie est sauté avant lecture, il n'est donc
  ni lu ni réécrit ;
- scripts/noms-ersetzen.mjs : `PAIE_PFAD` entre dans `IMMER_AUSSER` : la paie est protégée, et `--bereich` sur la paie
  est refusé.

Ces scripts sont interdits de lancement : seul `dateien()` a été appelé (0 chemin de paie). Bancs verts, UTC et Berlin :
noms-ersetzen 17/17, tutorial-moteur-monde-chapitres 30/30.
**Incident** : `localize-dates.cjs` a été exécuté une fois, par erreur, dans l'arbre jetable, avec sa version **corrigée**.
Il était sans réseau, et `git status` est resté vide. Le détail est dans PAIE-SCRIPTS.md.

## `c-echtzeit-karte-instantane.patch` — echtzeit-karte : l'APP lit sa sortie (à appliquer après b)
Le patch saute la paie avant lecture. Sa part de `src/lib/echtzeitKarte.js` vient de l'instantané figé
`scripts/echtzeit-karte.gesperrt.json`, tiré par différence sans ouvrir la paie. Si la liste des noms change, le script s'arrête.
Preuves : `--check` « aktuell » à l'octet sur ad8ba85aea et bb612c980c ; 0 PAIE LUE (avant : 201) ; contre-épreuves
(34 → 35, ENOENT) ; 18 bancs verts UTC et Berlin. Le détail est dans PAIE-SCRIPTS.md.

## Appliquer (compte 1)
```
git apply docs/plan-1217/compte2/besoins/I154j/a-exclusions-trouees.patch
git apply docs/plan-1217/compte2/besoins/I154j/b-ecrivains-paie.patch
git apply docs/plan-1217/compte2/besoins/I154j/c-echtzeit-karte-instantane.patch
node scripts/echtzeit-karte.mjs --check             # aktuell
node scripts/vernetzung/pont-bauen.mjs --check      # vert
node scripts/c2-403/scan.mjs --check                # vert
```
Les BESOINS COMPTE 1 qui restent (gate-sweep d'abord : src/diagnose/gate-sweep.json est lu par l'app) sont à la fin de PAIE-SCRIPTS.md.
