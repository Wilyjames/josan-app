# index-chaine-e — lot I130e C2-INDEX-BESOINS-5 (compte 2, 19.12.2026)

Tri de tous les patchs C1 du matin. La tête de `reprise/pose-1218-n-essai` a bougé six fois pendant le lot :
3d0981f0ad → bb612c980c → abc41f0566 → a75a845981 → **643d9432fd** (dernière, `git ls-remote` à 07:35Z).
C1 a posé pendant le lot : i154f, i154h (sa variante), i150e-01, eg-03, sk-06/sk-07 (ERFUNDEN-1219), I164 00-05.
Arbres jetables (worktree détaché du scratchpad), jamais poussés. Chaque banc lancé seul, `--maxWorkers=1`, en TZ=UTC et en
TZ=Europe/Berlin ; grep `failed|skipped|:: *$` vide sur les verts. Aucun fichier de paie ouvert.

## 1. Tableau de tri (état sur 643d9432fd)

| patch | décision | ordre / dépendance | preuve |
|---|---|---|---|
| I149c/01 plan-ergebnis-echt | **DÉJÀ DEDANS** (équivalent C1) | — | plan.js porte la clé (QUELLEN 19.12, `sieht: LEITUNG` au lieu de PLAN) ; conflit sur cette seule ligne |
| I154c anschluss-lesen | **SANS OBJET** | — | anschluss-lesen-1217 19/19 sur la tête nue (C1 cf79b2922d « Porte Vertretung ») ; rouge 18/19 sur 3d0981f0ad |
| I158b ergebnis-1218-namen-releve | **DÉJÀ DEDANS** | — | C1 b4c4c88306 |
| I158b sprache-1219-hotfix | **DÉJÀ DEDANS** | — | `git apply -R --check` passe ; sprache-1219 10/10 |
| I150e/01 assistent-abwesend | **DÉJÀ DEDANS** | — | C1 d95023367a (sur 3d0981f0ad il échouait : fiche et banc d'I151c sortis par la fusion -s ours e08b156c42, P-44) |
| I150e/02 maplan-std | **À POSER** (git am) — puis remplacé par 02b | 30.6 | maplan-std chromium 4/4 ; seul, il rend c2-cles-2bis 147/148 (la fiche est c2 : git am garde COMPTE2) |
| I150e/02b | **À REBASER** (I163c) | remplace 02 | conflit `c2-cles-2bis-1219.test.js` l.91 sur la tête ; Plan.jsx passe |
| I154f fichen-index-lohn | **DÉJÀ DEDANS** | — | C1 e13e9048b1 (tel quel) |
| I154h manifest-lohn | **DÉJÀ DEDANS** (variante C1) | — | C1 50dd612fee ; messung-alles-1213 25/25 tête nue |
| I157/01, I157/02 | **À REBASER** sur la fondue | — | s'appliquent, mais importent `src/lib/maNurId1219.js`, ABSENT de la tête (la fondue a `maHeute/nurIch1219.js`) → import cassé |
| I157/02 étendu | **À VENIR** | — | non poussé : le I157/02 de toutes les branches est le même blob 3600ae7a |
| I158e/01 | **DÉJÀ DEDANS** | — | kopie-stand-null-1219 dans la liste exacte |
| I161/01 quellenband-jetzt | **À POSER** | 30.3 | s'applique ; maxalter-band 4/4 (aussi avec `ECHT_R_STRENG=1`) |
| I161b/01 | **À POSER APRÈS** `c2-seul-i161b-1219` | arbre 2 | exige quoteEcht.js de la branche ; **sa fusion est en conflit** : `c2-cles-2bis-1219.test.js` (65 vs 63 clés + 1 ligne), `fichenIndex.json` (généré) → branche à rebaser |
| I162 ecran-regeln | **À POSER** avec `--exclude fichenIndex.json` | 30.4 | puis fichenIndex par son script ; ecran-regeln-1219 4/4 |
| I163b/01 ausfuehrung-datum | **À POSER APRÈS** `c2-seul-regles-ecran-1219` | arbre 2 | exige anzeigeDatum.js (I158 09873ecc77) ; **fusion en conflit** : `aus-octet-global-1219.json` (deux listes de clés) → à rebaser ; conflits aussi sur c2-cles-2bis et V2Ausfuehrung.jsx |
| I163b/02 stunden-std | **À POSER** (git am) | 30.7, APRÈS I150e/02 (ou 02b) | stunden-std chromium 4/4 |
| n1-stand/01 | **NE PAS POSER** si 02 | — | variante sans clé de 02 |
| n1-stand/02 | **À POSER APRÈS** `c2-seul-regles-ecran-1219` | arbre 2 | exige anzeigeDatum.js (même fusion en conflit) |
| I164 00-05 | **DÉJÀ DEDANS** (643d9432fd) | — | prouvés sur a75a845981 sans la branche c2 : c1-beweis 13/13, verstehen-1219 17/17, motor 27/27, voreinstellung 6/6, ziel/reinheit 25/25, keine-paie 478/478 ; `-R --check` passe sur 643d |
| I141b/01, /02 | **DÉJÀ DEDANS** (équivalent C1) | — | speicher-r6 10/10, liste-karte-1219 9/9 tête nue |
| I141b/03 | **SANS OBJET** | — | zulaessigkeit 18/18 tête nue ; le banc a23-1219 n'est pas dans la tête |
| I155f/01 | **DÉJÀ DEDANS** | — | décision COORD ④ posée par C1 (JEDES_BUERO) ; signale-alle-1218 24/24 |
| I155f/02 | **DÉJÀ DEDANS** | — | `-R --check` passe |
| sans-kopie/01, /02 | **DÉJÀ DEDANS** (HOTFIX7) | — | kopieGesperrt / OhneKopie ; D/E/F · stadt, szenarien fermés |
| sans-kopie/03, /04, /05 | **SANS OBJET** (doublons I160b) | — | posés, F · lage / lageVoll restaient rouges : la cause était `experte()` (→ sk-07, puis C1 b46fab2caa) |

## 2. Patchs neufs de ce lot

- **eg-03** (sur 3d0981f0ad) : ergebnis-1218 ① reçoit sans-kopie-1219 (rouge 4/5 de la tête nue). **DÉJÀ DEDANS** depuis bb612c980c (C1 a774cc0da7).
- **sk-07** : V2LageVoll l.45 `experte({ kopie: q.kopie === true })` ; **sk-06** : banc sans-kopie BESOIN_C1 vidé. 7/7 ; contre-épreuves
  (OHNE_FIX, sans sk-07) rouges. **DÉJÀ DEDANS** depuis bb612c980c (ERFUNDEN-1219 b46fab2caa, même effet).
- **fp-00e** (sur bb612c980c) : fp-00 conflit avec la garde de paie C1 d'I154h dans `scripts/messung-schalter-manifest.mjs`.
  Résolu : la méthode de fp-00 (collecteur E13 : `V2_…`, `NAME` = clé dans `schalterAn(NAME)`), les valeurs de C1 (part paie figée,
  aucune paie lue). Manifeste refait par son script : 1360 Schalter, 16 ohne Fiche, 2 ohne Rückweg. messung-alles-1213 25/25.
  **À POSER** (remplace fp-00).

## 3. Anciens patchs de la chaîne devenus sans objet

fp-03, ap-05s, i151-01, fr-01c, ap-05oc, fr-05 : c2-fichen/pruefen 8/8 sur la tête nue (C1 a complété les fiches).
eg-02 : déjà dedans. a54-03 : audit54 18/18 tête nue (C1 70d19e6f12). n2-02 : C1 T4 (lageWoche.js) remplace le port ;
n2-02bc : déjà dedans.

## 4. Chaîne sur 643d9432fd (`node scripts/c2-besoins/chaine.mjs <wt> 643d9432fd`)

Arbre 1 : **0 conflit**, 24 patchs posés : ls-p1, ls-p1g, ls-p5nc, ls-p4n (3way), ls-p7, lg2-01d, gc-01, rpp-03 (3way), **fp-00e**,
fp-01, fp-02 (--exclude), fp-02p, ap-01 (3way), ap-03, rn-02e, sm-01, sm-02, af-03, a104-01, fr-04d, **i161-01, i162, i150e-02, i163b-02**.
Arbre 2 : a54-01 (3way), a54-02 posés ; **deux fusions en conflit** (non tranchées ici, code d'app) :
`c2-seul-regles-ecran-1219` → `aus-octet-global-1219.json` ; `c2-seul-i161b-1219` → `c2-cles-2bis-1219.test.js`, `fichenIndex.json`.
Fin : fichenIndex, schalterManifest, `_montagesFremd.js` refaits par leurs scripts (gardes de paie C1 dans la tête : aucune paie lue).

## 5. Bancs sur l'arbre final (tête a75a845981 + chaîne, arbre 2 @ e5d55cb325), chacun seul

UTC = Berlin : keine-paie 478/478, vertretung-pglite 24/24, wortlaut-532-stammdaten-fiche 17/17, audit12 16/16, zeit-audit13 10/10,
fristen 11/11, ergebnis-1218 6/6, erinnerung-506301 11/11, messung-alles-1213 25/25, ecran-regeln-1219 4/4, anschluss-lesen 19/19,
kern 20/20, montages-c2 8/8, huelle-ohne-pont 9/9, geteilt-mz 5/5, sans-kopie 7/7, lot6-konvergenz 10/10, maplan-std 4/4,
stunden-std 4/4, maxalter-band 4/4. Build factice (toutes les `VITE_SUPABASE_*` = https://faux.supabase.co, Berlin) : code 0,
201 fichiers, 170 assets, hôtes faux.supabase.co et bank.supabase.co (le faux du banc), 0 hôte réel.

**Deux rouges, dus à l'auteur des commits de l'arbre jetable** (les deux bancs classent une fiche « compte 2 » par l'auteur du
commit qui l'a créée ; ici tous les commits sont COMPTE2). Sur la tête nue : pruefen 8/8 et c2-cles-2bis 148/148.
- c2-fichen/pruefen 7/8 : hotfix-ecran-abwesend-1219.md et hotfix-ecran-std-1219.md (I162) comptées c2. Posées par C1 (auteur
  REPRISE, sans la mention c2) : comptées C1, vert. À noter : ces deux fiches n'ont ni Rückweg ni valeurs par défaut au format §2bis.
- c2-cles-2bis 147/148 : 4 fiches comptées c2. hotfix-ecran-* : artefact (pas de mention c2). **fix-ma-plan-std-1219 : rouge
  RÉEL** (I150e/02 est un git am : l'auteur COMPTE2 reste) → I150e/02b. **perf-huelle-ohne-pont-1219 (lg2-01d)** porte la mention
  c2 : comptée c2 si le titre du commit de pose dit « compte 2 » → C1 : ne pas écrire « compte 2 » dans ce titre.

## 6. Écart déclaré

Le premier rejeu (sur 3d0981f0ad, chaîne d'I130d) a lancé une fois en fin de chaîne `scripts/zwilling-fichen-index.mjs` et
`scripts/messung-schalter-manifest.mjs` NON patchés (I154f/I154h pas encore posés) : ces scripts lisent les fiches de paie. Je
n'ai rien affiché ni ouvert moi-même ; l'arbre était jetable. Depuis bb612c980c, les gardes de C1 sont dans la tête.

## 7. Hors lot (recensés hors index, pour le lot suivant)

I155/01, I160/datenwahl (posé par C1 53715369ef), I154j a/b/c, I158f/01-03 et ses sous-dossiers, rouges-tete-3/01, I146b,
pglite-berlin/01-02, I145c/03 (deux variantes).
