# index-chaine-g — lot I130f (compte 2, 19.12.2026) : 3 rebases + index -1219g

La tête de `reprise/pose-1218-n-essai` a bougé pendant le lot : 1277b8f70f → 4a74b6a282 → 7f29601cca → **ed033a29a9**.
La tête contient déjà `reprise/c2-seul-reinheit-r25-1219` (912973fd03, I161g) et l'index -1219f (94a7872c7b) : rien à récupérer.
Gardes de paie C1 vérifiées sur chaque tête (NIE_LESEN dans zwilling-fichen-index.mjs, PAIE_PFAD dans
messung-schalter-manifest.mjs). Arbres jetables (worktrees détachés du scratchpad). Chaque banc seul, `--maxWorkers=1`,
TZ=UTC et TZ=Europe/Berlin, grep `failed|skipped|:: *$` vide sur les verts. Aucun fichier de paie ouvert.

## 1. Branches livrées (merge-tree 0 conflit sur leur tête, auteurs COMPTE2)

| branche | sha | tête | contenu |
|---|---|---|---|
| `reprise/c2-seul-i161b-1219d` | 2fc3c7d024 | ed033a29a9 | I161b rebasé : clé `fix:v2_bestaetigt_ungelesen_1219` dans c2-cles-2bis (tête + 1 = 73), fichenIndex par script, **patch besoins/I161b/01 REFAIT** sur la Lage T4 (prop `lage` : `r = useMemo(lage == null ? null : ohneUngeleseneBestaetigung(lage))`, AUS = même objet), banc passé à `lageErgebnis`. Remplace -1219b (225282cb9a) et -1219c (04a026e38d), devenues en conflit quand la tête a bougé. |
| `reprise/c2-seul-regles-ecran-1219b` | 4c1aa2803e | 7f29601cca (0 conflit aussi sur ed033a29a9) | I158 rebasé. PilotBranche/V2Tafel = **version de la tête** (I146c 944d4625f9, `fix:datum_anzeige_1219`) : la correction SANS clé d'I158 n'est pas reprise (AUS = octet). Banc regles-ecran : les 2 clés de date à « an » + contre-épreuve AUS de chacune. `besoins/I158/V2LageVoll-stand-datum.patch` SANS OBJET (n1-stand/02 dans la tête). |
| `reprise/c2-index-besoins-1219g` | (ce commit) | ed033a29a9 | ce dossier, I150e/02c et 02d, annexe-profils/01b, chaine.mjs / index.mjs, INDEX-BESOINS-C1.md régénéré |

## 2. Tri des patchs touchés par le lot

| patch | décision | preuve |
|---|---|---|
| I161b/01 | **À POSER APRÈS** `c2-seul-i161b-1219d` | STRENG 7/7 ; recette 24, lot6 10, zeit 33, montages-c2 8, keine-paie-jsx 88 + 4 xfail (comme sans patch), lage-ergebnis-t4 17, sans-kopie 7. Sans patch : STRENG 6/7 (l'écran AN garde le faux vert) |
| I163b/01 | **DÉJÀ DEDANS** (équivalent C1 ea2ea6ad5d, RACCORD I158c, `fix:ausfuehrung_anzeige_1219`) | i158c-anzeige-1219 10/10 ; le patch entre en conflit avec ces lignes : ne pas le poser |
| n1-stand/02 | **DÉJÀ DEDANS** (SELBST côté C1) — cité, pas posé | V2LageVoll l.56 sous `fix:lage_voll_datum_1219` ; prouvé par regles-ecran (AUS → date ISO revient) |
| I150e/02, 02b, 02c, 02d | **REFUSÉ par C1 (07:45Z)** : `MaPlan.jsx` importe la paie | 02c/02d faits par I130f avant de recevoir la décision ; gardés pour mémoire, à ne pas poser |
| I163b/02 | **BLOQUÉ** : sa fiche vient d'I150e/02b (refusé) ; Stunden.jsx importe la paie | — |
| ap-01 → **ap-01b** | **À POSER** (remplace ap-01) | conflit sur `docs/schalter/konto-name-leer-hinweis.md` seul (la tête a retiré la ligne Rückweg doublée) ; 01b : pruefen --alle --check --offen 71 fiches / 0 Mängel, pruefen 8/8 |
| I162 | **DÉJÀ DEDANS** (C1 42096e8a0b RACCORD I162) | ecran-regeln-1219 4/4 tête nue |

## 3. Chaîne sur ed033a29a9 puis **f6a860c6f8** (`node scripts/c2-besoins/chaine.mjs <wt> <tête>`) — 0 conflit sur les deux

Arbre 1 : 21 patchs posés (ls-p1, ls-p1g, ls-p5nc, ls-p4n 3way, ls-p7, lg2-01d, gc-01, rpp-03 3way, fp-00e, fp-01, fp-02,
fp-02p, **ap-01b**, ap-03, rn-02e, sm-01, sm-02, af-03, a104-01, fr-04d, i161-01). Arbre 2 : a54-01 (3way), a54-02 ;
fusions `c2-seul-regles-ecran-1219b` et `c2-seul-i161b-1219d` ; puis **i161b-01** posé (i150e-02d et i163b-02 retirés de la chaîne après le refus C1). Fin : fichenIndex,
schalterManifest, `_montagesFremd.js` refaits par leurs scripts. (Même résultat sur 7f29601cca avec -1219c.)

## 4. Bancs sur l'arbre final (ed033a29a9 + chaîne), UTC = Berlin

Verts : I161b STRENG 7/7, keine-paie, keine-paie-jsx, c2-fichen/pruefen 8/8, vertretung-pglite, wortlaut-532-stammdaten-fiche,
audit12, zeit-audit13, erinnerung-506301, messung-alles-1213, ecran-regeln-1219 4/4, anschluss-lesen, kern, montages-c2 8/8,
huelle-ohne-pont, geteilt-mz, sans-kopie 7/7, lot6-konvergenz 10/10, maxalter-band, recette 24/24, zeit 33/33,
regles-ecran 10/10.

Deux rouges, **aucun dû au lot** :
- `ergebnis-1218` 5/6 (« aucun fichier hors de ergebnis/ n'importe l'écran », 10 au lieu de 6) : **rouge aussi sur la tête nue
  ed033a29a9** → BESOIN C1 (liste exacte à mettre à jour).
- `c2-cles-2bis` 163/164 : `perf-huelle-ohne-pont-1219.md` (lg2-01d) comptée c2 parce que tous les commits de l'arbre
  jetable sont COMPTE2 (artefact déjà décrit dans index-chaine-e §5) ; ne pas écrire « compte 2 » dans le titre du commit de pose.

## 5. Signalé, non tranché ici
- `aus-octet-global-1219` : 6/11 rouge sur les têtes nues 4a74b6a282 (référence remise par C1 18c9bbc916, ordre COORD
  « une seule référence, TERRAIN à la fin »). Les branches de ce lot ne changent aucun code d'app → rien régénéré.
- c2-cles-2bis et fichenIndex conflictent à chaque nouvelle clé de la tête (une ligne de compteur ; un fichier généré) :
  compteur = tête + clés du lot ; fichenIndex = son script.

## 6. Surveillant de paie (COORD 08:08Z / 09:05Z) — bancs rejoués sous `node --import paie-garde.wache.mjs`

Les bancs des §3-4 avaient d'abord tourné SANS surveillant (consigne lue en fin de lot). Rejoués sur l'arbre final, sous
`paie-garde.wache.mjs` (copié de `origin/reprise/c-paie-scripts-1219`), UTC = Berlin :
- **verts** : c2-fichen/pruefen 8/8, recette 24/24, montages-c2 8/8, keine-paie-jsx 88 + 4 xfail ; c2-cles-2bis 163/164
  (l'artefact perf-huelle-ohne-pont du §4) ; « [wache] … 0 paie ».
- **NON PROUVÉ** (le surveillant lève en chargeant l'app : exécution transitive de la paie) : bestaetigt-ungelesen-1219 (I161b,
  `lohnKontoProfile.js`), regles-ecran-1219 (`lohn.js`, bundle Chromium), lot6-konvergenz-1218 (`lohnKontoProfile.js`),
  sans-kopie-1219 (`lohn.js`). Pas relancés sans surveillant.
- **zeit.test.js 32/33 sous surveillant** : « AUS = l'app identique : hors src/modules/v2… » LIT `LohnAusgleichHinweis.jsx`
  (lecture directe par le parcours de src) → **BESOIN C1** (banc de la tête : PAIE_NAME avant lecture).

## 7. Ordre de pose du jour (tête f6a860c6f8, `git ls-remote` 09:3xZ ; merge-tree par branche)

Ordre proposé : d'abord les branches sans conflit, puis celles qui ne conflictent que sur `fichenIndex.json` (généré : son
script), puis celles qui touchent la ligne de compteur de `c2-cles-2bis` (union des lignes LECTEUR, compteur = tête + clés
ajoutées). Plusieurs branches ont avancé depuis les shas donnés par COORD (vsk-a 9c786ef9f6 → 6868796b28,
wochen-ordnung-1219c 83237f21c9 → 6a7d672e26, constats-repli-1219-d d41a73ecbd → 875a9075fe, prevision-glossaire-1219b
a2fd8eddbf → bbafdb85fb) : le tableau donne le sha `ls-remote`.

| branche | sha | statut sur f6a860c6f8 |
|---|---|---|
| `reprise/c2-seul-pilot-kopie-wort-1219-c` | c824bdb87d | à poser |
| `reprise/c2-seul-moteurs-1216-prod-1219-c` | 40bb5275f8 | à poser |
| `reprise/c2-seul-zwilling-echt-zugang-1219` | e039ae6e3a | à poser (conflit : fichenIndex.json ) |
| `reprise/c2-seul-vsk-a-1219` | 6868796b28 | à poser |
| `reprise/c2-seul-vsk-b-1219` | 6250b803a7 | à poser |
| `reprise/c2-seul-r25-r44-echt-1219b` | 761d4f3d81 | à poser (conflit : c2-cles-2bis-1219.test.js fichenIndex.json ) |
| `reprise/c2-seul-buehne-kern-1219` | 20f62b28ad | à poser |
| `reprise/c2-seul-paie-bancs-1219` | a0e9754af6 | à poser |
| `reprise/c2-seul-r33-echt-1219c` | de6cee301c | à poser |
| `reprise/c2-besoins-i160h-1219` | b538bce972 | à poser |
| `reprise/c2-besoins-i164c-1219` | 19e2461c4a | à poser (conflit : fichenIndex.json ) |
| `reprise/c2-seul-repli-22-1219b` | 8a435fb521 | à poser (conflit : c2-cles-2bis-1219.test.js fichenIndex.json ) |
| `reprise/c2-seul-wochen-ordnung-1219c` | 6a7d672e26 | à poser (conflit : c2-cles-2bis-1219.test.js fichenIndex.json ) |
| `reprise/c2-seul-constats-repli-1219-d` | 875a9075fe | à poser |
| `reprise/c2-seul-datenwahl-repli-1219c` | 59db07c5ae | à poser |
| `reprise/c2-seul-prevision-glossaire-1219b` | bbafdb85fb | à poser |
| `reprise/c2-besoins-i148j-1219` | d0e191c1c4 | à poser |
| `reprise/c2-besoins-i166c-1219` | c30181c0bb | à poser |
| `reprise/c2-seul-i161b-1219d` | 2fc3c7d024 | à poser |
| `reprise/c2-seul-regles-ecran-1219b` | 4c1aa2803e | à poser |
| `reprise/c2-index-besoins-1219g` | b829537a7d | à poser |

**Caduques (ne pas poser)** : `c2-seul-allumage-21-paie-1219`, les `-b` d'I148, `c2-seul-i161f-1219` (006b40d5c0),
`c2-seul-i161g2-1219` ; `c2-seul-i161b-1219` / `-1219b` / `-1219c` (remplacées par `-1219d`) ; `c2-seul-regles-ecran-1219`
(remplacée par `-1219b`) ; `c2-index-besoins-1219f` (remplacé par `-1219g`). Refusés : I146d 229583a884 (doublon réglé par
V2-RACCORD b3ccc7f817), I150e/02 · 02b · 02c · 02d. Non refaits ici (I163/I164b) : wochen-ordnung, constats-repli, repli-22.
