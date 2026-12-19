# index-chaine-h — lot I171b (compte 2, 19.12.2026) : index -1219h, PRÊTS du bus de 08:45 à 09:23 UTC

Base : `reprise/c2-index-besoins-1219g` @ b829537a7d (I130f). Tête : `reprise/pose-1218-n-essai` @ **f6a860c6f8**
(`TETES.n` ; l'ancienne `n` @ed033a29a9 devient `nf`). Source : `docs/plan-1217/compte2/PRETS.md` sur `reprise/plan-1217`
@ 29e2c5e056, lignes de 08:46 à 09:23 UTC. Tous les sha du bus = `ls-remote` (vérifié 09:25 UTC).
Aucun fichier de paie ouvert : patchs et chunks par CHEMIN seulement ; scripts, chaîne et bancs sous `paie-garde.wache.mjs`
(reprise/c-paie-scripts-1219 @ 6389f71fe3, copié dans le scratch, non commité) : chaîne `[wache] 11 lectures, 0 paie`,
index `[wache] 3354 lectures, 0 paie`.

## 1. Branches inscrites (merge-tree contre f6a860c6f8 ; patchs `besoins/` : `git apply --cached --check` sur un index jetable)

| lot | branche | sha | base (merge-base) | auteurs | merge-tree sur f6a860c6f8 | patchs besoins/ sur f6a860c6f8 |
|---|---|---|---|---|---|---|
| I163f | `c2-seul-zugang-chromium-1219` | f5aa5ec39d | 22b7d070c6 | COMPTE2 | 0 conflit | — |
| I154n | `c2-seul-css-cle-1219` | 9c3ae6a871 | acc4708ade | COMPTE2 | 0 conflit | 01-lage-f12-sous-cle : s'applique |
| I165 | `c2-prod-r0-controle-1219` | f022e47ce2 | 5dbbb3f378 | COMPTE2 | 0 conflit | 03-ma-nicht-buero : s'applique |
| I158i-a | `c2-seul-bancs-sans-paie-1219-a` | b1da3cebe2 | 7f29601cca | COMPTE2 | 0 conflit | — |
| I158i-b | `c2-seul-bancs-sans-paie-1219-b` | 7c51800992 | 7f29601cca | COMPTE2 | 0 conflit | — |
| I158i-c | `c2-seul-bancs-sans-paie-1219-c` | 6f82efcdf1 | 7f29601cca | COMPTE2 | 0 conflit | — |
| I158i-d | `c2-seul-bancs-sans-paie-1219-d` | bc7b2e7c0c | 7f29601cca | COMPTE2 | 0 conflit | — |
| I158i-e | `c2-seul-bancs-sans-paie-1219-e` | 3f0257f48f | 7f29601cca | COMPTE2 | 0 conflit | — |
| I146e | `c2-seul-rouges-herites-1219` | 474c79049d | ed033a29a9 | COMPTE2 | 0 conflit | k436-gemeldet-planspiel : s'applique |
| I154o | `c2-seul-erfunden-1219` | fe4ac5f130 | 5dbbb3f378 | COMPTE2 | 0 conflit | 01-erfunden-fix-c1-an : s'applique |
| I150l/n | `c2-bilan-3-1219` | 27e5da5e86 | 7f29601cca | COMPTE2 | 0 conflit | — |
| I148l | `c2-seul-constats-vsk-1219` | 86152c62b9 | ed033a29a9 | COMPTE2 | 0 conflit | — |
| I150m | `c2-seul-lage-10-2-1219` | cef3340386 | 345b7076f0 | COMPTE2 | 0 conflit | — |
| I146f | `c2-seul-rouges-droits-1219` | 92b939dfd7 | 345b7076f0 | COMPTE2 | 0 conflit | rechte-matrix-650000 : s'applique |
| I148m | `c2-seul-tafel-a06-1219` | ef91d0caab | 345b7076f0 | COMPTE2 | 0 conflit | — |
| I161g | `c2-seul-i161g-1219c` | 0f28f93f8d | 22b7d070c6 | COMPTE2 | 0 conflit | 01-hz-rechte-ungelesen : s'applique ; 01-mz-rechte-und-kopf : s'applique |
| I167c/d/e | `c2-seul-vsk-r45-r58-1219` | 6659768ea0 | ed033a29a9 | COMPTE2 | 0 conflit | 01-fg-vorschlaege-appstand : s'applique ; 03-hote-fgecht : s'applique |
| I163g | `c2-seul-vsk-reste-1219` | af1365ef17 | 345b7076f0 | COMPTE2 | 0 conflit | — |
| I148n | `c2-seul-audit-fiches-1219` | ca6530bccf | 345b7076f0 | COMPTE2 | 0 conflit | — |
| I146g | `c2-seul-von-profil-1219` | 6eede1f7b6 | 345b7076f0 | COMPTE2 | 0 conflit | von-profil-506322 : s'applique |
| I163h | `c2-seul-sans-kopie-wache-1219` | b8a533f9ab | 345b7076f0 | COMPTE2 | 0 conflit | — |
| I166e | `c2-besoins-i166e-1219` | 7e18ee1794 | ed033a29a9 | COMPTE2 | 0 conflit | 01-gesamtEcht-aufenthalt-grenze : s'applique ; 01-aufenthalt-pfad-1219 : s'applique |
| I150o | `c2-seul-vsk-a-1219` | 6868796b28 | f6a860c6f8 | COMPTE2 | 0 conflit | — |
| I165b | `c2-plan-allumage-prod-1219` | 363aeba13e | f6a860c6f8 | COMPTE2 | 0 conflit | — |
| I160j | `c2-besoins-i160j-1219` | ec81f27bd9 | 345b7076f0 | COMPTE2 | 0 conflit | 01-paie-name-casse-C : s'applique ; 02-copies-c2-pour-I158i : s'applique |
| I163i | `c2-seul-rolldown-paie-1219` | 82a63e2866 | f6a860c6f8 | COMPTE2 | 0 conflit | 01-chromium-paie-hors-scene : s'applique |
| I169/b | `c2-seul-heute-zuerst-reste-1219` | b3873747aa | f6a860c6f8 | COMPTE2 | 0 conflit | 01-hz-rechte-ungelesen : s'applique ; 01-mz-rechte-und-kopf : s'applique ; 01-02-hz-rechte-und-kopf : s'applique ; 02-hz-kopf-nach-i161g-01 : conflit : src/modules/v2/audit104/HeuteZuerst.jsx ; 01-audit-10-4-sans-paie : s'applique ; 02-heute-zuerst-host-chromium-sans-paie : s'applique |
| I160k | `c2-seul-paie-name-i-1219` | 32300e1ecc | f6a860c6f8 | COMPTE2 | 0 conflit | 01-liste-epinglee-4-bancs : s'applique |
| I170 | `c2-corrige-delta-n-1219` | 054e3b5e0c | d740a110be | COMPTE2+Claude | **67 conflit(s)** : C2-ZUGANG-C1.md, ETAT-CIBLE.json, concept-v2-audit-10-4-1219.md … | d1-pilot-vergleich-tag : conflit : src/modules/v2/anschluss/sicht.js, src/modules/v2/vergleich/__tests__/vergleich-r11-1219.test.js, src/modules/v2/vergleich/echt.js ; porte-objekt-art-null : pas un diff git ; verantwortlich-kriseChronik-pose-m : conflit ; verantwortlich-kriseChronik : conflit |
| I170 | `c2-seul-403-relance-n2-1219c` | 4fd7345187 | 94624ae905 | COMPTE2 | **2 conflit(s)** : c2-cles-2bis-1219.test.js, fichenIndex.json | — |
| I170 | `c2-seul-wochen-ordnung-1219c` | 6a7d672e26 | 7b570cd9c8 | COMPTE2 | **2 conflit(s)** : c2-cles-2bis-1219.test.js, fichenIndex.json | — |
| I170 | `c2-langsam-geteilt-1219` | 079fae2820 | f07082ce10 | COMPTE2 | **1 conflit(s)** : chunk-plan.mjs | 01-huelle-ohne-pont-chunk-plan : conflit |
| I163j | `c2-seul-wache-transitif-1219` | 1c6a1c643c | f6a860c6f8 | COMPTE2 | 0 conflit | 01-vertretung-porte-1219 : s'applique ; 02-lot6-konvergenz-1218 : s'applique ; 03-sicht-1218 : s'applique ; 04-zielvier-echt-1219 : s'applique ; 05-rallumage-echt-r02-1219 : s'applique |
| I130f | `c2-seul-i161b-1219d` | 2fc3c7d024 | ed033a29a9 | COMPTE2 | 0 conflit | 01-lage-bestaetigt-ungelesen : s'applique |
| I130f | `c2-seul-regles-ecran-1219b` | 4c1aa2803e | 7f29601cca | COMPTE2 | 0 conflit | — |
| I172 | `c2-seul-garde-ausfuehrung-ma-1219` | ac3569d1d9 | f6a860c6f8 | COMPTE2 | 0 conflit | — |
| I171 | `c2-seul-garde-hotes-1219` | 1e9880854d | f6a860c6f8 | COMPTE2 | 0 conflit | — |

Toutes COMPTE2 sauf `c2-corrige-delta-n-1219` (COMPTE2 + Claude, branche ancienne). **À REFAIRE sur la tête par c2 avant toute pose**
(I170 l'avait dit pour deux d'entre elles, la chaîne le confirme pour une troisième) : `c2-corrige-delta-n-1219` (67 conflits),
`c2-langsam-geteilt-1219` (chunk-plan.mjs, fiche perf-huelle-ohne-pont, son banc), `c2-seul-403-relance-n2-1219c` (base 94624ae905 :
2bis en conflit STRUCTUREL, pas seulement le compteur — l'en-tête « 60 clés » et un `it` de la tête). Ne pas poser f8ac643ced
(a61-bancs, NOTE I162b) ni eb369756c5 / 871f95b0fd / 22e8d76059 (remplacés par 6659768ea0).

## 2. Dépendances et « même train »

| groupe | ordre | preuve |
|---|---|---|
| **TRAIN PAIE** : `c2-seul-bancs-sans-paie-1219-a…e` + `c2-seul-paie-name-i-1219` (I160k) + `i160j-01` + `i160k-eg-01` | ensemble, AVANT tout banc qui parcourt src/ | sans -a/-b, sans-kopie lève avec le schluessel.js de la tête (I163h) ; `i160j-02` = DOUBLON de la branche I160k (« déjà posé » dans la chaîne) |
| `i163j-01…05` après le train paie | `i163j-03` → **`i163j-03b`** si i160j-01 est posé | i160j-01 et i163j-03 conflictent dans les DEUX ordres (sicht-1218, ligne istPaie) ; 03b = union des deux gardes (PAIE_NAME /i ET `\|\| /(^\|\/)lohn/i`), aucune retirée ; sicht-1218 18/18 |
| `i154n-01` ↔ `i161b-01` | **EXCLUSIFS tels quels** | conflit dans les deux ordres (V2LageVoll l.6, lignes d'import ; `_montagesFremd.js` généré). Code d'app : pas de résolution à la main ici → **BESOIN c2** : I154n rebase son patch après i161b-01 (ou I130f l'inverse) |
| `i161g-hz-01` / `i169-0102` | UN seul | i169-0102 REMPLACE i161g-hz-01 ; `i169-02` seulement après i161g-hz-01 |
| `c2-seul-heute-zuerst-reste-1219` | contient `c2-seul-i161g-1219c` | poser l'une OU l'autre (l'autre est ancêtre) |
| `i167c-01` puis `i167c-03`, sur `c2-seul-vsk-r45-r58-1219` | 01 → 03 | 03 importe FgEcht.jsx de la branche |
| `i166e-01` + `i166e-banc-01`, sur `c2-besoins-i166e-1219` | ensemble | le banc importe `_rechteLokal1219.js` de la branche |
| `c2-seul-vsk-a-1219` (I150o) | allumer `fix:v2_inverse_sicht_1219` EN MÊME TEMPS que `concept:v2_inverse_reel_1219` | PRÊT I150o |
| `i146g-506322` (migration 20261219506322) | décision C1 | conflit avec la chaîne (rn-02e) sur `vertretung-pglite.test.js` → à rebaser après rn-02e si C1 la retient |
| `i146e-k436`, `i146f-rm` (zone planspiel1215) | après leur branche | k436 3/3 sous wache ; rechte-matrix-1215 : NON PROUVÉ (le banc lève la garde de paie, voir §4) |

## 3. Chaîne sur f6a860c6f8 (`node scripts/c2-besoins/chaine.mjs <wt> f6a860c6f8`, arbre jetable du scratch)

Arbre 1 : les 21 patchs d'I130f, **tous posés** (ls-p4n, rpp-03 en 3way) → 95c3d30b31. Arbre 2 → **5a5fcded06** :
a54-01/02, regles-ecran-1219b, i161b-1219d + i161b-01, i150e-02d, i163b-02, puis les PRÊTS de ce lot :

- fusionnées sans conflit : bancs-sans-paie -a…-e, paie-name-i, wache-transitif, sans-kopie-wache, rouges-herites, rouges-droits,
  prod-r0-controle, rolldown-paie, von-profil, zugang-chromium, css-cle, erfunden, bilan-3, lage-10-2, tafel-a06, vsk-reste,
  audit-fiches, plan-allumage-prod, besoins-i160j, garde-ausfuehrung-ma, garde-hotes ;
- fusionnées après la résolution MÉCANIQUE de `c2-cles-2bis` (nouveau dans chaine.mjs : union des lignes LECTEUR, compteur = nombre
  réel de clés ; fichenIndex par son script) : heute-zuerst-reste, vsk-r45-r58, besoins-i166e, vsk-a, constats-vsk, wochen-ordnung-1219c ;
- patchs posés : i154o-01, i160j-01, i160k-eg-01, i163j-01, -02, **-03b**, -04, -05, i146e-k436, i146f-rm, i161g-mz-01, i169-0102,
  i169b-01, i169b-02, i167c-01, i167c-03, i166e-01, i166e-banc-01, i165-03, i163i-01 ; i160j-02 « déjà posé » (doublon de paie-name-i) ;
- **CONFLITS** : i154n-01 (après i161b-01, §2) ; i146g-506322 (vertretung-pglite, §2) ; fusions 403-relance-n2-1219c,
  langsam-geteilt-1219 (+ i170-lg-01 non essayé), corrige-delta-n-1219 (§1, à refaire).
- fin : fichenIndex, schalterManifest, `_montagesFremd.js` régénérés par leurs scripts (2 fichiers).

## 4. Bancs de l'index sur l'arbre final 5a5fcded06 — chacun seul, `--maxWorkers=1`, sous wache, UTC = Europe/Berlin

Verts (0 garde levée) : c2-fichen/pruefen 8/8, sicht-1218 18/18, vertretung-porte-1219 9/9, lot6-konvergenz-1218 10/10,
zielvier-echt-1219 12/12, rallumage-echt-r02-1219 49/49, ergebnis-1218 6/6, hz-echt-1219 17/17 (avec `I161G_STRENG=1 I169_STRENG=1` :
l'arbre porte les patchs), aufenthalt-pfad-1219 4/4, prognose-host-1219 20/20, fahrer-echt-r09-1219 9/9,
k436-gemeldet-nur-doppelschicht 3/3, c2-garde-hotes-1219 9/9.

Rouges, aucun dû à la chaîne :
- `c2-cles-2bis` 175/176 : `perf-huelle-ohne-pont-1219.md` comptée c2 parce que tous les commits de l'arbre jetable sont COMPTE2
  (artefact connu, index-chaine-e §5 / -g §4). Les 80 clés de LECTEUR = compteur 80 (union vérifiée).
- `r58-fg-echt` 7/8 : « aucun fichier de src n'importe fgEcht.js » — **contradiction interne au lot I167** : 8/8 sur tête + branche,
  7/8 dès que `i167c-03` (hôte FgEcht, du même lot) est posé → **BESOIN c2 (I167)** : adapter ce `it` à l'état patché (drapeau STRENG).
- **NON PROUVÉ** (le banc lève la garde de paie, chargement transitif) : `erfunden-experte-1219` 2/3 (identique sur la tête NUE et sur
  tête + i154o-01 → préexistant), `rechte-matrix-1215` (planspiel1215, aucun test exécuté). Non relancés sans surveillant.

## 5. Ce qui a changé dans les outils

- `index.mjs` : `TETES.n` = f6a860c6f8 (`nf` = ed033a29a9) ; 27 entrées (ordre 182…207), dont `i163j-03b` (ce dossier).
- `chaine.mjs` : BRANCHES complétée (ordre du §2) ; `zweiBisVereinen` (résolution mécanique et stricte de c2-cles-2bis : tout bloc
  autre que des lignes LECTEUR ou la ligne du compteur laisse le conflit) ; branche absente → notée, pas d'arrêt.
- `INDEX-BESOINS-C1.md` régénéré par `index.mjs --ecrire`.

## 6. La tête a bougé PENDANT le lot : f6a860c6f8 → **d3e69bbf24** (vu à 10:04 UTC)

d3e69bbf24 (« registre régénéré après les PRÊT du compte 2 ») contient déjà **26 des 37 branches** de §1 (dont i161b-1219d,
regles-ecran-1219b, paie-name-i, wache-transitif, i166e, vsk-a, heute-zuerst via i161g-1219c, garde-hotes, garde-ausfuehrung-ma,
bancs-sans-paie **-a**) et l'index -1219g. Cette branche -1219h : merge-tree **0 conflit** sur d3e69bbf24.
Le §3/§4 reste la preuve sur f6a860c6f8 (tête du brief). Mesure rapide sur d3e69bbf24 (merge-tree, `apply --check`, sous wache, 0 paie) :

| reste HORS de d3e69bbf24 | merge-tree sur d3e69bbf24 |
|---|---|
| bancs-sans-paie **-b, -c, -d** | conflits sur leurs bancs (arbeit11 ; bildschirme-1219, messen ; voreinstellung-1219, zeit) — la tête a posé ses propres versions sans paie (RECETTE paie-garde-refus, C 1219c) → à revoir par c2 : probablement SANS OBJET |
| bancs-sans-paie **-e** | 0 conflit |
| rouges-droits-1219 (I146f) | conflit `prognoseEcht.js` (renommage PROFILE→LEITUNG) |
| vsk-r45-r58-1219 (I167c/d/e) | conflits 2bis, `pilot/plan.js`, … → à rebaser |
| heute-zuerst-reste-1219 (I169/b) | conflits ARCHITEKTUR-16.md, banc architektur (la tête a tranché n°5 autrement) |
| I170 : corrige-delta-n, 403-relance-n2-1219c, wochen-ordnung-1219c, langsam-geteilt | conflits (à refaire, §1) |

Patchs `besoins/` sur d3e69bbf24 — **s'appliquent** : i146e-k436, i146f-rm, i146g-506322, **i154n-01**, **i161b-01**, i161g-hz-01,
i161g-mz-01, i163i-01, i163j-01/02/04/05, i165-03, i166e-banc-01, i167c-01/03, i169-0102, i169b-02. **Déjà dedans** : i160j-02.
**Conflit** : i154o-01, i160j-01, i160k-eg-01, i163j-03 et i163j-03b, i166e-01, i169-02, i169b-01 (+ les 4 d'I170). Les commits
de la tête 0b9b88213a (sicht-1218, filtre RECETTE), 44dfc51f47 (lot6 : union PAIE) et 220bc60eb6/baa4c4a4e5 (I166e) laissent penser
à des équivalents déjà posés : **à trancher sur d3e69bbf24 par le lot d'index suivant** (`index.mjs` : ajouter la tête, relancer
`chaine.mjs <wt> d3e69bbf24`).
