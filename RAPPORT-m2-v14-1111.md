# RAPPORT M2.v14 — preuves des parcours 066–070 (poste n°33–42, chef : M2.chef-preuves)

Branche `m2/v14-1111`, partie de la candidate du train 30 `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (= arbre fondu jugé). Aucun fichier de l'app touché. Jeu : 11.11.2026, ~03:57Z–04:10Z.

## Fait
- Lu : CONSIGNE-PREUVES-1111, PROTOCOLE, AGENTS-1111, les 5 rapports de parcours, groupe-1 à 7, REPRISE §4/§6, DECISIONS-1111.
- Liste des 36 fautes des parcours 066–070 et, pour chacune, son correctif (`git log --all --grep`, `git merge-base --is-ancestor <hash> 2a8b95bc09`).
- Tous les bancs `.rouge` des 5 parcours copiés sans changement (chemins d'import seuls) dans `src/__tests__/preuves-1111/`, joués SEULS sur l'arbre fondu ; chaque banc dont le correctif n'est pas fondu est rejoué en worktree détaché sur la branche qui le porte.
- Détail par faute : `docs/PREUVES-1111/066.md` … `070.md`.
- Cas à part P070-01 = P100-06 : RENDU « FAUTE P070-01 » envoyé à A.l-horsligne (copie A), id `20261111T040557Z-M2_v14-A_l-horsligne-678f`.

## Tableau de compte (arbre fondu @2a8b95bc09, train 30)

| parcours | fautes | dites corrigées | PROUVÉES | ROUVERTES | PAS DANS CE TRAIN | SANS BANC (banc écrit) | ouvertes | décisions |
|---|---|---|---|---|---|---|---|---|
| 066 | 3 | 3 | 1 (F3) | 0 | 2 (F1, F2) | 0 | 0 | 0 |
| 067 | 6 | 5 | 0 | 0 | 5 (P067-1…5) | 0 | 0 | 1 (P067-6 refusée, REPRISE §6) |
| 068 | 5 | 0 | 0 | 0 | 0 | 0 | 5 | 0 |
| 069 | 11 | 10 | 1 (P069-04) | 0 | 9 (01, 02, 03, 06, 07, 08, 09, 10, 11) | 0 | 1 (P069-05) | 0 |
| 070 | 11 | 10 | 3 (P070-01, 04, 09) | 0 | 7 (03, 05, 06, 07, 08, 10, 11) | 0 | 0 | 1 (P070-02, n° 31) |
| **total** | **36** | **28** | **5** | **0** | **23** | **0** | **6** | **2** |

Ce que cela dit : sur 28 fautes « dites corrigées », **5 seulement sont dans le train 30**. Les 23 autres sont corrigées sur des branches PAS encore fondues ; leurs bancs y sont tous verts (voir ci-dessous). Aucune correction n'est fausse : 0 rouverte.

Où sont les 23 :
- dans `a/train-31-assemblage-1111` @bb5dde618c (12) : 066-F1, 066-F2, P069-01, 02, 06, 07, 08, 09, P070-03, 05, 07, 11 (+ la part rev-smart de P067-3) ;
- `a/rev-dispoteam-1111` + `a/u-app1-1111` (App.jsx : c82f0b0a41, 8ea65d97cf) : P067-1…5 — P067-2 et P067-3 ont besoin des DEUX ;
- `a/u-app1-1111` / Lot C (f103c67cd0, bc80105a44) : P070-06, P070-08, part App.jsx de P070-10 ;
- `a/rev-unterkunft-1111` : P069-03, P069-10 ; `a/corr-verwaltung-1111` : P069-11 ;
- `a/l-horsligne-1111` (7d72ceb85a) : l'élargissement P100-06 de P070-01.

Réserves, dites telles quelles :
- **P070-01** : PROUVÉE pour le cas du parcours 070 (`onLine === false` : banc 0, écran VERT). L'élargissement de A.l-horsligne (réseau dit « en ligne » mais injoignable ; pas de Worker) est ROUGE sur l'arbre fondu (code 1, 5 / 8) et VERT sur sa branche (0, 8/8) : PAS DANS CE TRAIN. La part texte (`chunkFehlerArt`) du banc P100-06 est rouge partout (elle suit P070-05 / A.l-perf).
- **066-F3** : prouvée par le banc du correctif (dans l'arbre fondu, code 0) ; le banc du parcours ne peut pas verdir (il passe lui-même l'ancienne forme).
- **P070-03** : le banc d'origine ne tourne plus (la table a changé de fichier) ; jugé par le banc du correctif. Le schirm P070-03 donne un faux rouge (son filtre attrape « AUFGABEN (SMART) », le nom voulu).
- **P070-10** : part lib prouvée ; part App.jsx pas dans ce train.
- **068** : rien n'est dit corrigé ; 068-F4 se fermera avec le wagon de P098-5 (85cd730212, banc vert sur a/l-p098-1111).
- **P069-02** : le banc prouve la porte client ; la pose de la migration 20261111318000 (décision n° 30) n'est pas jugée ici.

## Bancs joués (commande : `TZ=Europe/Berlin npx vitest run src/__tests__/preuves-1111/<banc>`, seul ; code nu sur l'arbre fondu → sur la branche du correctif)

| banc | arbre fondu @2a8b95bc09 | branche du correctif |
|---|---|---|
| p066-deckung-pflicht-ohne-datei.rouge.test.js | 1 | 0 (train-31-assemblage @bb5dde618c) |
| p066-pflicht-karte-nennt-dokument.rouge.test.js | 1 | 0 (train-31-assemblage) |
| p066-kompass-nicht-planbar-ohne-namen.rouge.test.js | 1 (témoin, ne peut pas verdir) | — |
| src/__tests__/rev-koordination-1111/f3-nicht-planbar-nennt-die-person.test.jsx (banc du correctif 066-F3) | **0** | — |
| p067-dm-zurueckgenommen-vorschau.rouge.test.js | 1 | 0 (rev-dispoteam @4a4332ba01 ; u-app1 @8ea65d97cf) |
| p067-gf-team-browser.rouge.test.js (navigateur) | 1 (5 rouges / 6) | 1 sur rev-dispoteam seul (P067-2, 3 rouges) ; **0 (6/6) sur u-app1 @8ea65d97cf** |
| p067-demo-tausch-im-richtigen-speicher.rouge.test.js | 1 (P067-6 refusée) | — |
| p068-datev-pnr-kein-loeschdialog.rouge.test.js | 1 | 0 (l-p098 @f77f00f1d7) |
| p068-doku-schwellen-ganze-tage.rouge.test.js | 1 | — |
| p068-lohn-akteur-name.rouge.test.js | 1 | 1 (m1/c-lohn1 @de1bab0059) |
| p068-kosten-tausender.rouge.test.js (navigateur) | non joué | 1 non probant (rev-statistik @347b404703 : build de la sonde en échec) |
| p068-azk-ungueltig.rouge.test.js (navigateur) | non joué (faute ouverte, aucun commit) | — |
| p069-effizienz-bestand-berlin.rouge.test.js | 1 | 0 (train-31-assemblage) |
| p069-fuehrerschein-gf-recht.rouge.test.js | 1 | 0 (train-31-assemblage) |
| p069-unterkunft-vertrag-verkehrt.rouge.test.js | 1 | 0 (rev-unterkunft @37d6294bc6) |
| p069-fg-neue-fahrt-datum.rouge.test.jsx | **0** | 1 sur le parent ed3652d85e^ |
| p069-fg-abfahrt-unmoeglich.rouge.test.js | 1 | 1 (rev-fahrgemeinschaft @0fad43a98e ; train-31-assemblage) — ouverte |
| p069-projekt-zeitraum-verkehrt.rouge.test.js | 1 | 0 (train-31-assemblage) |
| p069-preiskatalog-negativ.rouge.test.js | 1 | 0 (train-31-assemblage) |
| p069-baustellen-adresse-plz.rouge.test.js | 1 | 0 (train-31-assemblage) |
| p069-fahrzeug-zwei-tabs.rouge.test.js | 1 | 0 (train-31-assemblage) |
| p069-unterkunft-km-komma.rouge.test.jsx | 1 | 0 (rev-unterkunft) |
| p069-kunde-anlegen-rueckmeldung.rouge.test.js (navigateur) | 1 | 0 (corr-verwaltung @d629466273) |
| p070-01-neu-laden-hors-ligne.rouge.test.js | **0** | 0 (l-horsligne @8cdf54e2f6) |
| p070-01-l-horsligne-neu-laden-ohne-netzbeweis.rouge.test.js | 1 (5 / 8) | 0 (l-horsligne, 8/8) |
| p070-01-p100-06-offline-neu-laden-verliert-app-nicht.rouge.test.js | 1 (1 / 3) | 1 (l-horsligne, même test texte) |
| p070-02-link-kopieren.rouge.test.js | 1 (décision n° 31) | — |
| p070-03-verlauf-bereich-namen.rouge.test.js (origine) | 1 (ne tourne plus : « DOMAENE_LABEL introuvable ») | 1 partout |
| p070-03-rev-verlauf-bereich-namen.rouge.test.js (banc du correctif) | 1 (4 / 14) | 0 (train-31-assemblage, 14/14) |
| p070-04-konten-fehler-englisch.rouge.test.js | **0** | — |
| p070-05-hors-ligne-faux-neue-version.rouge.test.jsx | 1 | 0 (train-31-assemblage) |
| p070-09-verlauf-bezug-schluessel.rouge.test.js | **0** | — |
| p070-10-suche-unterzeilen.rouge.test.js | 1 (4 verts part lib, 1 rouge « Papierkorb ») | 1 (u-app1, même test) ; banc du Lot C `lot-c-app-1111/p070-suche-schirme.test.js` : 0 |
| p070-11-verlauf-null-plus.rouge.test.js | 1 | 0 (train-31-assemblage) |
| p070-parcours.schirm.mjs (navigateur, `node …`) | 1 : VERT 01, 04 ; ROUGE 02, 03, 05, 06, 07, 08 | train-31-assemblage `--nur 01,03,04,05,07` : 1 (VERT 01, 04, 05, 07 ; ROUGE 03 = faux rouge du filtre) · u-app1 @3d245b0d9c `--nur 06,08` : 0 (VERT) |

Fichiers d'appui copiés avec les bancs (nécessaires pour les jouer, non modifiés hors chemins) : `p067-_welt.mjs`, `p068-_lauf.js`, `p068-sonde.mjs`, `p068-*.szenario.mjs`, `p070-parcours.schirm.mjs`.

## Messages bus
- RENDU → A.l-horsligne (cc A) : `20261111T040557Z-M2_v14-A_l-horsligne-678f` (P070-01 = P100-06).
- INFO → M2.chef-preuves : « COMPTE v14 train 30 » `20261111T041021Z-M2_v14-M2_chef-preuves-95dt` ; « VERDICT P070-01 » `20261111T041129Z-M2_v14-M2_chef-preuves-cvzz`.
- AVENANT 1 pt 3, corrections vertes sur une branche SANS WAGON (REPRISE §4), signalées au propriétaire : P069-03 + P069-10 (a/rev-unterkunft-1111) → M1.r28 `20261111T041210Z-M2_v14-M1_r28-w3fc` ; P069-11 (a/corr-verwaltung-1111) → M1.r29a `20261111T041213Z-M2_v14-M1_r29a-da4u`.
- Wagons des autres « pas dans ce train » : 12 déjà dans a/train-31-assemblage-1111 ; P067-1/4/5 = wagon rev-dispoteam (d57a246b18 est ancêtre du hash vert a8927acd0e, pas encore dans l'assemblage) ; P067-2/3, P070-06/08/10-App = a/u-app1-1111 (porteur du jeton App.jsx, Lot C, fondu en dernier) ; P070-01 élargi = wagon 1 de A.l-horsligne.
- AVENANT 1 pt 1 : à partir de ce commit, plus de ligne Co-Authored-By ; les 3 commits déjà poussés ne sont pas réécrits.
- Aucune faute ROUVERTE à router. Les ouvertes (068 ×5, P069-05) appartiennent aux routeurs de M1 : non routées une 2e fois.

## POINT D'ARRÊT
Passage train 30 FINI (@2a8b95bc09), attend le train suivant.
Au prochain INFO « TRAIN n en prod @<tête> » : `git merge <tête>` (jamais rebase), `git diff --name-only 2a8b95bc09 <tête>`, puis rejouer SEULEMENT les 23 « PAS DANS CE TRAIN » (colonne « branche du correctif » ci-dessus : mêmes commandes, sur l'arbre fondu) + les trois bancs p070-01-* + 068-F4 si 85cd730212 est fondu. Pour le banc navigateur 070 : `--neu-bauen` et un `BANK_TMP` neuf. Outil de rejeu sur une branche : worktree détaché + `node_modules` en lien, les bancs copiés puis retirés.
