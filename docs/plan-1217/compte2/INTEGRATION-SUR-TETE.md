# Intégration des lots c2 manquants sur la tête de la pose n (reprise/pose-1218-n-essai @940486de62)

Source : `C2-B-CONTRE-VERIF.md` §0. Une branche `reprise/c2-int-<lot>-1219` par lot, `cherry-pick -x` sur la tête.
Bancs de chaque lot joués **seuls**, `--maxWorkers=1`, UTC puis Europe/Berlin.

## I136 (lots de code d'app)

Tête : `reprise/pose-1218-n-essai` @940486de62. Chaque branche part de la tête (ou de la branche nommée dans « dépend de »).
Contrôles joués sur CHAQUE branche : bancs du lot seuls, `--maxWorkers=1`, TZ=UTC puis Europe/Berlin (résultats identiques) ;
`keine-paie` (seul rouge : `zweiterStand.js`, préexistant C1) ; `c2-fichen/pruefen --check` (n a déjà 12 fiches en défaut : **aucune nouvelle**) ;
`zwilling-fichen-index --pruefen` = 0 ; `messung-schalter-manifest --pruefen` = 0 ; build factice (toutes VITE_SUPABASE_* = faux) rc 0, 167 assets, 0 hôte réel
(`bank.supabase.co` = littéral d'une liste de garde, déjà dans n) ; paie : aucun chemin touché ; épinglés : 0 ; lookbehind : 0 ; `<select>` : 0.
Clé AUS : prouvée par le banc AUS du lot (rendu/sortie à l'octet), cité par lot.

### Paquet 1

| lot | branche @ sha | commits (cherry-pick -x) | dépend de | bancs (UTC = Berlin) | conflits / notes | ordre de pose |
|---|---|---|---|---|---|---|
| audit-reste (#1) | c2-int-audit-reste-1219 @bbb7ff732e | 6fc8265c8a | — | audit-reste-1219 21/21 (dont « clé AUS : mêmes lignes », « clé AUS : aucune marque »), terrain-1218 25/25 | union : V2Vergleich garde `trancheVergleichDazu` (n) + `mitBerichtZeile` ; V2TerrainMa garde le retrait A59 de `bestaetigung/logic.js` (chaîne vers la paie) + `ArbeitsstandMarke` ; fichenIndex régénéré ; `ressourcen/kalender.js` déjà dans n | 1 |
| langue (#2) | c2-int-langue-1219 @9b2f94d255 | 6697356a37 | — | c2-langue/pruefen.test 12/12, `pruefen.mjs` 108 fichiers 0 faute, pilot-profil-1219 27/27, a31-pilot-daten 20/20 | propre ; V2LageVoll déjà dans n ; seul changement d'app : guillemets „…“ d'un texte Rückweg (profilSchalter) | 2 |
| montages (#4) | c2-int-montages-1219 @7cd71a8bd9 | b64f7bc5ef | — | maxalter-heiss-browser 1/1 ; maxalter-band 3/4 : **rouge préexistant de n** (même assertion « 84 lignes », QuellenBand = 100 lignes non vides dans n après A61) | zone v2/anschluss : cherry-pick NET (aucun conflit) ; le rouge n'est pas corrigé (zone interdite) → BESOIN C1/propriétaire A61 | 3 |
| solveur-schnell (#11) + perf (#6) | c2-int-solveur-schnell-1219 @77b7c5352a | b233e7a9f3, 059a6eb9b8, + partie de 5a385863f5 | — | suchen-schnell-1219 6/6 (égalité AN/AUS à l'octet, 200 mondes), loeser-1218, gesamt-modell-1218, vertraege-16-3, ziel/reinheit 22/22, szenario | perf (WIP sans fiche ni banc) est la base de solveur-schnell : un seul lot. Sans 5a385863f5, ziel/reinheit rouge (suchenSchnell.js) et fiche perf sans **Rückweg** : leurs 2 hunks pris (le reste de 5a385863f5 = I138) ; registres régénérés | 4 |
| solveur (#18) | c2-int-solveur-1219 @b6513e478f | 3e1f7fa80c, f305dd718c, + partie de 5a385863f5 | solveur-schnell (gesamt.js) | praeferenz-rang-1219 406/406, modell-ressourcen-1219 9/9, loeser, gesamt-modell, ziel/reinheit 23/23, vertraege-16-3, architektur-16-1-2 97/97 | arête §1b ziel → modell (hunk de 5a385863f5, posé à la main : contexte de n différent) | 5 |

### Paquet 2

| lot | branche @ sha | commits (cherry-pick -x) | dépend de | bancs (UTC = Berlin) | conflits / notes | ordre de pose |
|---|---|---|---|---|---|---|
| ecran-choix (#7) | c2-int-ecran-choix-1219 @c9a22d4af1 | 7121bcc1ab, a12d5ca8f6 | **c2-int-maquette-1219 @aba8f1ac7f (I138)**, empilée dessus | ecran-choix-1219 15/15, faisable-1219 20/20, c2-maquette-choix 5/5, rang-schalter, abwaegung-rang, rechte-c2-ecrans, audit54(+appelants) verts ; fermeture-1219 : **rouge préexistant de n** (choixWelt.js 87 lignes sur n, attendu 85 ; 89 avec le lot) | union Choix.jsx : garde `v2AbwaegungRangAn` + `anzeige` (n), `STUFE_TEXT` lu par choixWelt (porte anfrageTor), import direct de szenario/anfrage.js retiré (but du commit). Sans maquette : c2-maquette-choix 4/5 rouge | 6 (après maquette) |
| zwilling-reel (#8) | c2-int-zwilling-reel-1219 @75402d63c0 | ba42524cac + ajustement C2-INT | — | zwilling-reel-1219 24/24 (dont AUS = exercice fictif à l'octet), zwilling-d2-1218 21/21, zwilling-echt-1218-chromium 4/4, app-tor-a61 4/4 ; zeit.test et ergebnis-1218 : rouges **préexistants de n** (mêmes comptes sur n) | **keine-paie** : ReelModi.jsx atteignait la paie (import() de supabase.js → backendFlag → lib/lohn…, cliquet .jsx A61) → client par kern/appTor.js (`appSupabase`, comme SignalMarken dans n) ; fiche : hunk Rückweg de 6f5dac7f27 ; registres régénérés | 7 |
| zwilling-graphe (#12) | c2-int-zwilling-graphe-1219 @bfc356b510 | 982d547d1b + hunk fiche de 6f5dac7f27 | zwilling-reel (ReelModi, schalter) | zwilling-graphe-1219 17/17, zwilling-graphe-chromium 4/4, zwilling-reel 24/24, zwilling-d2 21/21 | registres régénérés | 8 |
| 403-c2 (#22) | c2-int-403-c2-1219 @f6f2f9ee3b | 2b5c9fdf2c, 724161ea8f+7d1e2cfca2 (regroupés : 2 commits de docs sur le même fichier), ajustement C2-INT | zwilling-graphe | zwilling-403-c2-1219 8/8, c2-403-c2 7/7, c2-403-scan (PGlite) 11/11, zwilling-reel, zwilling-graphe | `scripts/c2-403/scan.mjs` existait dans n (compte 1, ROUGES 403) : fusion à 3 voies, base F46 62c3588f92 (gardes client du compte 1 + `--branche/--gegen` du compte 2) ; ReelModi : union garde `bueroKonto()` + `appSupabase()` ; banc 403 accepte la porte appTor (garde toujours AVANT le client, rien relâché) | 9 |

Lots rendus à d'autres fenêtres (décision COORDINATION 2) : pilot-branche → I142 ; fristen-fragil, bestaetigung-verantwortlich, zwei-tabs-c2 → I143.
Rappel : maxalter-band l.40 déjà couvert par besoins/rouges-pose-n/01 (I134).

## I138 (fenêtre C2-LANGSAM-GETEILT 2 : bancs, gardes, relectures)

### Paquet 1 (19.12)
keine-paie et le build factice sont joués sur l'union locale des 7 branches (non poussée) :
- keine-paie : 436/437 ; seul rouge, le préexistant `zweiterStand.js` (C1) ;
- build : rc=0, 198 fichiers, 0 hôte réel.

| lot | branche @tête | commits pris | patch-id avant | conflits / ajustements | bancs (UTC = Berlin) |
|---|---|---|---|---|---|
| maquette (#3) | c2-int-maquette-1219 @aba8f1ac7f | e0241b4161 | absent | — | c2-maquette-choix 5/5 |
| paie-garde (#5) | c2-int-paie-garde-1219 @8933ca7705 | 855d623a5d | absent | — | paie-garde-graphe **4/5, ROUGE RÉEL DE n**, voir la note ① |
| audit-revue (#29) | c2-int-audit-revue-1219 @bc1a56ab21 | 3d5b0e770f | absent | — | audit-revue 5 verts + 6 « expected fail » (it.fails voulus) |
| signalplan-cles (#37) | c2-int-signalplan-cles-1219 @f56f15ce98 | 1ef4e0853e | absent | — | c2-cles-2bis **96/116** : les 20 rouges sont les fiches et clés des lots pas encore remis. **Dépend de** c2-int-{audit-reste, banc-croise, fristen-fragil, perf, ziel-haus, zugang, zwei-tabs-c2, zwilling-graphe, zwilling-reel} |
| mutation-bancs (#30) | c2-int-mutation-bancs-1219 @19e4b79c04 | 09c96b00c3 | absent | `zwilling-403-c2-1219.test.jsx` est absent de n (lot c2-403-c2, I136) : son hunk n'est pas pris (noté dans le commit). **Dépend de** c2-int-403-c2 pour cette partie | 9 bancs verts ; audit06-1219 16/17, rouge **préexistant sur n** (voir la note ②) |
| einmal-pur (#34) | c2-int-einmal-pur-1219 @d01a9746c8 (sur mutation-bancs) | fc5adecbc5 + ajustement d01a9746c8 | absent | empilé sur mutation-bancs (sa section einmal y prend appui). Garde « zéro lohn » : exception **nommée** pour `ln/digitalOhneDokument.js` (« digita-lOhn-eDokument », faux positif de `/lohn/i`, fichier nouveau dans n, pas de la paie) | einmal-1219 12/12 |
| bancs-paie-coupe (#35) | c2-int-bancs-paie-coupe-1219 @ef2659d5cc (sur einmal-pur) | 0124fb722e | absent | modifie `scripts/c2-mutation/paie-bancs-scan.mjs`, créé par einmal-pur : empilé dessus | parcours-concept-4-1-4-2 27/27 |

**Notes**
- ① `paie-garde-graphe` contre pose-1217-l : chaînes fautives nouvelles **dans n**, aucune n'est apportée par le cherry-pick. Les cibles ne sont pas ouvertes.
  - trois bancs importent `src/lib/woche.js` en direct : `__tests__/quellen-a15/bestaetigung-version-kette-1219.test.js`, `__tests__/vitesse-1218/week-einsaetze-gemerkt.test.js`, `v2/ansicht/terrain/__tests__/am-datum-1219.test.jsx` ;
  - chaîne `zweiterStand.js → lib/rechte.js → lib/lohnKontoProfile.js` (déjà connue, C1).
  - → **BESOIN** : propriétaires de ces bancs.
- ② `audit06-1219` exige le texte `tafelBild(quelle, { luecke })`. I121 (502ebd7a4f, C2-SEUL-A06-6) l'a changé dans n en `tafelBild(quelle, umfang54 ? … : { luecke })`. Le banc est rouge sur n **sans** le cherry-pick (vérifié).

### Paquet 2 (19.12, I138b) — tête `reprise/pose-1218-n-essai` @8eb5d3e2ae

`git cherry` (patch-id) sur 8eb5d3e2ae : les 50 commits des 11 lots restants sont **tous absents** (`+`). **Déjà là (non refait)** : rien.
Contrôles sur l'union locale des 5 branches (non poussée), avec les mêmes résultats sur la tête seule :
- **keine-paie** : 437/439. Les 2 rouges sont ceux de la tête seule, `ansicht/pilot/V2Pilot.jsx` et `pilotHost.jsx` (« n'atteint plus la paie : retire-le de ROUGE_JSX_19_12 »). C'est un cliquet à resserrer, pas une fuite. `zweiterStand` n'est plus rouge sur 8eb5d3e2ae.
- **Registres** : `c2-fichen/pruefen --check` 13 en défaut, comme la tête ; `zwilling-fichen-index --pruefen` = 0 ; `messung-schalter-manifest --pruefen` = 0.
- **Build factice** (outils/fauxbuild.sh, toutes les VITE_SUPABASE_* = faux) : rc 0, 198 fichiers, 0 hôte réel.
- Paie : aucun chemin. Épinglés : 0. Zones interdites : 0. Lookbehind : 0. `<select>` : 0. px : 0.

| lot | branche @ sha | commits pris | non pris (raison) | conflits / ajustements | bancs (UTC = Berlin) |
|---|---|---|---|---|---|
| relecture-sql-c2 (#27) | c2-int-relecture-sql-c2-1219 @59e178f261 | c7795625ac + ajustement 59e178f261 | — | **Ajustement du banc** : la porte `zwilling_ereignis_melden` remise après l'essai du patch est lue dans la **dernière** migration qui la définit. Dans n, c'est 20261218595600 (frist_vorwaerts), et non plus 730700. Sans cet ajustement, les 2 tests aller/retour de l'inverse sont rouges. Aucun SQL touché. | relecture-sql-c2-1219-pglite 14 + 1 expected fail ; chat-ereignis-503600-pglite 8/8 |
| relecture-c2-moteurs (#23) | c2-int-relecture-c2-moteurs-1219 @88fec797d0 | ede8720085, 3e122dca24, 2714651643 | — | propre | relecture-moteurs-1219 6/6, nutzen-bilanz-1219 4/4 ; audit-18-20 6/7 : **rouge préexistant de n**, voir la note ③ |
| garde-hotes (#33) | c2-int-garde-hotes-1219 @522377e158 | 0b46020f32, af98b42fdc, 86f64c17fd | — | **union** `pilot/plan.js` : on garde n et on ajoute la seule ligne du commit, `concept:v2_banc_croise_1219`. Le bloc des 21 clés appartient à rouges-base (a). | c2-garde-hotes-1219 6/6 ; pilot-ecran 21/21, a31-pilot-daten 20/20, a27 6/6, strategie-profile 4/4 ; **préexistants de n** (mêmes rouges sans le lot) : audit06-1219 15/16 (note ② du paquet 1), pilot-173-174 15/17 (liste exacte fiches/clés, `v2_pilot_anhalten`), c2-maquette-pilot 2/6 (attente navigateur 30 s) |
| sicht-ma-c2 (#21) | c2-int-sicht-ma-c2-1219 @6621d08f2a | 6360975adf | 32089d5fb4 : le banc `ziel-haus-1219.test.js` n'existe pas dans n, il **dépend de** c2-int-ziel-haus (I136). 6f5dac7f27 : dans n, ses fiches maxalter et population sont déjà à l'octet et audit-10-4 y est plus récent. Les 4 autres fiches (fristen-fragil, ziel-haus, zwilling-graphe, zwilling-reel) vont **avec leurs lots** (I136/I143). | — | sicht-ma-c2 4/4 |
| zyklus-pur (#25) | c2-int-zyklus-pur-1219 @4de29a5164 | 8cb343238d, 1460a15aed, 3e786ffbc1 | c3cf61b698 : n a déjà sa propre base d'hôtes (C2-SEUL-RANG, 1127c6eda2), et la variante de l'intégration (cd213afdae) ne s'allume jamais sur n. 60c23b18fe : **déjà résolu dans n** par 7d2cd7fc6b (C2-COUCHES-LOOKBEHIND, `kern/vertrag.js`). Le zyklus.js de n est gardé, comme le demande la consigne. `wirkungRegeln.js` serait alors un doublon que personne n'importe. | 8cb343238d ne s'allume pas sur n (il faut 4b0bf31525 pour ancêtre). | c2-ressourcen 23/23, audit12 16/16, events-factures 11/11, audit12-gf 7/7 ; montages-c2-1219 7/8 : **rouge préexistant de n** (④ V2LageKopf 6 lignes changées > 4) → repris dans rouges-base (8a9c38a39d) |

**En attente (local, non poussé)**
- **banc-croise (#28)** : 0e63348f06 est pris en local (fichenIndex régénéré). Il **dépend de** c2-int-fristen-fragil (I143), qui apporte `ziel/hausregeln.js` et `ziel/__tests__/_kreuzWelt.js` : sans lui, le banc ne se charge pas. 43cd2fc7c9 **dépend en plus de** c2-int-ziel-haus (`ansicht/haus/hausSchalter.js`, `kreuz-8-1-1219.test.js`). Les deux seront remis empilés quand ces branches existeront.
- **preuves-lignes (#32)** : c62acfac2c et 7e1f4c007c sont pris en local. Le banc a 6 rouges sur n, parce que les références fichier:ligne sont calées sur l'intégration : 4 viennent de zeit.test.js (que rouges-base modifie), 1 de `ausfuehrung/wirkung.js:56-67` (62 lignes dans n, après 7d2cd7fc6b). Le balayage voit aussi 44 refs `node_modules/…` dans COMPAT-IOS(-ROH).md, un rapport QUELLEN arrivé dans n. Le lot sera recalé **après** rouges-base.

**Notes**
- ③ `audit-18-20` (« aucun fichier de l'app hors audit1820/ n'importe ces calculs ») : `ansicht/nutzen/V2Nutzen.jsx` les importe dans n. Le rouge est identique sans le lot, et le lot ne touche pas V2Nutzen. → **BESOIN** : propriétaire d'audit1820 / nutzen.
- **BESOIN COMPTE 1** : `keine-paie` → retirer `ansicht/pilot/V2Pilot.jsx` et `pilotHost.jsx` de `ROUGE_JSX_19_12`. C'est un cliquet qui se resserre, pas une garde affaiblie.

## I143 (fenêtre C2-INTEGRATION-ZWILLING)

### Paquet 1 — zwilling-reel, zwilling-graphe (lot retiré par la COORDINATION 2 : messages croisés avec I136)

Tête : `reprise/pose-1218-n-essai` @d50c5e309b. `git cherry` : ba42524cac et 982d547d1b **absents** de la tête (`+`) ; aucun fichier du lot dans la tête.
**Déjà là, à ne pas refaire** : I136 a poussé `reprise/c2-int-zwilling-reel-1219` @75402d63c0 et `reprise/c2-int-zwilling-graphe-1219` @bfc356b510,
même contenu, mais sur l'ancienne tête 940486de62 ; sur d50c5e309b, ils **butent sur un conflit** (fichenIndex.json, `git merge-tree`).
Ces branches ne sont pas réécrites (pas de force-push). Les miennes partent de d50c5e309b, avec le suffixe `-tete`. **La coordination choisit lesquelles prendre.**

| lot | branche @ sha | commits | dépend de | bancs (UTC = Berlin) | conflits / notes |
|---|---|---|---|---|---|
| zwilling-reel (#8) | c2-int-zwilling-reel-1219-tete @e691ecef34 | f00f0d2330 = cherry-pick -x ba42524cac ; e691ecef34 = ajustement | — | zwilling-reel-1219 24/24 (① « clé AUS … à l'octet », 5 valeurs) ; voisins verts : zwilling-d2/finition/audit/suite/echt-1218, zeit, ziel-echt-1218, stil-ohne-schluessel, cycles-scenes-1219 | fichenIndex et schalterManifest refaits par leur script. Sur n, **keine-paie rouge** sans ajustement : `ReelModi.jsx → src/supabase.js → src/data/backendFlag.js → (paie, non ouverte)`. ReelModi lit donc le client par `kern/appTor.js` (`appSupabase`, porte A61), et la garde n'est pas relâchée. Fiche : partie zwilling-reel de 6f5dac7f27 (Rückweg « identique ») |
| zwilling-graphe (#12) | c2-int-zwilling-graphe-1219-tete @b71e1b07a4 | b71e1b07a4 = cherry-pick -x 982d547d1b + générés + fiche | zwilling-reel-tete (ReelModi.jsx) | zwilling-graphe-1219 17/17 (① « clé graphe AUS : l'écran C2-ZWILLING-REEL à l'octet »), zwilling-graphe-1219-chromium 4/4, zwilling-reel-1219 24/24 | générés refaits par leur script ; fiche : partie zwilling-graphe de 6f5dac7f27 |

Sur les deux branches :
- **keine-paie** : 441/443 (reel) et 441/443 (graphe). Les 2 seuls rouges sont **ceux de la tête seule** (même résultat sur un worktree de d50c5e309b, 437/439) : `ansicht/pilot/V2Pilot.jsx` et `pilotHost.jsx`, « n'atteint plus la paie : retire-le de ROUGE_JSX_19_12 ». C'est l'inverse d'une fuite, et ce banc n'est pas de mon lot → **BESOIN C1** (propriétaire du pilot / A61). `zweiterStand` n'est plus rouge sur d50c5e309b.
- `ergebnis-1218` : 4/5 ; même rouge sur la tête seule (« aucun fichier hors de ergebnis/ n'importe l'écran »). Il est préexistant et en zone interdite : rien n'est touché.
- `c2-fichen/pruefen --check` : 13 fiches en défaut, comme la tête ; aucune nouvelle. `zwilling-fichen-index --pruefen` = 0 ; `messung-schalter-manifest --pruefen` = 0.
- **Build factice** (toutes les VITE_SUPABASE_* = faux) : rc 0, 167 assets, 0 hôte réel. `bank.supabase.co` est le littéral de garde déjà présent dans n.
- Contrôles : aucun chemin de paie ; épinglés 0 ; zones interdites 0 ; lookbehind 0 ; `<select>` 0 ; px 0 (lignes ajoutées hors bancs).

Suite : la pose n a fusionné `-tete` @b71e1b07a4 (fusion 192, qui contient aussi reel-tete). Les branches d'I136 ne sont pas touchées.

### Paquet 2 — fristen-fragil, bestaetigung-verantwortlich, zwei-tabs-c2 (tête `reprise/pose-1218-n-essai` @f5b5566928)

Contrôles joués sur chaque branche, UTC puis Europe/Berlin, avec des résultats identiques :
- bancs du lot et voisins, chacun seul, `--maxWorkers=1` ;
- keine-paie **vert**, sans aucun rouge : sur f5b5566928, la tête seule fait 440/440 ;
- `c2-fichen/pruefen --check` : 15 fiches en défaut, comme la tête seule ; aucune nouvelle ;
- `zwilling-fichen-index --pruefen` = 0 et `messung-schalter-manifest --pruefen` = 0 ;
- build factice (toutes les VITE_SUPABASE_* = faux) : rc 0, 0 hôte réel ;
- paie, fichiers épinglés, lookbehind, `<select>`, px : 0.

Sur la tête plus récente @ee81027042, `git merge-tree` ne montre de conflit que sur les registres générés (fichenIndex.json, schalterManifest.json), à régénérer à la pose.

| lot | branche @ sha | commits | « déjà là » | conflits / ajustements | bancs (UTC = Berlin) |
|---|---|---|---|---|---|
| fristen-fragil (#15) | c2-int-fristen-fragil-1219 @8ec54390d1 | 45c5595f86 = cherry-pick -x 2915a75237 ; 3ecfe388fe = reprise de a6f77b358c ; 8ec54390d1 = ajustement | rien (`git cherry` +) | **V2Krise.jsx** : union (lignes de la tête, plus l'import `fristenDazu` et l'enveloppe `V2Krise → fristenDazu(V2KriseKern())`). Fiche : partie fristen-fragil de 6f5dac7f27. **a6f77b358c** est en conflit et vertretung-pglite est rouge sur la tête seule (529 migrations, 528 listées) : `20261219610000_rollen_recht_1219.sql` est ajoutée à la liste NACH, assertion inchangée. **keine-paie** : 4 rouges nouveaux sans ajustement (`V2Krise`, `fristenHost`, `stadt/V2StadtSchicht`, `stadt/stadtHost` → `components/FaulerBildschirm.jsx` → … → paie, non ouverte) ; `fristenHost` passe donc par `kern/appFaul.js` (porte A61) | fristen-8-3-8-4 11/11 (① clé AUS : même objet, même HTML) ; kreuz-8-1 7/7 ; vertretung-pglite 24/24 ; krise-voll 24/24 + chromium 6/6 ; nachweis-ecran, geld-kopie, c2-maquette-nachweis, krise-selbst, warum-fahrten, zwilling-finition verts ; keine-paie 444/444 ; build 168 assets. montages-c2-1219 7/8 : **même rouge sur la tête seule** (lot montages) |
| bestaetigung-verantwortlich (#9) | **aucune branche** | — | **déjà dans la tête** : intégré par C1 (1a2fe5e05a, fenêtre P, KriseChronik branché en 6 lignes complétées) puis fiche complétée (723d616907) ; `verantwortlich.js` identique à l'octet. Les 3 commits ne portent sinon que les patchs `besoins/verantwortlich-kriseChronik*.patch`, sans objet | — | sur la tête : bestaetigung-verantwortlich-1219 14/14 ; chromium 4/4 |
| zwei-tabs-c2 (#20) | c2-int-zwei-tabs-c2-1219 @953e4d347d | 953e4d347d = cherry-pick -x 3ad87d1cc7 (+ générés) | **4b0bf31525** : la tête a déjà le Rückweg « app identique à l'octet » (fiche audit-18-20, C1) → non pris. **336412efdb** n'est pas pris : liste-karte-1219 ② est rouge sur la tête seule, et l'est encore AVEC ce commit (l'hôte V2LageVoll de la tête a changé) → **BESOIN propriétaire liste-karte** | conflit add/add `zwei-tabs-c2-server-1219-pglite.test.js` → version de la tête (00702d4079 : patch SQL 07 posé, clé `fix:ereignis_frist_vorwaerts_1219`) ; fichenIndex et schalterManifest régénérés (la fiche et la clé n'y étaient pas) | zwei-tabs-c2-1219 13/13 (① clé AUS = l'app d'hier) ; server-pglite 3/3 + 1 « expected fail » voulu ; einmal-1219 8/8 ; chat-ereignis-1219 8/8 ; zeit 33/33 ; lot6-konvergenz 10/10 ; chiffres-einsatz-1215 20/20 ; k4-chunk-plan 4/4 ; keine-paie 441/441 ; build 167 assets |

### Paquet 3 — découpe de fristen-fragil (COORD 2 : V2Krise = zone krise), tête @b5537e74a9

- **(a)** `reprise/c2-int-fristen-fragil-1219b` @30497a3ea6, 3 commits : 146832506f = cherry-pick -x 2915a75237, **V2Krise.jsx gardé à l'octet de la tête** ; 0cc9cabbc8 = cherry-pick -x 8ec54390d1 (fristenHost par appFaul) ; 30497a3ea6 = cherry-pick -x 3ecfe388fe (NACH + 610000).
  - Bancs (a) seule, UTC = Berlin : fristen 10/11 (seul rouge : la ligne qui exige le branchement V2Krise ; ① clé AUS verts) ; kreuz-8-1 7/7 ; vertretung-pglite 24/24 ; keine-paie 455/455 ; krise-voll 24/24 + chromium 6/6 ; krise-selbst 22/22 ; nachweis-ecran 9/9.
  - Fiches : 16 défauts, comme la tête ; générés `--pruefen` = 0. Build factice : 167 assets, 0 hôte réel.
- **(b)** `besoins/integration/fristen-fragil/01-V2Krise.patch` + LISEZ-MOI : la résolution en union, prouvée sur un arbre jetable (fristen 11/11, voisins Krise et krise-voll-chromium verts).
- `c2-int-fristen-fragil-1219` @8ec54390d1 : **remplacée** par 1219b + (b), à ne pas poser.
- **NACH** : `20261219610000_rollen_recht_1219.sql` s'ajoute à **la même liste NACH** de `tagesbericht/__tests__/vertretung-pglite.test.js` que le patch nach-tete d'I139 (540000). Banc d'I139 : `reprise/c2-seul-nach-vollstaendig-1219`.
- **403-c2 sur graphe-tete : non refait.** La tête b5537e74a9 contient déjà f6f2f9ee3b (fusion 191) et b71e1b07a4 (fusion 192).
- Rouge préexistant de la tête b5537e74a9 : `c2-maquette-nachweis` 1/5 (timeouts Disposition). Il était vert sur f5b5566928.
