# A-POSER-TETE — tout ce qui reste à poser du compte 2 (I145c, 19.12.2026)

Source : docs/plan-1217/compte2/PRETS.md (bus) depuis 2026-12-19 00:00. Pour chaque branche, la **dernière** ligne qui la nomme
fait foi. Mesure faite sur **pose-1218-n-essai @286ad596a3** : `git cherry` (patch-id) et `merge-base --is-ancestor`.
Essai à blanc local (non poussé), pile `essai-a-poser` @a4a0fbed6f : 32 commits sur 286ad596a3 (30 de branches et les 2 patchs I145c).
Bancs : `--maxWorkers=1`, fichier seul, TZ=UTC et Europe/Berlin.

## ⟳ ÉTAT COURANT (I145d, gardien) — tête **94624ae905** — cette section fait foi ; les sections A/B/C plus bas = relevé du 286ad596a3

Essai à blanc `essai-a-poser` @99d783d88f : 16 branches propres + I145c/00 (33 commits). keine-paie, architektur ×2 verts ; registres 0/0 ;
build factice EXIT 0 (168 assets, 0 hôte réel) ; bancs des lots 68/72 (UTC + Berlin) — rouges : paie-garde 4/5 (BESOIN C1 woche.js),
audit06 16/17 (préexistant tête).

### À POSER, dans l'ordre (0 conflit)

| ordre | branche | sha | verdict |
|---|---|---|---|
| 1 | c2-int-langue-1219 | 9b2f94d255 | À POSER |
| 2 | c2-int-paie-garde-1219 | 8933ca7705 | À POSER (banc 4/5 : BESOIN C1) |
| 3 | c2-int-bancs-paie-coupe-1219 | ef2659d5cc | À POSER (mutation + einmal-pur compris, 4 commits) |
| 4 | c2-seul-appelants-a-1219b | e30ef5b986 | À POSER + besoins/appelants-a/01 |
| 5 | c2-seul-nach-vollstaendig-1219 | 7d164d1d18 | À POSER |
| 6 | c2-int-relecture-c2-ecrans-c-1219 | 3828a7a653 | À POSER (a → b → c, 7 commits) |
| 7 | c2-int-paie-jsx-1219 | 707a32b281 | À POSER |
| 8 | c2-int-solveur-reprise-1219-tete2 | f6c803fcf1 | À POSER |
| 9 | c2-seul-migrations-aller-retour-1219 | 9511036936 | À POSER |
| 10 | c2-seul-403-relance-n2-1219b-tete | 735326ab77 | À POSER (inscrite par I148 05:00 ; bancs I145d sur d3a0217aac : erschoepft 3/3, lektion-libelle 3/3, voreinstellung 12/12, c2-403-scan 11/11, keine-paie 467, UTC + Berlin) |
| 11 | c2-seul-population-porte-1219 | a2a2e4370d | À POSER (I149 (4)) |
| 12 | c2-seul-recette-an-1219b | eb0ae112e9 | À POSER (I149 (2), 6 commits) |
| 13 | c2-seul-warum-liste-karte-1219-tete | d0101de91a | À POSER (I148) |
| 14 | c2-seul-pglite-berlin-1219 | 490972f2b7 | À POSER (I148 : passe tel quel) |
| 15 | c2-seul-sur-tete-1219b | 202b0b3851 | À POSER (I148, I148-SEUL-SUR-TETE.md) |
| 16 | c2-seul-paie-porte-1219b | 29bc1c7936 | À POSER EN DERNIER (I149 ; après A61) |
| + | besoins/I145c/00-signalplan-un-git-log.patch | — | **URGENT** : sur 94624ae905 nue, c2-cles-2bis dépasse le délai de 20 s en UTC (1 rouge, 20,6 s) ; avec 00 : 135/135 UTC + Berlin |

### À REBASER (conflit sur la tête nue, propriétaire)

| branche | sha | conflit | état du banc sur la tête nue | propriétaire |
|---|---|---|---|---|
| c2-int-banc-croise-b-1219-tete | b9b6b945b1 | reelWelt.js (6d76f35529 ziel-haus) contre 96d7796d6a fix:rollen_recht lot 2 : union = `suche(…)` ET `darf: betraegeDarf` ; + fichenIndex | — | I138b |
| c2-int-pilot-liste-1219-tete | 7036d07581 | plan.js + pilot-173-174 contre #220 final 57ba54048d | pilot-173-174 16/17 | I149 |
| c2-seul-ma-optionen-1219b | 17e2587fd4 | ma-optionen-1219.test.jsx | ma-optionen 10/11 | I149 |
| c2-seul-aus-octet-global-1219-essai | 3e8272d8cf | aus-octet-global json + test (e43327a4f1 posé, fusion 259) | aus-octet-global 3/8 | I132 |
| c2-seul-rouges-anciens-1219 | eff6bcbc22 | inverse-reel-1219 (réépinglé par C1 2c46d0fcc3) → retirer cette partie, garder zugang-chromium / praefixliste | inverse-reel 20/20 (déjà vert) | I155 |

Quand banc-croise-b (avec ziel-haus) sera posé : appliquer besoins/I145c/01 (ziel_haus dans la liste, 61 clés).

### DÉJÀ DEDANS depuis 286ad596a3
c2-int-signalplan-cles-1219-tete-0f (fusion 257), c2-seul-sicht-ma-tete-1219 (fusion 256), c2-seul-aus-octet-global-1219-tete (fusion 259),
chaîne pilot -f5 + pilot-fiches (#220 final 57ba54048d).

### Patchs besoins (apply --check sur la pile 99d783d88f)
appelants-a/01 OK · I151/01 OK · maxalter-band/01 OK · I145c/00 OK · **I145c/02-zugang-rouges-01-tete.patch** (rebase de zugang-rouges/01 par I145d,
I137 archivée) OK — la partie V2Krise.jsx est SANS OBJET (Chromium zugang-c1 9/9 sur la tête SANS la feuille dans V2Krise) ; reste à vider
GEMELDET_KRISE (la liste tolérée devient stricte) : zugang-c1-1219-chromium 9/9 UTC + Berlin. I151b/01 : seulement avec les migrations 506300/506301.

## A. À POSER — dans cet ordre (essai à blanc : 0 conflit dans cet ordre)

| ordre | branche | sha | commits pris | verdict | bancs (UTC + Berlin) |
|---|---|---|---|---|---|
| 1 | c2-int-langue-1219 | 9b2f94d255 | 1 | À POSER | pruefen (langue) 12/12 |
| 2 | c2-int-paie-garde-1219 | 8933ca7705 | 1 | À POSER, **banc rouge connu** | paie-garde-graphe **4/5** : 4 tests du compte 1 de la tête importent src/lib/woche.js en direct → BESOIN C1 (garde non assouplie) |
| 3 | c2-int-bancs-paie-coupe-1219 | ef2659d5cc | 4 (mutation-bancs 19e4b79c04 + einmal-pur 471fae5c0a, d01a9746c8 compris) | À POSER | 13 bancs verts ; audit06-1219 16/17 = **déjà rouge sur la tête nue** |
| 4 | c2-seul-appelants-a-1219b | e30ef5b986 | 1 | À POSER + patch appelants-a/01 | rahmen-leser-a5 vert |
| 5 | c2-seul-nach-vollstaendig-1219 | 7d164d1d18 | 1 | À POSER (nach-tete/01 : déjà couvert, voir C) | vertretung-pglite 24/24 |
| 6 | c2-int-relecture-c2-ecrans-c-1219 | 3828a7a653 | 7 (a 3574b35f5f → b f0742cb453 → c, empilées) | À POSER | bancs relecture-c2-ecrans verts |
| 7 | c2-int-paie-jsx-1219 | 707a32b281 | 3 | À POSER | verts |
| 8 | c2-int-solveur-reprise-1219-tete2 | f6c803fcf1 | 1 | À POSER (REMPLACE 587b637081, ac84b42b1b) | docs seuls |
| 9 | c2-int-banc-croise-b-1219-tete | b9b6b945b1 | 5 (ziel-haus-tete eec009d603 compris ; REMPLACE c2-seul-ziel-haus 51f661bda0) | À POSER | verts |
| 10 | c2-seul-migrations-aller-retour-1219 | 9511036936 | 1 | À POSER (pointe actuelle 7c628ec2f3 non inscrite dans PRETS) | banc migrations vert |
| 11 | c2-seul-sicht-ma-tete-1219 | a6581158e4 | 1 | À POSER | vert |
| 12 | c2-int-signalplan-cles-1219-tete-0f | 2e0c1e36ce | 3 | À POSER **+ patchs I145c 00 puis 01** | c2-cles-2bis 137/137 avec 00 + 01 ; sans 01, rouge dès que ziel-haus (9) est posé, comme prévu |
| 13 | c2-seul-403-relance-n2-1219b-tete | 735326ab77 | 1 | À POSER, **à la place de** 5c6445887d (en conflit sur scan.mjs) ; -tete non inscrite dans PRETS | c2-403-scan vert |

Pile complète (1–13 + I145c 00/01) : keine-paie vert, architektur (befehle, 16-1-2) vert, registres `--pruefen` 0/0,
build factice EXIT 0 (168 assets, 0 hôte réel). pruefen `--check` : 16 fiches c2 avec manques sur 83 (19 sur la tête nue), donc rouge comme sur la tête.
Total des bancs du lot : 72 verts sur 78 (UTC + Berlin) avant les patchs I145c. Les 6 rouges : c2-cles-2bis (réglé par 01), paie-garde, audit06 (préexistant).

## B. NE PAS POSER, avec la raison

| branche | sha | verdict | propriétaire |
|---|---|---|---|
| c2-seul-epingles-1219 | 63cd7c2ead | **CONFLIT** montages-c2-1219.test.jsx (le banc est encore rouge 7/8 sur la tête) → à rebaser sur la tête | I107 |
| c2-int-pilot-liste-1219-f5 | 988456ad9d | **CONFLIT** pilot/plan.js (b1744d54e9) : la chaîne pilot est dans la tête par dossier-a61 → à rebaser ; pilot-173-174 encore rouge 16/17 sur la tête | I142 |
| c2-seul-rouges-tete-3-1219b | 870995f19e | **CONFLIT** rahmen-audit08-1219.test.js (le banc est déjà vert 10/10 sur la tête) → retirer cette partie, garder les gardes audit-18-20 / audit06 | I141 |
| c2-seul-rahmen-audit08-1219 | 438332cb79 | SANS OBJET : rahmen-audit08 10/10 sur la tête nue (conflit si posée) | I133 |
| c2-seul-zeit-hotes-1219 (et -tete 9a4aa7a92e) | b9a65e5d69 | SANS OBJET : zeit.test 33/33 sur la tête nue (conflit si posée) | I140 |
| c2-seul-403-relance-n2-1219b | 5c6445887d | REMPLACÉE PAR -tete 735326ab77 (A13) | I134 |
| c2-seul-audit-10-4-1219b | 102cf1cfe6 | DÉJÀ DEDANS : la base 4cf7d4cb31 est dans la tête ; ses 2 commits ne régénèrent que des registres (vides) | I112 |
| c2-seul-warum-liste-karte-1219 | ae0b1acbc7 | retirée jusqu'au correctif I148 (PRETS l.404) | I107/I148 |
| c2-seul-ma-optionen-maxalter-1219 | ac14b73ca9 | RETENUE (PRETS l.374/384) ; 1219b 0c15e1e4ba non inscrite | I107 |
| c2-seul-einmal-1219 | d4a4da78dc | REMPLACÉE PAR c2-int-einmal-pur (PRETS l.409), dans A3 | I129 |
| c2-seul-recette-an-1219 / -1219b, c2-seul-paie-porte-1219 / -1219b | b1a5d44730 / b0c9bbfc60, 842f15494e / 2fcbeb26f3 | à porter sur la tête (I149, -b non inscrites) ; paie-porte APRÈS A61 + BESOIN kern.test | I149 |
| c2-seul-aus-octet-global-1219-tete | e43327a4f1 | 8d00abc3d1 DÉJÀ DEDANS ; -tete non inscrite | I132 |
| c2-seul-allumage-*, c2-seul-preuves-n, c2-train-essai | — | DOCS-BANC / INFO (ne se posent pas) | — |
| c2-int-audit-reste-*, -ecran-choix, -maquette, -zwei-tabs-99, -fristen-fragil-1219b, pilot -99/-1219, signalplan f56f/-tete | — | DÉJÀ DEDANS ou REMPLACÉES (ORDRE-POSE-INTEGRATION §I145) | — |

Toutes les autres c2-int-* / c2-seul-* sont des ancêtres de 286ad596a3, ou entièrement dedans par patch-id (`git cherry`) : **DÉJÀ DEDANS**.

## C. Patchs besoins à appliquer par C1 (`git apply --check` sur la pile A)

| patch | où | apply --check | note |
|---|---|---|---|
| besoins/appelants-a/01-assistent-rahmen.patch | c2-seul-appelants-a-1219b | **OK** | avec A4 |
| besoins/I151/01-fiches-c1.patch | c2-seul-fiches-pruefen-1219 | **OK** | fiches du compte 1 |
| besoins/integration/maxalter-band/01-tete-5943522338.patch | bus | **OK** | maxalter-band 4/4 (rouge 3/4 sur la pile sans le patch) |
| besoins/I145c/00-signalplan-un-git-log.patch | bus | **OK** | c2-cles-2bis : un seul git log (sinon délai de 20 s dépassé) |
| besoins/I145c/01-signalplan-apres-ziel-haus.patch | bus | **OK** (après 00) | ziel_haus entre dans la liste (61 clés) |
| besoins/I151b/01-nach-506300-506301-sur-tete.patch | c2-seul-migrations-aller-retour-1219 | OK, **mais** vertretung-pglite devient rouge (530 migrations ≠ 532 listées) | n'appliquer qu'AVEC les migrations 506300/506301 (rouges-n2-neufs/02, audit-final-reste/04) |
| besoins/nach-tete/01 et 01b | c2-besoins-audit-final-1219 | KO | **DÉJÀ COUVERT** : 20261219540000 est dans NACH de la tête ; vertretung-pglite 24/24 sans le patch |
| besoins/rouges-pose-n/01-maxalter-band-quellenband-100.patch | c2-seul-rouges-pose-n-1219b | KO | REMPLACÉ PAR maxalter-band/01 (même ligne) |
| besoins/zugang-rouges/01-V2Krise-ZugangC1Stil.patch | c2-seul-zugang-c1-1219b | **KO** (V2Krise.jsx a changé) | à rebaser sur la tête : I137 |
