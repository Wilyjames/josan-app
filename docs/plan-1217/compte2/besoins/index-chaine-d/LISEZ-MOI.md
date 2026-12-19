# index-chaine-d — lot I130d C2-INDEX-BESOINS-4 (compte 2, 19.12.2026)

Têtes : patchs faits sur `reprise/pose-1218-n-essai` @ **39748265ab** ; chaîne rejouée ensuite sur la tête la plus récente
@ **f58f1fbd0e** (`git ls-remote` à 05:34Z). Arbres jetables (worktrees détachés du scratchpad), jamais poussés.
Chaque banc lancé seul, `--maxWorkers=1`, en TZ=UTC et en TZ=Europe/Berlin ; grep `failed|skipped|:: *$` vide sur les verts.
Paie jamais ouverte (les patchs ne visent aucun fichier de paie : `chaine.mjs` refuse par le chemin).

## 1. Les 9 patchs hors index (et i151b-01)

| patch | décision | preuve |
|---|---|---|
| I150/1/01a (porte A61 → src/app-tor) | **SANS OBJET** | kern 20/20 sur 39748265ab nue : C1 926377d969 (QUELLEN #262) garde appTor/appFaul dans kern, appFaul sans react, kern.test à imports exacts. `git apply --check` et `-R --check` échouent tous deux (le fichier a changé). |
| I150/1/01b (addendum montages) | **SANS OBJET** | ne sert qu'avec 1/01a et 3/01, tous deux sans objet. |
| I150/1/02 (exemption nommée kern) | **SANS OBJET** | même preuve que 1/01a (kern 20/20). |
| I150/3/01 (montages, liste nommée) | **SANS OBJET → remplacé par mf-01** | le banc lit désormais `_montagesFremd.js`, généré par `scripts/c2-montages-fremd.mjs` (I148c cb60fced42). Sur 39748265ab : `--pruefen` = « NICHT aktuell » (paire V2Krise `const werkzeuge`, commentaire A61) ; le script relancé → montages-c2-1219 **7/8 → 8/8**. Sur f58f1fbd0e : **déjà dedans** (a040be3819, régénéré par le script, #278). |
| I150/4/01 (ergebnis hors __tests__) | **SANS OBJET → remplacé par eg-01** | C1 (A8) a réépinglé ① en liste EXACTE des bancs importeurs (3). Un 4ᵉ est arrivé : `namen-releve-1219.test.jsx` (e4e7df06a9, AUDIT-NOMS). `eg-01` l'ajoute à la liste ; l'app garde UN hôte (V2Zwilling.jsx). ZONE ergebnis : texte du patch, prouvé dans l'arbre jetable : ergebnis-1218 **4/5 → 5/5**. |
| I150/5/01 (tafel = 8ee063b7cc) | **DÉJÀ DEDANS** | `git apply -R --check` passe sur 39748265ab. |
| I151c/01 (sicht-ma-delta, `recht: hatRecht`) | **AJOUTÉ** (hors pose, `sur` c2-sicht-ma-delta-1219) | le banc `src/__tests__/c2-sicht-ma/sicht-ma-delta.test.js` n'existe que sur `reprise/c2-sicht-ma-delta-1219` (35f811d2b2), hors tête. Tête 39748265ab + fusion de cette branche : **7/8** ; + I151c/01 : **8/8** (UTC, Berlin). À poser seulement si la branche est fusionnée. |
| I145c/00 (c2-cles-2bis, un git log) | **DÉJÀ DEDANS** | e6de13c931 « patchs compte 2 besoins/I145c/00 puis 01 » ; `-R --check` passe. |
| I145c/01 (ziel_haus dans la liste) | **DÉJÀ DEDANS** | idem. |
| **i151b-01** | **DOUBLON — non posé** | il ajoute 506300 et 506301 à NACH. 506300 est lui-même doublon de 20261219640000_v2_kein_40001 (C1 5f1e18144c : les MÊMES trois fonctions `zwilling_entscheidung_entscheiden`, `_reservieren`, `zwilling_selbststaendigkeit_zuruecknehmen`, 40001 → PT409). La ligne NACH de 506301 est portée par **rn-02d**. |

## 2. lg2-01 — REBASÉ : `lg2-01d-huelle-ohne-pont-sur-3974.patch`

Conflit dans `scripts/lib/chunk-plan.mjs` avec VITESSE 4 MZ (1629017257) : les deux lots ajoutent un 7ᵉ argument à `bootPlan`.
Fusion : `bootPlan(…, maEigen, mzWurzeln = [], huelleOhne = [])` ; `chunkPlan` garde `mzGeteilt`/`mzAn` et ajoute `ohnePontAn`/`ohneListe` ;
`buildEnd` passe les deux. Le patch porte aussi la fiche `docs/schalter/perf-huelle-ohne-pont-1219.md` et le banc
`src/__tests__/c2-langsam-geteilt-1219/` de `reprise/c2-langsam-geteilt-1219` (404da9405a, hors tête) : une seule ligne du banc change
(HUELLE_OHNE passe en 8ᵉ argument). Clé `perf:huelle_ohne_pont_1219` AUS.
Bancs (UTC, Berlin) : huelle-ohne-pont **9/9**, geteilt-mz-1219 **5/5**, huelle-leitstand **6/6**.
**Preuve « dist identique » refaite** : build factice (toutes les `VITE_SUPABASE_*` = https://faux.supabase.co) de 39748265ab nue
et de 39748265ab + lg2-01d : code 0 tous deux, 199 fichiers, `diff -r` **vide** (sha256 de l'arbre dist 765b343c20…).

## 3. Conflits de la chaîne sur 39748265ab, triés

| patch | conflit | décision | preuve |
|---|---|---|---|
| rt2-01 | appFaul.js, kern.test.js | **SANS OBJET** | C1 926377d969 : appFaul reste dans kern (sans react) ; kern 20/20 sur la tête nue |
| ff-rt2 | (fristenHost → ../appFaul.js) | **SANS OBJET** | fristenHost importe `../../kern/appFaul.js` ; fristen-8-3-8-4 11/11 sur la tête nue |
| rn-02c | dossier-r6, g6, vertretung-pglite (+ faelle.js, speicher.js) | **REFAIT : `rn-02d-506301-seul-sur-3974.patch`** | 506300 = DOUBLON de 640000 (C1), déjà dans la tête avec speicher.js / faelle.js / dossier-r6 en PT409. Reste 506301 (migration + inverse + banc) et UNE ligne NACH (506301 après 503600). erinnerung-506301 11/11, vertretung 24/24, dossier-r6 6/6, wortlaut-532-stammdaten-fiche 17/17 |
| fp-02 | scripts/c2-fichen/pruefen.mjs | **fp-02 avec `--exclude pruefen.mjs` + `fp-02p-pruefen-sur-3974.patch`** | fusion avec 92274a9a74 (classement par auteur du commit de création, décision COORD) : `autorenVon` gardé, `formMaengel`/`--alle` de fp-02 ajoutés, fiches `lohn*` jamais ouvertes |
| fr-04 | ecran-zeit-schnitt, zugang-c1 | **REFAIT : `fr-04d-zugang-c1-sur-3974.patch`** | ecran-zeit-schnitt porte déjà « App identique » (tête) ; reste zugang-c1 |
| rpn-01m | maxalter-band-1219.test.js | **SANS OBJET** | mb-01 posé par C1 (374d95f630) ; maxalter-band 4/4 sur la tête nue |
| ae-01b | audit12-1219.test.js | **SANS OBJET** | C1 88e363ee80 ; audit12-1219 16/16 sur la tête nue |
| fusion c2-int-fristen-fragil-1219b | vertretung, kreuz-8-1, fichenIndex | **déjà dans la tête (contenu)** | `git diff 39748265ab origin/reprise/c2-int-fristen-fragil-1219b` sur ses fichiers : seul kreuz-8-1 diffère (la tête l'a fait évoluer, 5d99cf18a1) ; kreuz-8-1 7/7, fristen 11/11 sur la tête nue ; ff-01 sans objet (V2Krise porte fristenDazu) |
| aa-01 | — | **DÉJÀ DEDANS** | 14a34cc7dc |

## 4. La tête a bougé pendant le lot (39748265ab → f58f1fbd0e → 813997e1de → 1173fb4080)

| patch | sur la tête la plus récente | preuve |
|---|---|---|
| mf-01 | **DÉJÀ DEDANS** (depuis f58f1fbd0e) | a040be3819 : `_montagesFremd.js` régénéré par son script (#278) |
| eg-01 | **DÉJÀ DEDANS** (depuis 1173fb4080) | b4c4c88306 (C1) : namen-releve-1219 ajouté à la liste exacte d'ergebnis-1218 ① (même nom, autre mise en ligne : `-R --check` échoue sur la forme seule) |
| rn-01 | **SANS OBJET** | rn-01 (I101 ⑤) fait sauter `__tests__` au parcours d'ergebnis-1218 ① ; C1 A8 (1d5ee818ea) a choisi la liste EXACTE des bancs importeurs : avec rn-01 la liste reçue est vide → ergebnis 4/5 sur la chaîne d'813997e1de. Retiré de la chaîne. |
| fr-05 (neuf) | posé | c2-fichen/pruefen était 7/8 sur la chaîne : trois fiches du compte 2 incomplètes — concept-v2-gedaechtnis-1216 (Rückweg sans la base ; rouge AUSSI sur la tête nue), ma-sicht-nur-ich-1219 (I156, entrée dans la tête : Profil, Empfehlung, Rückweg, Lohn/Projekte, valeurs par défaut) et perf-huelle-ohne-pont-1219 (valeurs par défaut, ajoutées DANS lg2-01d). fr-05 complète les deux premières → **8/8**. |

## 5. Chaîne finale (`node scripts/c2-besoins/chaine.mjs <worktree> 1173fb4080`) — 0 conflit

Arbre 1 : ls-p1, ls-p1g, ls-p5nc, ls-p4n (3way), ls-p7, **lg2-01d**, gc-01, n2-02 (3way), n2-02bc, rpp-03 (3way), fp-00, fp-01,
fp-02 (`--exclude` 5 fiches + pruefen.mjs), **fp-02p**, fp-03, ap-01, ap-03, **rn-02d**, sm-01, sm-02, ap-05s, i151-01 (3way),
fr-01c, ap-05oc, af-03, a104-01, **fr-04d**, **fr-05**.
Arbre 2 : a54-appelants (déjà dans la tête) → a54-01, a54-02 ; a06-6 (déjà) → a54-03.
Fin : fichenIndex, schalterManifest et `_montagesFremd.js` refaits par LEURS scripts (la chaîne touche V2LageKopf/V2LageVoll par
n2-02 et a54-01 : le générateur I148c les range en paires « autres lots », comme prévu par son en-tête).
0 conflit aussi sur 39748265ab, f58f1fbd0e et 813997e1de (avec eg-01 tant qu'il n'était pas dedans).

## 6. Bancs sur l'arbre final (tête 1173fb4080 + chaîne = arbre 2 @ 34ed9dde30), chacun seul, `--maxWorkers=1`

| banc | UTC | Berlin |
|---|---|---|
| keine-paie | 472/472 | 472/472 |
| vertretung-pglite | 24/24 | 24/24 |
| wortlaut-532-stammdaten-fiche-pglite | 17/17 | 17/17 |
| audit12-1219 | 16/16 | 16/16 |
| zeit-audit13-1219 | 10/10 | 10/10 |
| c2-fichen/pruefen | 8/8 | 8/8 |
| fristen-8-3-8-4-1219 | 11/11 | 11/11 |
| erinnerung-version-506301-pglite | 11/11 | 11/11 |
| dossier-r6-zwei-tabs-pglite | 6/6 | 6/6 |
| montages-c2-1219 | 8/8 | 8/8 |
| ergebnis-1218 | 5/5 | 5/5 |
| maxalter-band-1219 | 4/4 | 4/4 |
| kern | 20/20 | 20/20 |
| g6-inverse-gardes-1204-pglite | 10/10 | 10/10 (aussi 10/10 sur la tête nue : réglé hors de ce lot) |
| kreuz-8-1-1219 | 7/7 | 7/7 |
| huelle-ohne-pont / geteilt-mz-1219 | 9/9 / 5/5 | 9/9 / 5/5 |

Grep `failed|skipped|:: *$` vide pour chacun. **Build factice** (toutes les `VITE_SUPABASE_*` = https://faux.supabase.co,
TZ=Europe/Berlin) : code 0, 200 fichiers, **169 assets** (≤ 400), hôtes supabase : faux.supabase.co et bank.supabase.co (le faux
de banc déjà présent sur la tête), 0 hôte réel.

## 7. Arrivés pendant le lot (inscrits, non rejoués)

- I157/01 et I157/02 (`reprise/c2-seul-ma-nur-id-1219`, 410c7b9d89) : zones einsatzsteuerung et bestaetigung ; ils EXIGENT
  `src/lib/maNurId1219.js` de leur branche, hors tête → `avant: c2-seul-ma-nur-id-1219` dans l'index.
- I145c/02 (bus, bc9cdfc353) : vide GEMELDET_KRISE ; seulement avec la feuille `<ZugangC1Stil />` de V2Krise (zr-01), absente de
  la tête (grep = 0).

## 8. Dernière tête (la tête a encore bougé : 1173fb4080 → c551ec33fe → ca52029794 → 305bf78b0c)

- **rn-02e** (sur c551ec33fe, remplace rn-02d) : C1 a ajouté 650000/660000/670000 (AUDIT-SELBST 8bcd67b81f) sur la même ligne NACH de
  vertretung-pglite ; même contenu, contexte refait. vertretung 24/24, erinnerung-506301 11/11, g6 10/10 (UTC, Berlin).
- **eg-02** (sur ca52029794) : ergebnis-1218 ① rouge sur la TÊTE NUE (4/5) — 5ᵉ banc importeur `kopie-stand-null-1219`
  (HOTFIX7 3d928b362c). ZONE ergebnis : texte du patch ; 5/5 sur la tête nue ET sur l'arbre final.
- Chaîne finale sur **305bf78b0c** : **0 conflit** (arbre 2 @ d4c902311d). Bancs, chacun seul, UTC = Berlin : keine-paie 474/474,
  vertretung 24/24, wortlaut-532-stammdaten-fiche 17/17, audit12 16/16, zeit-audit13 10/10, pruefen 8/8, fristen 11/11, ergebnis 5/5,
  erinnerung-506301 11/11. Build factice : code 0, 200 fichiers, 169 assets, hôtes faux.supabase.co + bank.supabase.co (faux de banc).
  Les autres bancs du §6 (kern, g6, montages, maxalter, kreuz, dossier-r6, huelle-ohne-pont, geteilt-mz) : verts sur ca52029794.

## 9. Décisions COORD2 (06:29Z)

- rn-02e et eg-02 : à poser par C1 (inscrits).
- I157/01-02 : `reprise/c2-seul-ma-nur-id-1219` est ABANDONNÉE (décision C1 05:18Z), NE PAS la fusionner. S'ils doivent vivre, ils
  sont à rebaser sur la fondue c289c74294 : c'est ainsi qu'ils sont inscrits dans l'index (statut forcé « À REBASER »).
- I145c/02 : à poser avec zr-01, après la feuille `<ZugangC1Stil />` dans V2Krise. Seule la dépendance est inscrite.
