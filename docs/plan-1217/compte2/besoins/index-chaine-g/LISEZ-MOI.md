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
| I150e/02b | **REMPLACÉ par 02c / 02d** | pas dans la tête (ni fiche ni banc ; `apply -R --check` échoue) ; conflit c2-cles-2bis l.91 seulement |
| I150e/02c | **À POSER** (git am, puis fichenIndex par son script) si i161b-1219d n'est pas fusionnée | 7f29601cca + 02c : maplan-std 4/4, c2-cles-2bis 162/162, pruefen 8/8 |
| I150e/02d | **À POSER APRÈS** `c2-seul-i161b-1219d` (compteur 74) | 7f29601cca + i161b-1219c + 02d + I163b/02 : c2-cles-2bis 164/164, pruefen 8/8, maplan-std 4/4, stunden-std 4/4 |
| I163b/02 | **À POSER** après 02c ou 02d | stunden-std 4/4 |
| ap-01 → **ap-01b** | **À POSER** (remplace ap-01) | conflit sur `docs/schalter/konto-name-leer-hinweis.md` seul (la tête a retiré la ligne Rückweg doublée) ; 01b : pruefen --alle --check --offen 71 fiches / 0 Mängel, pruefen 8/8 |
| I162 | **DÉJÀ DEDANS** (C1 42096e8a0b RACCORD I162) | ecran-regeln-1219 4/4 tête nue |

## 3. Chaîne sur ed033a29a9 (`node scripts/c2-besoins/chaine.mjs <wt> ed033a29a9`) — 0 conflit

Arbre 1 : 21 patchs posés (ls-p1, ls-p1g, ls-p5nc, ls-p4n 3way, ls-p7, lg2-01d, gc-01, rpp-03 3way, fp-00e, fp-01, fp-02,
fp-02p, **ap-01b**, ap-03, rn-02e, sm-01, sm-02, af-03, a104-01, fr-04d, i161-01). Arbre 2 : a54-01 (3way), a54-02 ;
fusions `c2-seul-regles-ecran-1219b` et `c2-seul-i161b-1219d` ; puis **i161b-01, i150e-02d, i163b-02** posés. Fin : fichenIndex,
schalterManifest, `_montagesFremd.js` refaits par leurs scripts. (Même résultat sur 7f29601cca avec -1219c.)

## 4. Bancs sur l'arbre final (ed033a29a9 + chaîne), UTC = Berlin

Verts : I161b STRENG 7/7, keine-paie, keine-paie-jsx, c2-fichen/pruefen 8/8, vertretung-pglite, wortlaut-532-stammdaten-fiche,
audit12, zeit-audit13, erinnerung-506301, messung-alles-1213, ecran-regeln-1219 4/4, anschluss-lesen, kern, montages-c2 8/8,
huelle-ohne-pont, geteilt-mz, sans-kopie 7/7, lot6-konvergenz 10/10, maxalter-band, recette 24/24, zeit 33/33,
regles-ecran 10/10, maplan-std 4/4, stunden-std 4/4.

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
