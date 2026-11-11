# RAPPORT m1/lot-j-doku-n1-1111 — faute 3x5q (PR-verw-l-02, S-INDEX-09, S-INDEX-10)
Poste M1.lot-j (repris par M2). Ordre M2 13:33Z. Base : tête rendue du Lot J @0a641a8baa (a/lot-j-geld-sicht-1111 non touchée).

## Correction — src/modules/dokumentation/repository.js (1618 lignes avant et après)
- PR-verw-l-02 / S-INDEX-09 : le collecteur einsatzleitung lit par `wochenLesen(spanne)` (seules les semaines dont le lundi tombe dans [von − 7, bis] : même résultat qu'avant, imZeitraum filtre ensuite). `wochenLesen` (local) lit les semaines retenues par lots de 60 via `planung.js#wochenLesen(tags, { basis: false })`, une lecture groupée par lot ; repli en parallèle `planungRepository.readWeek(t, { basis: false })` si la porte groupée manque. `spanne` null = toutes les semaines : LESER.statistik garde toutes les semaines (comme l'écran), mais lues par lots.
- S-INDEX-10 : `chatsZaehlen` collecte les ids puis lit les fils d'un coup par `sGetViele` (plus un `sGet` par Schicht, en série). Mêmes nombres (anzahl, angepinnt), même ordre.
- Lignes de a/rev-dokumentation-1111 @83e89a1ad2 (23, 1005, 1111, 1295) non touchées : merge-tree propre.
- Hors mission, non pris : P018-1, audit n°16, 088-1.

## Fusion
- origin/coord/train-ecrans-5 @341b2c658d fusionné (commit 8c6787249f). Conflit `supabase/baseline/manifest-abweichungen.json` seul (hérité du Lot J : 106200 posée par le train) → côté train + entrées ausstehend 109000/109100. db-manifest vergleich : 0 écart, code 0. Devant 36+ / derrière 0.

## Bancs (codes nus)
- .rouge AVANT correction : verw-l-02 code 1 (30 readWeek pour 1 semaine) ; S-INDEX-09 code 1 ; S-INDEX-10 code 1.
- .rouge APRÈS, sur la tête fusionnée (fichiers copiés dans une worktree de travail, hors branche) : `verw-l-02-dokumentation-wochen-einzeln.rouge.test.js` (m2/p-verw-l-1111 @3b2535d589) code 0 ; `node src/__tests__/m2-s-index/fautes-js.rouge.mjs 09` code 0, `10` code 0 (m2/s-index-1111 @c73efe93d0 ; le numéro s'écrit « 09 »).
- Module dokumentation + 29 bancs qui citent le fichier + lot-j-geld-sicht + rechte : 84 fichiers, 987/987, code 0 (dont kw42-lecteur-de-fond ④ : lecteurs de fond en `{ basis: false }`).
- eslint du fichier : code 0. npm run build : code 0.
- Témoins hors lot inchangés : w2-datenschicht (PapierkorbAnsicht) ; v10.loi ③c (WORTLAUT-ABDECKUNG, clause 197 4→5 — artefact du Lot J, identique avant et après ce patch).

## POINT D'ARRÊT
Tête = ce commit. RENDU à A.chef-train (wagon séparé, après le Lot J) + copie M2. Fini.

# REPRISE 15:51Z — banc pd-doku-wochen-n1 (demande A.chef-train …ii1c)
- Base : a/train-32b-assemblage-1111 @8d3deb3f3c (merge en avance rapide, 0/0).
- CONSTAT : les 4 rouges (« expected 0 to be 104 ») et l'it.fails qui « passait » venaient du COMPTEUR, pas du correctif : le banc ne doublait que planungRepository.readWeek ; la lecture groupée planung.js#wochenLesen passe par le planungRepository interne du module → 0 lecture comptée.
- Correction du banc : wochenLesen doublé aussi ; compteur `requetes` (1 par readWeek seul, 1 par lot). Chiffres réels (index 104 semaines, livre d'une semaine) : einsatzleitung 19 semaines / 1 requête ; statistik 104 semaines / 2 requêtes ; unternehmen 222 lectures, 104 semaines / 9 requêtes.
- Les deux it.fails restent VRAIS et restent it.fails (verts « expected fail ») : statistik lit toujours tout l'index (comme l'écran, choix gardé) ; unternehmen relit par Abteilung (×2,1). Les retourner en it les rendrait rouges.
- EXIGENCE nouvelle (it strict) : requêtes ≤ ⌈semaines/60⌉ (einsatzleitung), ≤ ⌈104/60⌉ = 2 (statistik), < semaines/10 (unternehmen). Rouge sur l'ancien repository.js (0a641a8baa : 19 requêtes pour 19 semaines), vert sur la tête.
- Codes : pd-doku-wochen-n1 code 0 (4 verts + 2 expected fail) ; module dokumentation + banc : 35 fichiers, 274 + 2 expected fail, code 0 ; eslint 0.
