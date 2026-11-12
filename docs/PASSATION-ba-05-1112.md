# PASSATION · M1.ba-05 · 12.11.2026 (fenêtre arrêtée à 09:32Z, décision M1)

Fenêtre arrêtée après la 2e infraction à la règle navigateur durcie (reçue à 08:22Z).
- Les bancs navigateur qui passent par un AIDE (`_welt.mjs`…) sont restés dans mes listes vitest : la règle `git grep -lE 'playwright|chromium|puppeteer' -- '*.test.*'` ne voit que le fichier de test.
- Ils ont tourné par vitest, avec env -u et la garde @6dfaaf9adb, mais **sans le lanceur-piège** :
  - balayage H-MAT, 07:56Z–08:32Z ;
  - balayage T02, ~08:45Z–09:33Z (arrêté) ;
  - 950 bancs App.jsx sur une copie de prod, 09:18Z–09:29Z ;
  - p067 seul, ~09:29Z.
- La garde a compté **0** tentative vers un Supabase réel dans les trois journaux.

**À la reprise :**
- Construire chaque liste vitest en retirant AUSSI la sortie de `docs/passation-ba-05-1112/browser-trans.mjs`, qui suit les imports relatifs transitifs et sur-exclut volontairement : `node docs/passation-ba-05-1112/browser-trans.mjs <racine> <fichier-liste>`.
- Lancer TOUT balayage large par le lanceur-piège de M2, et exiger « tentatives sortantes : 0 ».
- `rm -rf ./dist` après chaque reprise : le hook session-start le rebâtit.

Règles constantes, inchangées :
- ne jamais éditer App.jsx, styles.js, roles.js ni src/lib ;
- commits sans ligne de signature (`git commit -F`) ; vérifier `git log origin/<base>..HEAD --format=%B | grep -ciE 'claude-session|co-authored'` = 0 ;
- pas de force-push, pas de rebase, pas de PR ;
- ma plage de migrations : 418400–418499, numéros attribués par A/M1.

## LA CAUSE COMMUNE DES ROUGES « DE LIGNES »

Le drehbuch du Gate Sweep (`docs/AUTOPILOT/VT2609/LAUF-4/drehbuch`, banc `lauf4/kontrollen` ①) cite des fichiers **par numéro de ligne** : material/repository.js jusqu'à 2815 (base), fuhrpark/repository.js jusqu'à 1716, ProfilMaquette.jsx (581, 686…). D'autres bancs font de même : leser-anker, liens, la carte echtzeit.

**On ne touche pas au drehbuch.** On répare dans le code, sans ajouter de ligne au-dessus d'une ligne citée :
- le code neuf va en fin de fichier (par ex. un objet `verlustKv`) ;
- ou chaque ajout va **sur la ligne de sa voisine**.

Pour lister les écarts restants : le script de comparaison générateur ↔ drehbuch, à recopier depuis ce document, section « outil kdiff » plus bas.

## 1 · H-MAT-VERLUST — `m1/ba-05-mat-verlust-1112` @ **67303e27e6** (vérifié par M1 ; RENDU à A, bus …3jwf)
- Base prod ed6b4c7ad0 (33b). M1 a vérifié le merge-tree propre sur la prod bc5303fb60.
- Interrupteur `material:verlust_nachtraeglich` (AUS). Migration **20261112418401** (attribuée par A), fiche `docs/schalter/material-verlust-nachtraeglich.md`.
- Bancs : `src/__tests__/h-mat-verlust/` :
  - jsx 7 ;
  - PGlite 6 ;
  - navigateur `a7-und-verlust-browser.test.js` 4/4 à travers le piège, sorties 0 : A7 AUS refusé / EIN écrit / Lager lit / perte nachträglich Bestand 20 → 18.
- Revérifié avant l'arrêt : 170 fichiers / 2260 tests verts (kontrollen compris).
- Conflit attendu avec m2/zero-material-ma-1111 : seulement `supabase/baseline/manifest-abweichungen.json`, deux ajouts en fin d'`ausstehend` → union.
- Question au propriétaire (via A) : le MA doit-il aussi déclarer une PERTE ? D'ici là, rien : la porte reste à qui écrit le matériel.

## 2 · ba-05-suite — `m1/ba-05-suite-1111` @ **03c1cd677a** (wagon c d'A.u-app3, ROUGE seule) — À FAIRE EN PREMIER (le wagon attend)

Signalé par A.chef-uniques (…j1wu), via M1 à 09:29Z. Quatre rouges, les mêmes décalages de lignes que sur H-MAT :
1. `lauf4/kontrollen` ① : texte attendu à material/repository.js:1199 ;
2. `leser-anker` ⑬ ;
3. `liens` ⑦⑨ : 20 lignes sur material/repository.js ;
4. `w2` carte echtzeit : `echtzeitKarte.js` à **régénérer par son générateur** (pas à la main).

À faire :
- `git diff -U0 <base> HEAD -- src/modules/material/repository.js` (et les autres fichiers cités) ;
- chaque hunk qui AJOUTE des lignes au-dessus d'une ligne citée va sur la ligne de sa voisine, ou le bloc neuf part en fin de fichier ;
- ensuite, le générateur de la carte echtzeit ;
- aucune borne montée, aucun expect retiré ;
- donner la tête à A.chef-uniques et à M1.

Rappel du contenu de la branche : train 33 fusionné. Les conflits ont été résolus en unions : imports de fahrgemeinschaft/repository.js (1866 lignes), bestandslage.js, MaterialLage (einheit, zielBs/freigeworden), MaterialVerfolgung (mengeWortVon, Verbrauch ohne Ausgabe).

## 3 · terrain Fuhrpark — `m1/ba-05-terrain-fuhrpark-1111` @ **3e5afc6c96** (vérifié par M1)
- Photos au PV (`fotoAnhang.js`, `fotoIds` ≤ 6), photo à la Panne MA, TeamFahrzeuge.
- Réparé pour le drehbuch (chaque ajout sur la ligne de sa voisine) : 87 fichiers / 1181 tests verts, aucun écart drehbuch.
- G3 (roles.js) : FAUTE déjà envoyée, M1 a choisi l'option A.
- ba-13 (T08) fusionne sans conflit avec cette branche et avec T02 (son message de 08:32Z).

## 4 · T02 — `m1/t02-1112` @ **38045bed41** (NON PRÊT)

Contenu :
- Schaden / Unfall sur tout véhicule utilisé (pool, Fahrgemeinschaft), avec photo et date ;
- interrupteur `fuhrpark:schaden_jedes_fahrzeug` (AUS) ;
- ② décision M1 : l'écriture directe (`ereignisse nur_neu`) sur un véhicule non utilisé est fermée derrière l'interrupteur SÉPARÉ `fuhrpark:schaden_nur_eigenes_fahrzeug` (AUS, retrait de droit), par le déclencheur **trg_15f_app_state_fuhrpark_schaden** ;
- migration **20261112418480** (numéro de M1). M1 signale trg_15f à A.chef-train pour l'acte de registre combiné (T08, T11, T02 : 77 → 80) ;
- fiches `docs/schalter/fuhrpark-schaden-jedes-fahrzeug.md` et `…-nur-eigenes-fahrzeug.md` ;
- bancs `src/__tests__/t02-schaden/` : jsx 6, PGlite 8 (⑧ : AUS accepté, EIN refusé) ;
- manifeste `ausstehend` 20261112418480 posé.

Reste à faire, dans cet ordre :
1. Fusionner `m1/ba-05-terrain-fuhrpark-1111` @3e5afc6c96 dans T02 (la réparation drehbuch du terrain).
2. Appliquer le même traitement aux ajouts de T02 :
   - fuhrpark/repository.js : l'import de la ligne 27 est déjà sur sa ligne ; le bloc `kv.schadenMelden` (40 lignes, inséré avant `panneStatusSetzen`) part en fin de fichier ; la ligne de façade va sur sa voisine ;
   - ProfilMaquette.jsx : l'import et le montage `<SchadenMelden …/>` vont sur la ligne de leurs voisins ;
   - puis `lauf4/kontrollen` et le script kdiff doivent dire 0 écart.
3. Rouges à classer :
   - `hygiene-base/c-eventlog` ⑤ : rouge à cause de trg_15f, **attendu** (M1 : +1 déclencheur, acte combiné). **Ne pas toucher la borne.**
   - `w4/r34-kraftstoff-geste-unter-einer-sekunde-pglite` : vert sur la prod. Le lancer SEUL sur T02 : vert seul → charge, le noter ; rouge seul → à moi.
   - `audit-knopf-ohne-grund` : préexistant (voir § 5).
   - `lauf4/sceaux-morts` ② et `qcm/r1-nachzug` ② : rouges connus d'avant, pas de moi.
4. Balayage large par le lanceur-piège (listes filtrées par browser-trans.mjs), puis RENDU/WAGON.
5. Signalé à A et décidé par M1 : la porte serveur `fuhrpark_schaden_melden` rejuge (session MA, interrupteur, véhicule utilisé, moment ≤ 7 j sans motif, liste blanche, idempotence clientRequestId).

Worktree local de travail : `$S/wt-t02` (S = scratchpad de la fenêtre). Une nouvelle fenêtre clone depuis origin.

## 5 · FAUTE audit-knopf-ohne-grund (envoyée à A.chef-uniques, bus …iwk6 ; copie A …dido)

Le banc `src/__tests__/audit-knopf-ohne-grund.test.js` est rouge sur la **prod bc5303fb60** elle-même, donc préexistant (ZÉRO ROUGE : M1 demande la réparation). App.jsx est à A : **ne pas l'écrire soi-même**.

Le patch remplace dans la ligne. Aucune insertion, nombre de lignes inchangé.

**`src/legacy/App.jsx:15291`**
- old : `disabled={!!busyW||!darfSchreiben("kraftstoff",drole||"",(sd&&sd.schreibrechte)||null)} data-anker="kraftstoff-auswertung-berechnen"`
- new : `disabled={!!busyW||!darfSchreiben("kraftstoff",drole||"",(sd&&sd.schreibrechte)||null)} title={!darfSchreiben("kraftstoff",drole||"",(sd&&sd.schreibrechte)||null)?tt("Nur mit Schreibrecht für Kraftstoff"):busyW?tt("Berechnung läuft …"):""} data-anker="kraftstoff-auswertung-berechnen"`

**`src/legacy/App.jsx:19303`**
- old : `disabled={!maDarf} data-anker="verwaltung-stamm-nouveau-mitarbeiter"`
- new : `disabled={!maDarf} title={!maDarf?tt("Nur mit Schreibrecht für die Stammdaten"):""} data-anker="verwaltung-stamm-nouveau-mitarbeiter"`

Pourquoi ces formes :
- `title` est entre `disabled` et `data-anker`, pour que les sous-chaînes lues par `lauf4/anc2-k16-identite` restent mot pour mot ;
- le titre n'utilise que ce que `p073` (tt, busyW, r, drole, sd, darfSchreiben, calc) et `p079` (tt, maDarf, add) mettent en portée ;
- la ligne 19303 ne gagne aucun appel de droit (S21 ⑨).

Vérifié sur une copie détachée de la prod, jamais commitée et remise en état :
- audit-knopf, anc2-k16, p073, p079 : 34/34 ;
- les 950 bancs qui lisent App.jsx : 949/950. Le seul rouge, `p067-gf-team-browser` ⑤, est rouge aussi sans le patch : préexistant.
- ATTENTION : ce balayage contenait des bancs navigateur passés par un aide, lancés sans le piège ; c'est l'infraction déclarée plus haut.

## Outil kdiff (écarts générateur ↔ drehbuch ; node seul, aucun navigateur)
```js
import { readFileSync } from "node:fs";
import { join } from "node:path";
const R = process.argv[2];
const { erzeugeKontrollen, tagesDatei, QUELLE } = await import(join(R, "scripts/v10/lauf4/kontrollen.mjs"));
const { DREHBUCH_DIR } = await import(join(R, "scripts/v10/lauf4/geste-schema.mjs"));
const E = erzeugeKontrollen(); const aus = new Map();
for (const [tag, g] of Object.entries(E.tage)) {
  const ist = readFileSync(join(DREHBUCH_DIR, `${tag}.${QUELLE}.json`), "utf8").split("\n"), soll = tagesDatei(tag, g).split("\n");
  for (let i = 0; i < Math.max(ist.length, soll.length); i++) if (ist[i] !== soll[i]) { const k = (ist[i] || "").trim() + "  =>  " + (soll[i] || "").trim(); aus.set(k, (aus.get(k) || 0) + 1); }
}
for (const [k, n] of aus) console.log(n, k.slice(0, 260));
console.log("total", aus.size);
```
Usage : `env -u VITE_SUPABASE_… node kdiff.mjs <racine-du-worktree>` → `total 0` attendu.
