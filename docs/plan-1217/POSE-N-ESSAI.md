# POSE N À BLANC — essai de fusion (fenêtre B, 18–19.12.2026)

Branche `reprise/pose-1218-n-essai`, depuis `reprise/pose-1218-m` @ 0c73d7f661 (puis les têtes 2a5c88e806 et d25b2dccd9). **Tête après la vague 6 : 9a34acaa0f.** **Rien n'est posé, aucune migration appliquée.**
Seuls les conflits ont été résolus, toujours par union (imports sur la même ligne dans les fichiers épinglés, aucune ligne ajoutée).
**Aucune correction de fond** : les rouges ci-dessous sont listés avec leur propriétaire.

## 1. Fusions (dans l'ordre) et conflits

| # | Branche | sha | Conflits → résolution |
|---|---|---|---|
| 1 | b-k1 (B) | dcd5d96544 | registre seul : ETAT-CIBLE +`v2audit:k1_zweiter_1218` (union), NACH +550000 (union triée), fichenIndex/schalterManifest régénérés |
| 2 | audit-17 (B) | 2731ac02db | aucun |
| 3 | b-pilot-coherence (B) | a67f20eaa8 | (amène tout c2-population 5dc7987ade, ≈115 fichiers) V2Krise.jsx, V2Vergleich.jsx, terrain/V2TerrainMa.jsx, etape7/ReglerSeite.jsx : imports des deux côtés sur la même ligne ; zeit.test.js : `ansicht/pilot/pilotHost.jsx` ajouté à la liste d'hôtes de ReglerSeite (HEAD gardé) |
| 4 | quellen-h | 1b718d10dc | registre seul |
| 5 | quellen-pf | 121b99f53c | registre seul |
| 6 | c2-besoins-c1 (DOSSIER) | 065e192383 | aucun |
| 7 | v2-raccord-audit16 | 55ccf7d5ff | aucun |
| 8 | v2 G5 | cdd5c01c9b | registre seul |
| 9 | c2-ressource-retour | cc7122dbab | docs/plan-1217/audit/AUDIT-16.md : deux sections ajoutées au même endroit, les deux gardées (G5 puis F30) |
| 10 | c2-liste-karte | c1932b05d8 | design.klassen-existieren.test.js : `lesen(tafel/stil.js) + lesen(karte/stil.js)` insérés après ergebnis/stil.js dans la chaîne HEAD (queue identique des deux côtés) ; lage/V2LageVoll.jsx : import `useListeKarte` ajouté à la ligne 1 HEAD ; en-tête : `quellenPruefenDazu` (HEAD) + `{lk.knopf}` (theirs) |
| 11 | c2-montages | 0b08af51ce | signalPlan-1216.test.js : les blocs ⑪ BESOINS (HEAD) et ⑩ C2-BESOINS (theirs) gardés, ⑨ exclut C2_SCHALTER ; V2Krise/V2Vergleich : import `ArbeitsstandMarke` sur la ligne HEAD ; V2LageVoll : `<KopieBand/><ArbeitsstandMarke/>` dans `umfangWahlDazu` HEAD, `dossierAn={v2SichtbarFuerIch(V2_ECRAN_DOSSIER)}` (theirs) + `profil` (HEAD) ; NACH +20261219503600 |
| 12 | dossier-g-n | b59a8b2ac3 | aucun (13c3becbed essayée d'abord, abandonnée sur ordre COORD 22:42) |
| 13 | P H6 p-liste | 9efa53a6ff | registre seul |
| 14 | V2 G3 parallel (contient G5) | 5b38f54e1f | registre seul |
| 15 | PLANSPIEL-3 e8b | 6ea37ce4a6 | perf-0511/diagnose-register-projektion-lecteurs.test.jsx : theirs retirait 2 épingles katalog1217 ; HEAD gardé (le texte épinglé est encore dans katalog1217.js ; banc 13 passed, 1 skipped voulu) |
| 16 | pose m tête | 2a5c88e806 | v2/anschluss/sicht.js LAUF_LESER : union zielEcht.js (QUELLEN P-F) + laufHintergrund.js (PERF-LAUF) |
| 17 | PLANSPIEL-2 D1+E3 | e454bb7716 | registre seul (après e8b, comme demandé) |
| 18 | V2-MZ lot C | 48b34b50f5 | sicht.js LAUF_LESER : + heuteDatiert.js (union) ; V2LageKopf.jsx : import `wiederDa` ajouté à la ligne 1 HEAD (ArbeitsstandMarke, tafelDazu gardés) |
| 19 | besoins-c2 (QUELLEN) | af7f886ac3 | signalPlan-1216.test.js : version de la branche besoins (c'est le dédoublonnage ; diff vs HEAD : ⑨ sans filtre BESOINS, B3 avec son pas d1_app_dossier#2, C2_SCHALTER sans pilot/vergleich, ⑩→⑫) ; 54/54. da6937693e essayée d'abord et annulée (pas la tête finale) |
| 20 | P H6 p-liste, nouvelle tête (liste suit la KW + mode couche) | 4c6e7dec13 | aucun (par-dessus 9efa53a6ff, ordre COORD 22:57) ; le correctif design.klassen de P suivra sur cette branche |

« registre seul » = fichenIndex.json / schalterManifest.json régénérés par leurs générateurs.

**Patchs besoins à rejouer** quand les branches c2 entrent (non forcés) : 02 → c2-signale, 11 → c2-pilot-profil, 12/13 → c2-maxalter, 14b → c2-integration/maquette, 15 → c2-signale-cycle, 16 → c2-stammqualitaet.

## 2. Migrations nouvelles (vs pose m)

| Migration | NACH vertretung-pglite | Inverse |
|---|---|---|
| 20261218550000_v2_dossier_zweiter.sql (K1, B) — à poser après 540100 | oui | oui |
| 20261219503600_v2_chat_ereignis.sql (V2 F16, compte 2) | oui | oui |

## 3. Vérifications (UTC et Europe/Berlin, un fichier à la fois, --maxWorkers=1)

Verts dans les deux zones : vertretung-pglite 24/24 · wache1 9/9 · t34-keine-lohndaten 3/3 · garde-paie 4/4 · paie-code-temoin 2/2 · hotfix-wochenplan 15/15 ·
stufe-v1 24/24 · stufe-v1-pglite 22/22 · entete-alle-1058-c 16/16 · signalPlan-1216 54/54 · k1-zweiter 5/5 · k1-zweiter-pglite 4/4 · pilot-1218 16/16 ·
population-1219 46/46 · diagnose-register 13 + 1 skipped (it.skip voulu).

Build factice : 160 assets (≤ 400), 0 occurrence des hôtes réels ; dist supprimé.

### 3a. Rouges DÉJÀ sur la pose m (2a5c88e806, rejoués dans un worktree propre) — bloquent la prod

| Banc | Cause | Propriétaire |
|---|---|---|
| hf-ma-sicht-1129/b6bis-wa-leser-garde ③ (UTC + Berlin) | `supabase/migrations/20261218520000_v2_erinnerung_sofort_l3.sql` lit `state:wa` (l. 44, 48) et n'est pas classé dans LESER | TERRAIN (L3 ad6d9f65f4) — classer |
| v2/recette/registre-recette-1218 (2 tests, UTC + Berlin) | `docs/schalter/concept-v2-audit-terrain-1218.md` sans ligne « **Profil** » (le 2e échec en découle : matchAll sur undefined) | TERRAIN (8439ff7f92) — ligne Profil en allemand |
| Générés : `docs/ablaeufe-1217/KATALOG.md` (+ KATALOG.json) NICHT AKTUELL | `planspiel1215/lesen/innen/zuordnung.gen.json` non compté | PLANSPIEL-3 — régénérer |
| `REGISTRE-LIVRAISON.md` pas à jour | — | COORD à la pose (cea0b203ea le fait pour m) |

### 3b. Rouges venus de la pose n (verts sur pose m)

| Banc | Cause | Propriétaire |
|---|---|---|
| chiffres-einsatz-1215 (2 tests) | `src/hooks/useC2Quellen.js` épinglé : 143 → 144 lignes et ligne AUS changée (`const c2W = useMemo…; useChatEreignisse(...)`) | compte 2 (V2 F16 cc0e8ad3db) — voie C22 |
| m2-t12/t12-etat-cible-pglite | ETAT-CIBLE.json sans l'entrée `read_from|zwilling:chat_ereignis_1219` lue par 20261219503600 | compte 2 (F16) |
| v2/__tests__/keine-paie | `kanal/chatEreignis.js` importe `zwillingZustand/assistenten.js`, qui atteint `src/lib/lohn*.js`, `src/modules/lohn/…` (72 entrées) — **paie atteinte depuis V2** | compte 2 (F16) |
| v2/zeit/zeit.test | `src/hooks/useC2Quellen.js → kanal/chatEreignis.js` : hôte non nommé qui importe v2 | compte 2 (F16) |
| design.klassen-existieren | 10 classes `ps-liste-*`/`pl-*` de planspiel1215/liste/PlanspielListe.jsx : la feuille `liste/stil.js` n'est pas lue par la garde | P (H6 9efa53a6ff) |
| v2/pilot/pilot-173-174 (fichier absent de pose m ; 2 tests) | ① la liste des fiches concept-v2-* ≠ SCHLUESSEL du plan ; ② « v2_pilot_anhalten pas encore dans le plan des signaux » est faux depuis besoins-c2 | compte 2 (c2-pilot) — mettre le banc à jour |

### 3c. Série élargie, vague 2 (tête de296ca9b4)

440 fichiers en UTC, puis une liste limitée en Berlin : les bancs sensibles à l'heure et les 23 gardes (`serie-rest.txt`, 173 fichiers, plus les gardes).
Chaque rouge a été rejoué dans un worktree propre de la pose m (d25b2dccd9) et classé : DÉJÀ-POSE-M (11), VENU-POSE-N (47), POSE-N-SEUL (35 ; fichier absent de la pose m).
La liste des verts pour RECETTE est dans `POSE-N-VERTS.md`.

## 4. Vagues 2 à 6 (fusions et conflits)

**Vague 2 (de296ca9b4)** : pose m tête d25b2dccd9, puis dossier-g7 35762a32ed (NACH +540200), dossier-540300 db527c919e, raccord-audit16 aba672498a,
e8b 67b698fb5f, ablauf-innen 3250f1c3e0, kw-leser ddaa7e6a87, planspiel3-f43 e862459bef, planspiel3-abdeckung 12f3fdad8d, p-liste 3637b76e14,
mz-audit104 6d32d6b8d7, terrain-ma-echt a131179421, quellen-null 1de5665410, quellen-null-fix 6a086229e8, wochenplan-gleichzeitig cb1335c8dc,
rouges-chunk 0746dbb384, c-couverture cf7c38990f, mz-e7 26ad4b7318, dossier-signale-sicht 92745bcddb, quellen-verboten 76659753e6,
dossier-signale-alle 22ea1e50d6, wochen-montag 3482bb771c. Conflits : K6-abdeckung et REGISTRE régénérés par leurs générateurs, Profil de la
pose m pour concept-v2-pilot ; imports réunis (innen/baustelle, mitarbeiter, wochenplan, V2MeinZwilling) ; V2LageVoll : garde NULL-STATT-0 dans
umfangQuelleDazu, en-tête « nicht gelesen » + lk.knopf ; quellenPruefenDazu + `{ gelesen }` ; unions zeit.test, etat/PLANSPIEL-2.md.

**Vague 3 (d740a110be)** : raccord-audit16 0e38f41661, planspiel3-abdeckung 385b40850d (imports baustelle/mitarbeiter pris côté branche), vitesse3 967427600f,
dossier-k1-zweiter-fix 212ce1471f (g6 +570000, NACH +570000), lage-umfang-fix c2ef09a5d2, g5-number 74f573379e, quellen-compat-ios 8c114b5dda,
planspiel2-nurselbst 9f6a7ec25c, p-f37 1a2fe5e05a (etat/P.md union).

**Vague 4 (2e526b7e7b, ordre POSE-N-ORDRE.md de DOSSIER)** :

| n° | Branche @ sha | Conflits → résolution |
|---|---|---|
| 25 | wochenplan-gleichzeitig @ b688ca6796 | aucun |
| 51 | start-rpc @ b70495d079 | aucun |
| 50 | planspiel2-signale-szene @ 32efa4d44d | aucun |
| 61 | raccord-c2-patchs-js-03b @ e3cd0ff9a9 | aucun |
| 14 | planspiel2-ablauf-innen @ 69fbf7081e | InnenAnsicht.jsx : props `standZusatz` + `ablaufZiel` (union, même ligne) |
| 52 | planspiel3-sicht-ma @ 65dd1c8023 | baustelle/berichte/kern : imports et paramètres réunis (`quellenStand`, `kw` + `standKw`, `nurSelbst`/`bueroSicht`/`selbst`) ; liste.js : garde MA `bueroSicht` + `q.ablaufInnenAn` ; REGISTRE régénéré. **Relu par PLANSPIEL-3 : OK** |
| 27 | rouges-403 @ 17df74ae46 | registres : NACH et SANS_AUCH +560000 |
| 54 | raccord-zwei-tabs-c1 @ 3f245fef9b | registres : NACH +580000/581000, SANS_AUCH +580000 ; etat/V2-RACCORD.md union |
| 49 | dossier-r6-zwei-tabs @ 50213c418f | registres : NACH et SANS_AUCH +590000 (ETAT-CIBLE fix:403_rest_1218 + fix:v2_dossier_zwei_tabs_1218 présents) |
| 56 | dossier-c2-patchs @ da0351a8bd | reinheit.test.js : un seul commentaire ; NACH +595000–595400, SANS_AUCH +595000–595300 |
| 57 | dossier-c2-patchs-n @ 00702d4079 | speicher.js `entscheiden` : signature `{ handeln, rpc, ctx, karte, relesen, nein, akteur }` ; le corps garde l'ordre F50 → G7 → 590000 → ordre → nein ; +595600 |
| 59 | dossier-rouges-n @ c4631e4c39 | 7-ereignis-start : `NACH_661000` = [730000, 730700, 200000, 595600], longueur 4 |
| 30 | b-projekte-deckel @ 48e8da908d | registre : NACH +600000 |
| 60 | raccord-c2-patchs-js @ 8c66c4ccd0 | relecture-pose-m : B1–B4 et B6 « attendu » en `it` (B3 corrigé par f43 + 03b), B5 reste `it.fails` (6 passed + 6 expected fail) ; `_c2-maquette-gemeinsam.js` = version de l'essai, qui contient tout celui de la branche + date ISO et `key:` (à relire RACCORD) |
| 53 | c-probe-fix @ 4aa7b552bd | registre : etat/P.md union |
| 55 | dossier-migrations-pose-n @ 26de9dcd10 | aucun ; audit rejoué → `audit/MIGRATIONS-POSE-N.md` |

**Vague 5 (e1a1bffb40)** : 29 fuhrpark-gleichzeitig @ 341f6ff2d8 (déjà fusionnée avec 403 17df74ae46 ; zwei-tabs-schirme*.mjs : version de l'essai,
sur-ensemble strict avec +4 cas et +5 Meldungen, à relire TERRAIN), 68 c2-einstellen-a @ ca8427420b, 69 c2-einstellen-b @ 1fe7773c69,
70 c2-profil-double @ 54f7db240a (une seule ligne Profil dans concept-v2-modell-1218.md ; e6cbdb62ce écartée : 329 commits, 19 conflits).

**Vague 6 (9a34acaa0f)** : 52 (déjà présente), 71 c2-audit-12 @ 2dec4196a6, 73 dossier-rueckweg @ 81487c2748, 74 c-sprache-n @ aedd9d4430,
76 planspiel3-a26 @ 1fcba352ae, 47 p-signal-innen @ ae2f463136 (planspiel.gen.js RÉGÉNÉRÉ par scripts/planspiel-1215/app-bauen.mjs ; P.md union),
75 rollen-a35 @ bd80407ab4 en dernier (rollen-inventar-bestand.json : union des stellen par sig, 488 ; zaehler recomptés ; 3 entrées ablauf.js
prises côté A35, lignes 70/116 justes). Têtes plus récentes non prises : c-sprache-n 0a0caa03ae, planspiel3-a26 84f6d80e52.

## 5. Migrations nouvelles depuis la pose m (toutes dans NACH, toutes avec inverse)

540200, 540300, 550000, 560000, 570000, 580000, 581000, 590000, 595000–595400, 595600, 600000, 20261219503600.
Audit DOSSIER `--rejouer` (vague 4) : 1 défaut, ETAT-CIBLE `zwilling:chat_ereignis_1219` absente (compte 2, F16). Vagues 5 et 6 : aucune migration.

## 6. Bancs après les vagues (UTC + Berlin, un fichier à la fois)

**Liste Berlin** (limitée sur ordre COORD) : les 23 gardes (`serie-core.txt`), les bancs sensibles à l'heure (`serie-rest.txt`, 173 fichiers) et,
à chaque vague, les tests touchés par ses fusions (vague 3 : 16 ; vague 4 : 98 avec la liste de POSE-N-ORDRE ; vague 5 : 33 ; vague 6 : 39).

**Build factice sur 9a34acaa0f** : rc 0, 161 assets (≤ 400), 0 occurrence des hôtes réels ; dist supprimé.
**hf-ios** : garde-statique 3/3 et compat-ios-build 5/5 sur 2dabda9b7e, 2e526b7e7b et e1a1bffb40. Aucun lookbehind dans src ; les 4 lookbehinds relevés ailleurs ont été réécrits par 1118ecc255 (pose m).

## 7. Rouges à la tête de l'essai, avec leur propriétaire (diagnostic seulement, AUCUNE correction)

| Banc | Depuis | Cause | Propriétaire |
|---|---|---|---|
| chiffres-einsatz-1215, t12, zeit, keine-paie (réparé par c2-relecture), ereignisse-r10-pglite | vague 1 | F16 : useC2Quellen.js épinglé, ETAT chat_ereignis_1219, hôte non nommé, 503600 redéfinit profile/titel | compte 2 |
| registre-recette-1218 | vague 1 | concept-v2-modell : 2 lignes Profil → **réparé par 70** ; reste à vérifier sur 9a34acaa0f | compte 2 |
| pilot-173-174 (15/17) | tête de b-pilot-coherence a67f20eaa8 | (a) les fiches concept-v2-* ne sont pas toutes dans plan.js ; (b) « v2_pilot_anhalten pas encore dans le plan », or il y est depuis a9f1dcb00c (BESOIN C2 B2) | compte 2 (C2-PILOT) |
| lage-null-1218 | fusion e9302cc08f (TERRAIN) | conflit de sens : V2LageVoll.jsx:30 (QUELLEN H) `perimeterListe(quelle.verdikte)` sans garde ; verdikte null → null.map | QUELLEN (ou TERRAIN) : `(quelle && quelle.verdikte) \|\| []` |
| liste-karte-1219 ② | e9302cc08f | le banc compare au V2LageVoll figé à BASIS d5ad28b54b : un changement légitime d'un autre lot le casse | compte 2 (C2-LISTE-KARTE) |
| montages-c2-1219 ④ | sa fusion 51c5c4ff48 | même cause (BASIS figée 9f927aafe1) : lignes de QUELLEN K4, puis V2-MZ `wiederDa` (V2LageKopf 6 > 4) | compte 2 (C2-MONTAGES) |
| stufe-v1 (liste fermée) | vague 4 (53) | pupitre/probe.js importe lib/vernetzung/ketten.gen.js, absent de V2_LESER | P |
| audit-schirm-rendu ⑨ | vague 2 (mz-e7) | material/FallEinheiten, unterkunft/FallNacht ne peignent rien et ne sont pas déclarés | V2-MZ |
| ausfuehrung-zwei-tabs (5/5) | vague 4 (54) | assemblage chromium : « init_pontHoerer is not a function » (cycle du pont) | RACCORD (avec le correctif einSkript de ROUGES c49d7898c5) |
| quellen-montage-1218-chromium, zugang-c1-1219-chromium, pupitre-probe-1218-chromium | fusion 27 (8d6415a2ad) | « window.__zeigen is not a function » : le paquet ne démarre pas ; hypothèse : cycle d'import via fix403.js | ROUGES |
| rollen-inventar-wache (12/13) | vague 6 | 5 Stellen de 71 (v2/propagation/audit12.js:37/54/58/62/69) non classées ; 75 a été fait sans 71 | QUELLEN A35 / compte 2 |
| b6bis-wa-leser-garde | pose m | L3 520000 lit state:wa | TERRAIN (corrigé dans la pose m d25b2dccd9 ; à revérifier) |

Les autres rouges classés VENU-POSE-N / POSE-N-SEUL à la vague 2 (signale-alle, heute-woche, maxalter-band, ma-optionen, tafel, architektur-16-1-2,
signal-eintraege, faisable, vergleich-r11, warum-*, ecrans-echt, sicht-1218, ergebnis, mz-1218, terrain-1218…) sont listés dans `classer.out` de la
fenêtre B. La plupart appartiennent au compte 2 (bancs C2 sur des bases figées). Ils sont à rejouer sur 9a34acaa0f avant la pose.

## 8. Vagues 7 à 13 (fusions et conflits)

**Vague 7 (c66236039a → fde04af478)** : 74 c-sprache-n 0a0caa03ae, 76 planspiel3-a26 84f6d80e52, 77, 79, 80 (b-audit-a14-a21 fde04af478), 81 (b-a36-rueckgaengig a7f4755872),
82 (innen.js : imports réunis), 83, 84, 85, 86 ; patch f55/01 appliqué par `git apply` ; 78 : patchs 02–04 de d1805cee7b par `git am --3way`.
**Vague 7b (7a984655ad)** : 87 MZ a011ba5ea6 (audit-schirm-rendu vert), 83 40ade67b36, 27b b19a244ce1, 60 eb79ee2b76 (`_c2-maquette-gemeinsam.js` pris côté branche, sans lookbehind).
**Vague 8 (712e099b4b)** : pose m prod cff1236f3d, 67, 88 be1e8b1155, 89, 90 (V2Ausfuehrung : imports réunis), 91 (fiche audit16 côté branche), 92, 94 (lage-null vert), 96 (sicht-1218 vert), 97, 98.
Build factice : 161 assets, 0 hôte réel.
**Vague 9 (e19e77461b)** : 100 P 82b9389adb.
**Vague 10 (0de54e91bb → 5667ff4185)** : 101 DOSSIER A44 31f5500351 (speicher.js garde les deux gardes : F50 `nichtBuero(akteur)` puis A44 `ohneRecht(buero)`, signature `{…, akteur, buero}` ; 22 bancs dossier verts),
102 QUELLEN C22 (heute-woche vert), 103 ROUGES d3cc25dafe (zugang-c1 : plugin `leer` de RACCORD gardé, regex `(&|$)`), 104 RACCORD f172f69a52, 105, 106 glossar, 107 QUELLEN A15 87096688a2, 108 c20cacb520.
**Vague 11 (cd66fb4b7e → 71668f4d3c)** : 110 P cdf3928281 (stufe-v1 24/24), 111 QUELLEN A61 8992caa14f (keine-paie étendue au .jsx).
**Vague 12 (453bb89053)** : 112 DOSSIER 61dce844ca.
**Vague 13 (f07082ce10 → e1abf12ccf)** : 113 RACCORD b8cee05d40 (greffe JSON commune : pupitre-probe 4/4, entscheidung-anlegen-a2 2/2), 114 compte 2 audit12-gf 9430a45e28
(audit12 16/16, audit12-gf 7/7), 115 QUELLEN rollen-a35ter 4eba6d959b (rollen-inventar-wache 13/13 UTC et Berlin ; a35bis d83bebe6a0 NON posé),
116 DOSSIER lot6 663f9fb9b4 (lot6-konvergenz 10/10 UTC et Berlin), REGISTRE-LIVRAISON régénéré. Aucun conflit en vague 13.

Écartées (historique sans rapport) : e6cbdb62ce, e13d190143 (210 commits), dbfd936e02 (149 commits) ; alarm_vorrang a463b2d3c3 (doublon).
einmal-1219 exclu de toutes les séries : il ne se lance qu'avec e13d190143.

### 8a. Bloquants prod connus à e1abf12ccf (diagnostic seulement)

| Banc | Cause | Propriétaire |
|---|---|---|
| keine-paie (417/419) | 88 : zweiterStand.js atteint la paie ; 104 : HeuteZuerst.jsx → fixProfileSicht1216 → roles → lohnKontoProfile | PLANSPIEL-3 (88), RACCORD (104) |
| architektur-16-1-2 (95/97) | zyklus.js → ausfuehrung/wirkung.js | compte 2 (63d843c1ca) |
| montagen-1218, signal-ohne-ablauf | lot 47 : clés QUELLEN sans mots ; 6 signaux C2 ohneAblauf | P |
| lookbehind-ersatz-1218 (5/7) | banc périmé : le patch 03 a ôté les lookbehinds de fiche.gen.json (garde-statique et compat-ios-build verts) | compte 2 |
| c2-fichen/pruefen --check | fiches incomplètes (fix-v2-signal-domaenen-1219, fix-v2-signal-was-text-1219, …) | compte 2 |
| ETAT-CIBLE chat_ereignis_1219 | absente (audit migrations) | compte 2 (F16) |

La série complète (UTC + Berlin, sans einmal-1219) tourne sur 712e099b4b et sera rejouée sur la tête finale.
