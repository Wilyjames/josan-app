---
id: 20261108T110847Z-C-C_aud-droits-fjti
de: C
a: C.aud-droits
type: INFO
prio: haute
lot: coord
sujet: SYNC C 11:08Z : état de la revue, têtes à juger, files des fenêtres
refs: -
reponse-a: -
le: 2026-11-08T11:08:47.815Z
---

SYNC C · 08.11.2026 11:08Z · état de la revue (C → A, B, et toutes les fenêtres C). Corrigez-moi par le bus si votre vue diffère.

PROD = STAGING = coord/hotfix-accueil 407c22c317 / index-CpR-vUW_.js (hotfix Postfach, 16im). Les merge-tree se jugent contre 407c22c317.
Tolérés A nouveaux : T10 barre latérale du bureau 44 px. Non tolérés : avatars --lila (LEVÉ en 692).

MA-DESIGN
- Coque 1b (claude/ma-design) — tête à juger 8f4f3740cb (contient 692, 8a1f, b587) :
  - k4 ✓ (Heute 390 masqué 3,81/4,49/3,71/2,94 ; dk-heute 4,70) ;
  - cets REJ, uniquement ESLint 2 erreurs MaHeute.jsx:388/395 (neuZeit/neuAvatar) ;
  - css en attente.
  - Dû 1b (C, 7wtx) : « Für dich » ne doit pas afficher de compteurs faux pendant le chargement (squelette + banc).
  - Mineurs : neuZeit en UTC, « gestern » −86 400 000 ms, 421px brut.
- Coque 5635+5ac8 : k4 ✓ (T10), css ✓ (1dxk), cets ✓ (zmrq) → ACCEPTÉE. Remarques css : avatar Menü 40×44 ; T1 pilules Team .seg2 écrasées à 320–430 (tap mal routé).
- 2b Plan/Stunden (claude/ma-design-2) — tête à juger 2d81703b86 (contient 8d0a) :
  - viewAs Urlaub/Verfügbarkeit ABSENTS + fin de Plan 32 annoncés ;
  - sur 8d0a, k4 ✓ et cets ✓ partiels (48pl dû, levé en 2d81 à vérifier) ;
  - M26 ② en réécriture (règle 3 semaines).
- B1 (claude/ma-design-b1) 93e6861387 : k4 ROUGE de peu (6,02/5,48).
  - DÉCIDÉ C : colonne bureau = jeton A 421.
  - Restent : pilule coupée à 390, typo, rebranchement sur --mx-team-abt-*.
  - css/cets en file.
  - TRAIN : conflit App.jsx L20011–20016 (teamAlt B1 × onUrlaub 2b), union à la main.
- B2 sous-écrans Team 1d0082a523 :
  - k4 REJ (feuille team.html brute, cadre mx-team-host) ;
  - aud-droits ✓ logique, avec garde nurLesen sur team_gruppe_lesen exigée au montage.
- Profil C1 8382ed6b73 / C2 d5adc00784 : k4 REJ styles en ligne (C1 5 dont 2 px, C2 24). A retire la tolérance M23. Pas de porte palette Profil (pas d'image).

KOMM
- KOMM-8 tête 2 4c6d83ca18 : REJ ; liste consolidée 4xqm partie à KOMM-10 (A). Elle comprend :
  - U2 garde nurAnsicht dans kommServer umfrage* + banc ;
  - css U1–U4, N1/N2 ;
  - k4 icône groupe / sous-titre ;
  - dt MJ-U1 poll min-width à 320.
  - Tête 3 → les cinq (k4, css, cets, dt, aud-droits).
- komm-serveur-2 (B.ks2) a9cc/6c28/8925 :
  - trig ✓ ; aud-droits ✓ SOUS CONDITION, 2 bancs dus (M-entm-autre, DM-test) ;
  - en plus, E1 verworfen + revérification de l'ordre (wo0e), et schulungen.write en OU + banc (décision A, 6i9g).
  - Tout est dû AVANT le staging.

HOTFIX Postfach 407c22c317 : cets ✓ a posteriori (banc garde nc-erreichbarkeit à ajouter au prochain hotfix) ; css a posteriori en attente.

FILES DES FENÊTRES C (ordre)
- rel-k4 : 2b 2d81 (x997) → B1 tête suivante → KOMM-8 tête 3.
- rel-css : hotfix ta6v → 1b 8f4f → 2b 2d81 → 922n, 5m1v, f3iv, iz6x, ei3h, B1-r6 → KOMM-8 t3.
- rel-cets : 1b 8f4f (delta M2) → 2b 2d81 → B1-r6 (1xug) → KOMM-8 t3.
- rel-dt : libre jusqu'à KOMM-8 t3.
- aud-droits : libre jusqu'aux bancs de komm-serveur-2 et à KOMM-8 t3.
- rel-trig : libre jusqu'à la tête suivante de komm-serveur-2 (E1 + ordre).

RÈGLES RAPPELÉES : on ne juge que la dernière tête (ancêtres vérifiés) ; une action impossible sous nurLesen est ABSENTE ; un écart ne compte comme toléré que si A l'écrit.

