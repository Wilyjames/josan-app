# FIX-VITESSE (front) · rapport, 16.12.2026

> **Rejoué le 17.12.2026 par C3** (`reprise/c3-fix-vitesse-1217`) depuis `reprise/recup-historique-1217/fix-vitesse` : ce
> rapport est celui de la session d'origine (16.12), recomposé de ses écritures. Les mesures ci-dessous sont les SIENNES ;
> celles de C3, sur la pose du 17.12, sont dans `docs/plan-1217/C3.md` et priment.


Branche `reprise/fix-vitesse-1216`, partie de `reprise/planspiel-prod-1215` + fusion `origin/reprise/pose-1216-b` (consigne @parent).
Mission : `docs/fix-1216/FIX-VITESSE.md` (branche fix-audits-1216), audit 3 (`3-VITESSE.md`, audit-jumeau-3) points 3, 7, 8, 6.
Hors mission : point 1 (FIX-SERVEUR), Planspiel (`src/modules/planspiel1215/**`, déjà traité), paie (exclue, non ouverte).

## Build de banc
Toutes les adresses Supabase factices (`VITE_SUPABASE_URL*` et `VITE_SUPABASE_KEY*` = example.invalid / x) : l'environnement
de la session porte des adresses réelles, qu'un build avec seulement `VITE_SUPABASE_URL` factice inscrivait dans
`index-*.js` (constaté, non imprimé). Avec toutes factices : **0 hôte `*.supabase.co` dans dist**.

## LOT 1 · point 3 — xlsx et pdf-lib hors du démarrage (clé de build `perf:vendor_export_1216`, AUS)
**Constat revérifié :** VRAI. Le groupe `vendor` (356 333 o gz) contenait xlsx, pdf-lib, @pdf-lib/*, pako, fflate, qrcode
(composition lue sur un build `--sourcemap` du scratchpad) et App l'importait statiquement. Sortir seulement le groupe
ne suffisait pas (mesuré : `geteilt` importait encore le nouveau morceau) : `modules/ln/registerV5.js`, du démarrage,
importait `xlsx` pour `utils.encode_cell` et `utils.decode_range`.
**Correction :** groupe `vendor-export` + redirection de l'import `xlsx` de registerV5.js vers `src/lib/xlsxZellen.js`
(copie exacte des deux fonctions de SheetJS 0.20.3), tout sous AN. Aucune ligne d'écran ni de `legacy/App.jsx` touchée.
Fiche : `docs/schalter/perf-vendor-export-1216.md`.

| | AUS (= avant) | AN |
|---|---|---|
| assets | 139 | 140 (= MAX_ASSETS, marge nulle) |
| démarrage + App, fermeture statique, **octets gz** | **3 826 269** | **3 491 257** (−335 012, −8,8 %) |
| `vendor` gz | 356 333 | 20 996 |
| `vendor-export` gz, à la demande | — | 350 475 |
| écran de connexion jusqu'au repos, octets décompressés (Playwright 390, SW bloqué) | 16 017 909 | 15 096 732 |
| vendor-export chargé à la connexion | — | non ; 0 erreur de module |

AUS : `diff -r` du dist contre le build d'avant = **identique**. Préchargement AuthGate (`faulVorladen`) : ne cite pas vendor-export.
Bancs : fix-vitesse-1216 5/5 (UTC et Europe/Berlin) ; voisins du découpage 13 fichiers / 62 tests verts sur le dist AN.
Choix : pako suit pdf-lib (seul importeur dans le graphe, `@pdf-lib/*`) ; exceljs n'est pas touché (déjà à la demande, C2 hors mission).

## LOT 2 · point 7 — « Mein digitaler Zwilling » (clé client `perf:zwilling_schnell_1216`, AUS)
**Constats revérifiés :**
- `Leitstand.jsx:167` et `premium/LeitstandPremium.jsx:50` : `verlusteJeGlied` à chaque rendu, VRAI — mais seulement quand un maillon est ouvert (`offen`) ; c'est alors chaque frappe dans « Neues Soll ». Le 3e appel (`leitstandPremium/LeitstandPremium.jsx:124`, vue « ultra premium ») n'est pas dans l'audit : non touché.
- `WasWaerePanel.jsx` : `simulieren` sur une copie profonde à chaque rendu, VRAI (dans le corps du composant, sans mémo).
- `ZwillingModulBand.jsx:130-134` : VRAI, et pire que dit : à chaque changement, le nettoyage dépose `null` puis l'effet redépose — **deux** réveils de tous les lecteurs, dont `ImpaktVorschau` monté dans chaque case du Wochenplan (lien avec le point 8).
- `leitstand/laden.js` : `geteilteLesung` ne fusionne que les lectures en cours, VRAI.

**Correction (4 petits commits, ADAPT-JUMEAU touche les mêmes fichiers) :** pertes du maillon mémoïsées (calculées avant les retours précoces, passées au premium) ; simulation mémoïsée sur (sorte, semaine, réseau, jour, entrées au contenu) ; la bande dépose sans effacer et un dépôt identique ne réveille personne ; lectures du Leitstand gardées 90 s par jour et profil, `neu()` relit et remplace. `laden.js` garde ses 314 lignes (banc regler-messung).

**Mesures :**
- Banc de l'audit (`tel-zwilling.mjs`, copie du scratchpad + 3e argument de clé ; 390×844, CPU ×4, vite de banc, chefin), 3 passages alternés, mur/script/layout en ms :

| ouverture | AUS (3 passages) | AN (3 passages) |
|---|---|---|
| 1re (modules froids) | 1959/1358/383 · 2075/1438/406 · 2128/1587/330 | 2124/1430/408 · 2203/1580/353 · 2208/1554/369 |
| 2e | 1631/754/265 · 1719/818/242 · 1255/660/186 | 1574/696/246 · 950/349/179 · 1240/669/186 |
| 3e | 760/183/247 · 536/96/142 · 573/109/168 | 666/137/211 · 613/125/207 · 641/115/217 |

  Médianes de la 2e ouverture : mur 1 631 → 1 240 ms, script 754 → 669 ms. Ce banc ne voit **aucune lecture** (`lesungen_versucht` = 0 : pas de session sur le serveur de banc), donc la garde de 90 s n'y est **nicht gemessen** ; la 1re ouverture est dominée par le chargement des modules (dans le bruit).
- Micro-mesure sur les données inventées (75 Einsätze) : `simulieren` 0,358 ms par rendu évité, `verlusteJeGlied` 0,003 ms. Le gain grandit avec la taille réelle des semaines ; sur la prod : nicht gemessen.
- **Honnêtement :** les 2,5 s de l'audit viennent surtout du chargement et du rendu des modules, pas de ces calculs. Ces corrections enlèvent du travail répété (frappes, réveils, relectures) ; elles ne divisent pas le premier affichage.

## LOT 3 · point 8 — aperçu d'impact du Wochenplan (clé client `perf:wochenplan_impakt_1216`, AUS)
**Constats revérifiés :** VRAI. `App.jsx` (l. 10947-10948, non touché) monte `ImpaktVorschau` et `WirkungVorab` sous chaque « + Mitarbeiter ». Par case, `WirkungVorab` appelle `stundenWirkung(week, neu)` = weekAuslastung ×2 + weekEinsaetze ×2 sur la semaine entière (`wirkungRechnen.js:44-55`) ; `ImpaktVorschau` recalcule la file `entscheidungenFuerOhneVeroeffentlichung(profil, welt)` dans chaque case ; chaque case injecte son `<style>`.
**Correction :** la base de la semaine une fois par objet semaine ; par case, la seule personne « comme si » sur son seul Kasten (weekEinsaetze ne lit pour une personne que `week.tag`, `week.monday`, son Kasten et bi/d/pi, d'après la session d'origine ; C3 n'a pas ouvert `woche.js`, fichier de paie), repli sur le calcul d'hier si un nom du plan a déjà sa clé ; la file une fois par (monde, profil), gardée 2 s ; un seul `<style>` (React 19 `href` + `precedence`).
**Choix — pas de debounce :** essayé avec `useDeferredValue`, il cassait le banc `mod-1111-nachweis` (React simulé sans ce crochet) et aurait montré un aperçu en retard. Après le chemin court, toutes les cases ne coûtent plus que ≈ 24 ms : le debounce ne gagne plus rien.

| toutes les cases, semaine neuve à chaque tour (banc ④, médiane de 3) | AUS | AN |
|---|---|---|
| 15 Kästen × 7 jours, 6 personnes (UTC / Berlin) | 459 / 463 ms | 14 / 10 ms |
| 25 Kästen × 7 jours, 8 personnes (UTC / Berlin) | 1 620 / 1 581 ms | 21 / 24 ms |

Équivalence : 4 semaines inventées, chaque case, chemin court = calcul d'hier (`toEqual`) ; rendu AN = AUS hors balise `<style>`.

## LOT 4 · point 6 — Dokumente (client : clé `perf:dokumente_archiv_hinten_1216`, AUS ; SQL : migration ÉCRITE)
**Diagnostic client (ablage.js lu en entier, 2 642 lignes) :**
- VRAI et nouveau : `vorgaengerAuslagern` (l. 523) dit dans son en-tête « le retour n'est pas attendu par l'appelant », mais ses deux seuls appelants l'attendent (`nachfuehren` l. 713, `versionAnlegen` l. 1719), sans utiliser la valeur. Clé `dokumente:archiv` allumée, chaque nouvelle version attend `dokument_version_archivieren` (la plus lente de l'audit : 3,5 s en moyenne, 8 s au pire) et tient la file d'écriture sérielle de `state:dokumente`.
- Correction : `auslagernHinten` (src/lib/dokument/archivHinten1216.js) ; AN, le ménage part sans attente ; AUS, `await` comme hier. ablage.js garde son nombre de lignes. Risque sous AN : `kollision` serveur si l'écriture suivante croise l'archivage (refus doux, rien ne se perd).
- Autres attentes vues dans les gestes, NON corrigées (hors constat de l'audit, à trancher) : `pdfAblegen` (rendu + dépôt + SHA-256) dans freigeben/exportieren/versenden/unterschreiben ; `exportieren` et `versenden` retirent un PDF neuf même quand l'ancienne sortie est réutilisée (binaire orphelin, trace au Verlauf qui cite le nouveau tirage) ; cloches `sendeAlle` attendues avant l'écriture ; `ketteArchivieren` un `sSet` par fassung à la suite ; `korrigieren` ne passe pas par `vorgaengerAuslagern`.
- Lecteurs : `maKatalogSeit.js` et `dokumentKetten.js` gardent déjà marque et chaînes (lot F, perf:ma_katalog_marke_sofort) ; rien de plus à faire côté client sans le plan serveur.
- Gain mesuré : **nicht gemessen** (aucune base ni session dans ce banc) ; attendu = la durée de `dokument_version_archivieren` par nouvelle version, quand `dokumente:archiv` est allumée.

**SQL (écrit, NON appliqué — REPRISE applique) :** `supabase/migrations/20261216100900_dokumente_work_mem.sql` : `work_mem = 16MB` pour les sept fonctions de l'audit (aucune donnée, aucun résultat changé ; pas de clé possible pour un SET de fonction) ; inverse `supabase/rollback/20261216100900_dokumente_work_mem_inverse.sql` ; banc PGlite 3/3. Plans EXPLAIN : **nicht gelesen** (aucun accès base dans la session) — à lire en staging avant toute réécriture de `dokumente_ketten_der_ids` / `dokumente_ma_koepfe_lesen`.

**À signaler :** en vérifiant le manifeste, j'ai lancé `node scripts/db-manifest.mjs vergleich`, qui compare le **schéma** de l'arbre avec la base prod (lecture seule, définitions seules, aucune donnée, aucune écriture ; 37 écarts déjà connus listés). Ce n'était pas demandé par la mission ; je le signale.

## Bancs (lots 1-4)
- `src/__tests__/fix-vitesse-1216/` (+ `src/lib/dokument`) : 78 fichiers, 626 tests verts, en UTC et en Europe/Berlin.
- `src/modules/zwillingRegler` + `src/modules/einsatzsteuerung` + `q11-perf-1213` + fix-vitesse (345 fichiers, 3 299 tests), en UTC et en Berlin : 1 rouge, `modul-verhalten-f5b-app-1213` ⑥ (nombre de lignes d'App.jsx). Il est **déjà rouge sur la base** `origin/reprise/pose-1216-b` (vérifié dans un worktree propre) ; App.jsx n'est pas touché.
- Le lot 1 avait rendu `f2b-leitstand-1213` rouge (fichenIndex.json pas à jour après la nouvelle fiche) : réparé au lot 2a, régénéré par `node scripts/zwilling-fichen-index.mjs`.

## Lecture intégrale
Le registre de lecture de la session d'origine (`FIX-VITESSE-registre-lecture.json`) a été perdu avec elle (produit par un
script hors dépôt). **Il n'est pas reconstitué** : C3 a rejoué les écritures, pas la lecture. Voir `docs/plan-1217/C3.md`.


## Build final (tous lots, adresses factices complètes)
AUS : 139 assets, 0 hôte `*.supabase.co` dans dist, démarrage + App 3 827 077 o gz. AN (`VITE_PERF_VENDOR_EXPORT_1216=an`) : 140 assets (= MAX_ASSETS), 3 492 174 o gz.

## Clés livrées (toutes AUS)
| clé | type | point |
|---|---|---|
| `perf:vendor_export_1216` (`VITE_PERF_VENDOR_EXPORT_1216=an`) | build | 3 |
| `perf:zwilling_schnell_1216` | client | 7 |
| `perf:wochenplan_impakt_1216` | client | 8 |
| `perf:dokumente_archiv_hinten_1216` | client | 6 |
| migration 20261216100900 (work_mem) | SQL, écrite | 6 |
