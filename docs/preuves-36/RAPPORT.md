# Preuves navigateur du train 36 — M2.preuves-36

Lanceur : piège m2/piege-proxys-1112 @fe84f2af50 (scripts/profils-1111/lanceur-sur.sh), `env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY`, `./node_modules/.bin/vitest run`. Jamais npx. App locale seulement.
N = connexions sortantes ACCEPTÉES hors local (doit valoir 0). R = sondes refusées par le piège (Chromium → Google), comptées à part.

## Référence — base du 35, a/train35-1112 @75ab3cf2d4 (garde @6dfaaf9adb présente)
| banc | tête | résultat | N | R |
|---|---|---|---|---|
| design.scroll-ueberall | 35 @75ab3cf2d4 | VERT | 0 | 70 (lot de 4) |
| agenten-11-09-rezepte-dokumentation | 35 @75ab3cf2d4 | VERT | 0 | (lot) |
| p030-5 lupe-doppeltipp-telefon + suche-name-zuerst | 35 @75ab3cf2d4 | VERT | 0 | (lot) |
| rechte-rt-sitzung + 7 voisins (44 tests) | a/rechte-rt-session-lib-1112 @f43b9a23ed | VERT | 0 | 0 |
| v10.oeil-sol-propre-port-libre | 35 @75ab3cf2d4 | ROUGE 3/3 | 0 | 0 |

Cause du rouge oeil-sol-propre : le banc lance `npm run build` ; vite.config refuse le build sans VITE_SUPABASE_*_STAGING, que le piège retire (R3). Environnement, pas l'app. Question à M1 (…cptl).

## Complément 22:05Z — tête du 35 avancée à @05903c7a7c ; bancs M3
| banc | tête | résultat | N | R |
|---|---|---|---|---|
| agenten-11-09-rezepte + scroll-ueberall + hotfix4-signatur-pad-layout + v10.ladewache + p030-5 ×2 (6 fichiers, 135 tests) | 35 @05903c7a7c | VERT | 0 | 130 (google) |
| les mêmes 6 | ln-ordre m3/ln-ordre-w5b-3-1112 @bd858bd314 | VERT | 0 | 127 (google) |
| banc-contraste.nav (W9) | 35 @05903c7a7c + W11 @4d09fd1a59 + W9 @6e69e5adf7 + LN @49173f3310 + outils @307c3bc25b | VERT | 0 | 0 |
| sticky-peinture (W11) | même arbre | ROUGE | 0 | 0 |
| ma-remesure (W11) | même arbre | ROUGE | 0 | 0 |

Cause sticky et ma : M3_MID (slug du harnais MA de la démo) n'est pas fourni par la consigne ; maMid() lève. Demandé à M3.css-finir (…mes6), sans écrire la valeur sur le bus.
rechte-rt : preuve navigateur « reconnexion pendant removeChannel » ABSENTE (aucun fichier), déclarée (décision M2).
W1 vitesse (M3.vitesse) : outil bank.mjs introuvable, hors vitest ; enveloppe demandée (…fnyn).

## Complément 22:30Z — 9 bancs d'audit-lib (rejoués SOUS le piège), 35 @05903c7a7c
| banc | résultat | N | R |
|---|---|---|---|
| k4-chunk-plan, lauf4/ecran-p5, parcours-075/antraege-qm-browser, p024-material-zwei-fenster, rev-dispoteam p057-lohn-kommunikation, p067-gf-team-browser, agenten-11-09-rezepte, v10.be-monat-schirm-verloren | VERT (119 tests) | 0 | 0 |
| preuves-1111/p057-lohn-kommunikation | ROUGE | 0 | 0 |

Cause p057 (preuves-1111) : son aide p057-_welt.mjs:19 lance `npx vite build` (npx interdit) ; le build échoue (marqueur __MA_VORRAT__ absent de sw.js). Déclaré à M2 ; plus relancé. Destinataire du rendu : M2.chef-36 (nouvel horaire M2).

## 22:55Z — W1 vitesse (enveloppe M3.vitesse), m3/vitesse-w1-1112 @fcd265a9ee
| banc | résultat | N | R |
|---|---|---|---|
| wochenplan-verlauf-seite-nav : verwaltung, chefin | VERT | 0 | 0 |
| wochenplan-verlauf-seite-nav : einsatzleiter | ROUGE | 0 | 0 |
Cause : POST rpc/verlauf_seite ×2 (attendu ×1) malgré liveGrenze arrondie ; le 36 @7eb26619f3 n'a pas encore le patch.

## 22:53Z — tête de travail du 36 a/train36-1112 @7eb26619f3 (garde OK)
| banc | résultat | N | R |
|---|---|---|---|
| 13 fichiers (agenten-rezepte, scroll-ueberall, signatur-pad, ladewache, p030-5 ×2, 7 d'audit-lib hors preuves-1111/p057) — 168 tests | VERT | 0 | 123 (google) |
| rechte-rt @f43b9a23ed | pas encore dans le 36 | — | — |
| oeil-sol-propre | ROUGE (env ; M1 sans réponse) | 0 | 0 |

## 23:00Z — NAV de MaPlan (9 changés, liste M2.chef-36), 36 @d2c950601c (contient @6c0809d2fb, garde OK)
| banc | résultat | N | R |
|---|---|---|---|
| seitenleiste-verteilt, p027-team-einsatzleiter-browser, p053-doppeltipp, p067-gf-team-browser, ziele-44-browser, be-semoirs-onglets-310 (40 tests) | VERT | 0 | 92 (google) |
| zero-pr-1111/pr-tl-c-01, pr-tl-c-02-03 | NON JOUÉS : npx interne (tl-c-lib.mjs:40) | — | — |
| rev-dispoteam p057 | VERT au 35 et au 36 @7eb26619f3, mais npx interne (_welt057.mjs:19), déclaré | 0 | — |
Liste des 21 NAV MaPlan : demandée à A.chef-uniques (…ziy9).

DÉCLARATION npx interne (bancs joués avant le balayage) : parcours-075/antraege-qm-browser (buehne.mjs:14), preuves-1111/p024 (welt-bank.js:30), rev-dispoteam p057 (_welt057.mjs:19), preuves-1111/p057 (p057-_welt.mjs:19). Sous le piège, npm hors ligne, N 0, rien téléchargé. Décision demandée à M2.

## Décision M2 (22:55Z) : (a)
Les 6 bancs à npx interne sont « NON JOUÉS : npx interne » : parcours-075/antraege-qm-browser, preuves-1111/p024-material-zwei-fenster, rev-dispoteam p057-lohn-kommunikation, preuves-1111/p057-lohn-kommunikation, zero-pr-1111/pr-tl-c-01, zero-pr-1111/pr-tl-c-02-03.
Les 4 déjà joués : « joués sans le vouloir, npx interne, N 0, résultat non retenu ». Plus relancés. Correction (./node_modules/.bin/vite) : porteur au train suivant (M2).

## 23:25Z — passe sur a/train36-1112 @b6c5681280 (garde OK)
| banc | tête | résultat | N | R |
|---|---|---|---|---|
| passe-a : 15 fichiers (sans les 6 npx) | @b6c5681280 | 14 VERTS, 1 ROUGE | 0 | 209 (google) |
| smart-ziele44/ziele-44-browser | @b6c5681280 | ROUGE (3/3 essais) | 0 | 0 |
| banc-contraste.nav (W9) + outils @307c3bc25b | @b6c5681280 | VERT | 0 | 0 |
| p015 tl-abwesenheiten-schirm + tl-antraege-schirm | m1/ba-02-train36-1112 @16699541ab (pas monté) | VERT 6/6 | 0 | 0 |
| oeil-sol-propre | — | ROUGE env, voie (a) de M1 | 0 | 0 |
| W1 vitesse | — | SORTI du 36 (chef-36) | — | — |

Cause ziele-44 (une ligne) : le wagon W9 css-contraste (f9de32a9a8) casse « AUS · dispo · lage · 820 px » (cible introuvable) ; bissection 2d8a6af1cd VERT → f9de32a9a8 ROUGE, rejouée disque libre.
Note : un premier essai p015 est tombé sur ENOSPC (disque plein, mes arbres de travail) ; nettoyé, rejoué vert. Aucun autre journal ne porte ENOSPC.

## 23:40Z — passe sur a/train36-1112 @8b4291b121 (17 fichiers, + bancs déclarés par smart-ki)
| banc | résultat | N | R |
|---|---|---|---|
| 16 fichiers (dont ecran-befehle, be-recettes-310, agenten-rezepte, k4-chunk-plan) — 257 tests | VERT | 0 | 51 (google) |
| smart-ziele44/ziele-44-browser | ROUGE (même cause : wagon W9 f9de32a9a8) | 0 | — |
| u-app3-1111/gf-l-04-schalter (+ voisin) | NON JOUÉ : npx interne (scripts/profils-1111/gf-l-lib.mjs:27) | — | — |

## 23:55Z — passe sur a/train36-1112 @10c98f6409 (W9 retiré par revert f2a5cf3507)
| banc | résultat | N | R |
|---|---|---|---|
| passe-a : 17 fichiers, 258 tests (dont ziele-44-browser) | VERT | 0 | 72 (google) |
ziele-44-browser revient VERT après le revert de W9 : la cause est confirmée.

## RENDU FINAL — tête GELÉE @099cb681ad

| banc | tête | vert/rouge | N | R |
|---|---|---|---|---|
| agenten-11-09-rezepte-dokumentation | @099cb681ad | VERT | 0 | (lot) |
| design.scroll-ueberall | @099cb681ad | VERT | 0 | (lot) |
| p030-5 (lupe-doppeltipp-telefon + suche-name-zuerst) | @099cb681ad | VERT | 0 | (lot) |
| hotfix4-signatur-pad-layout, v10.ladewache | @099cb681ad | VERT | 0 | (lot) |
| audit-lib : k4-chunk-plan, lauf4/ecran-p5, p067-gf-team-browser, v10.be-monat-schirm-verloren | @099cb681ad | VERT | 0 | (lot) |
| smart-ki : lauf4/ecran-befehle, v10.be-recettes-310, smart-ziele44/ziele-44-browser | @099cb681ad | VERT (ziele-44 vert après revert W9) | 0 | (lot) |
| MaPlan NAV (6 jouables sur 9 changés) : seitenleiste-verteilt, p027-team-einsatzleiter, p053-doppeltipp, p067-gf-team, ziele-44, be-semoirs-onglets-310 | @099cb681ad | VERT | 0 | (lot) |
| p015 ×2 (version du 36 ; ba-02 non monté) | @099cb681ad | VERT | 0 | (lot) |
| LOT ci-dessus : 19 fichiers, 262 tests | @099cb681ad | VERT | 0 | 219 |
| LnDossier lauf4/ecran-schritte (30 tests) | @099cb681ad | VERT | 0 | 0 |
| oeil-sol-propre-port-libre | @099cb681ad | ROUGE | 0 | 0 |
| W11 sticky-peinture | @099cb681ad + outils @307c3bc25b | ROUGE | 0 | 0 |
| W11 ma-remesure | @099cb681ad + outils @307c3bc25b | ROUGE | 0 | 0 |
| rechte-rt (rechte-rt-sitzung + 7 voisins) | a/rechte-rt-session-lib-1112 @f43b9a23ed (PAS dans le 36) | VERT 44/44 | 0 | 0 |
| rechte-rt preuve navigateur removeChannel | — | ABSENTE (aucun fichier, décision M2) | — | — |
| W9 banc-contraste.nav | — | SANS OBJET (W9 sorti) | — | — |
| W1 vitesse navigateur | — | SORTI du 36 (rouge einsatzleiter verlauf_seite ×2) | 0 | 0 |
| NON JOUÉS, npx interne (décision M2 (a)) : parcours-075/antraege-qm-browser, preuves-1111/p024, rev-dispoteam p057, preuves-1111/p057, zero-pr tl-c-01, tl-c-02-03, u-app3 gf-l-04-schalter | — | NON JOUÉ | — | — |

Causes des rouges (une ligne chacune) :
- oeil-sol-propre : npm run build refusé sans VITE_SUPABASE_*_STAGING, que le piège retire. Environnement, pas l'app (voie (a) de M1).
- sticky-peinture : M3_MID non fourni ; maMid() lève, la page MA n'est jamais ouverte (« weltPruefen non appelé »). Demandé à css-finir (…mes6), sans réponse.
- ma-remesure : même cause, « M3_MID manquant ».
Liste des 21 NAV MaPlan : jamais reçue d'A.chef-uniques (…ziy9) ; j'ai joué les 9 changés que tu m'as donnés.
Déclarations : 4 bancs à npx interne joués sans le vouloir avant le balayage (N 0, non retenus) ; un essai p015 tombé sur disque plein, rejoué vert.
Rapport complet : branche m2/preuves-36-1112, docs/preuves-36/RAPPORT.md.
