# C2-DEFAUTS-ESSAI-N (lot interne I72, COORDINATION 2) — défauts et bases de SENS-ESSAI-N.md

19.12.2026. Branche `reprise/c2-sens-essai-n-1219`, à la suite de C2-SENS-ESSAI-N (I67). Elle part de l'essai
ESSAI-N-PLUS @ `7e0e41d19a` (pose n `d740a110be` + intégration c2). Classement d'origine : `docs/plan-1217/audit/SENS-ESSAI-N.md`.
Aucun fichier de paie ouvert. Aucun fichier épinglé touché. Aucune garde affaiblie (aucune exclusion, aucun seuil relâché).
Aucune base n'a été réécrite à la main.

## (1) Les 4 vrais défauts

| n° | banc | correction c2 | reste pour le compte 1 (patch dans ce dossier) | avant → après (UTC et Berlin) |
|---|---|---|---|---|
| 3 | pilot-173-174 | `pilot/plan.js` SCHLUESSEL : 4 clés (pilot_p3, neuberechnen, kontinuitaet_experte, zugang_c1), chacune avec phase et profil | `1-fiches-profil-compte1.patch` : ligne **Profil** dans concept-v2-parallel-1218.md et concept-v2-vertraege-echt-1218.md (fiches REPRISE). Ce 2e défaut était masqué par le 1er | 1 rouge → 1 rouge (compte 1) ; avec le patch 1 : 17/17 |
| 4 | c2-fichen pruefen | 4 fiches c2 complétées : « App identisch (unverändert) » ×3, ligne DB ×1 (ressource-rueckkehr) | `2-fiche-bestaetigung-rueckweg-compte1.patch` : Rückweg de concept-v2-bestaetigung-verantwortlich-1219.md (version REPRISE) | 5 fiches en défaut → 1 (compte 1) ; avec le patch 2 : « 0 mit Mängeln » |
| 7 | sicht-1218 ④ « une seule porte » | aucune possible seule : la porte doit vivre dans `anschluss/` (zone compte 1) | `3-porte-zwilling-sicht-compte1.patch` : `anschluss/zwillingTor.js` (ré-export SEUL de lauf, anzeigeEcht, segmentText, montagVon : mêmes objets) + inscription dans LAUF_LESER + `zwilling/reel.js` (c2) et `zwilling/echt.js` (compte 1) importent la porte + banc `zwilling-tor-1219` (même sortie : `toBe` sur chaque export) | 16/17 → avec le patch 3 : 17/17 ; 22 bancs (sicht, zwilling-tor, 20 bancs zwilling) verts en UTC et en Berlin |
| 17 | doublon-strategie | `_zwillingEchtP.js` refait sur `zwilling/echt.js` actuel (lundi lu en heure de Berlin par `montagVon` d'anschluss/echt.js, fix 3482bb771c) + 4 cas « même lundi » contre `reelWelt.js wochenGelesen` (c2). `src/lib/woche.js` jamais ouvert | — | 10/11 → 15/15 |

Moteurs aktiviert : non touchés.

## (2) Les 9 « bases à mettre à jour » — chaque écart prouvé, puis base mise à jour par le moyen du banc

Lots acceptés cités : pose n `d740a110be` (compte 1, POSE-N-LISTE) ; intégration c2 PRÊT 6 `3fe2e0148c` ; C2-ROUGES-BASE
`ad4ec5687a` (PRÊT, ligne 204) ; C2-ZUGANG-C1 PRÊT F41 `0e97524152` (ligne 159) ; ESSAI-N-PLUS PRÊT reprise 2 `830bb310fd`
(ligne 249) pour les fusions de l'essai.

| n° | banc | écart trouvé | origine (commit ⊂ lot accepté) | mise à jour | avant → après |
|---|---|---|---|---|---|
| 8 | montages-c2-1219 ④ | 4 hôtes au-delà de 4 lignes (pas seulement V2LageKopf : aussi V2Krise, V2LageVoll, QuellenBand) | 16 commits, tous ⊂ pose n, intégration PRÊT 6, rouges-base ou F41 | dans l'essai : mesure du montage LUI-MÊME (7c62bc90a8^→7c62bc90a8), même limite ≤ 4 et même motif ; chaque porte toujours présente ; tout autre commit sur les hôtes doit être ⊂ un lot accepté (vérifié par git dans le banc) | 7/8 → 8/8 |
| 9 | liste-karte-1219 ② | rendu AUS : `data-v2l-gesamt` ; style en ligne de la Kette | a131179421 NULL-STATT-0 (pose n) ; 2d20470384 ZUGANG-C1 (F41) | dans l'essai : base = l'hôte ACTUEL moins les seuls ajouts de cb5839e187 (calculés depuis son diff, chacun trouvé une fois) ; commits de l'hôte vérifiés acceptés | 8/9 → 9/9 |
| 10 | liste-karte-1219-chromium ③ | cible 40 px < 2.75rem | 7e1546c436 C2-ROUGES-BASE (e) : les cibles 2.75rem de la Lage sont derrière `concept:v2_zugang_1219` | la carte AN du banc allume aussi `concept:v2_zugang_1219` ; la règle 2.75rem est la même | 2/4 → 4/4 |
| 11 | warum-dossier-aus-1218 | `<style>` : `.v2e-knopf[aria-disabled="true"]` (+33 octets partout, rien d'autre) | 76a0f941e5 (pose m, ⊂ pose n) | `WARUM_DOSSIER_AUS_DUMP=1` | 1/4 → 4/4 |
| 12 | chiffres-einsatz-1215 ② | App.jsx : 3 lignes complétées | R7-FIX fix:wochenplan_gleichzeitig_1218 (aa71efdabb, c1a4d12f35, 7c9d345f77 ⊂ pose n, n°25) | même moyen que F16 dans ce banc : retirer EXACTEMENT les 3 morceaux ; base cea39e9d30 inchangée | 19/20 → 20/20 |
| 13 | paie-garde-graphe-1219 | fautif contre pose-1217-l : `week-einsaetze-gemerkt.test.js → woche.js` (banc compte 1) | VITESSE lot 2 3ee73f59fe/9be91d4ae5 ⊂ pose n | base = pose n `d740a110be` quand elle est dans l'arbre ; liste de paie et cas connu inchangés, aucune exclusion | 4/5 → 5/5 (« aucune chaîne fautive contre d740a110be ») |
| 14 | zugang-1219 ① | stil.js : une règle (`aria-disabled`) ; lage/stil.js identique | 76a0f941e5 (⊂ pose n) | ce complément retiré exactement, le reste = base 975579de5c | 6/7 → 7/7 |
| 15 | zugang-c1-aus-1219 ① | 4 empreintes : `aria-disabled` (+33) et `data-v2l-gesamt` (+19) ; longueurs vérifiées | 76a0f941e5, a131179421 (⊂ pose n) | `ZC1_AUS_SCHREIBEN=1` (rendus comparés en HTML sur 0e97524152 avant écriture) | 3/4 → 4/4 |
| 16 | inverse-reel-1219 | V2Vergleich : 2 lignes complétées (import + appel), aucune ajoutée | 9b206245ab QUELLEN K4 (⊂ pose n) | ces 2 morceaux retirés exactement, base cd213afdae inchangée | 19/20 → 20/20 |

Aucun écart sans PRÊT n'a été trouvé : aucun « vrai défaut » caché parmi les 9.

## Fenêtre voisine I70 (C2-CORRIGE-DELTA-N)
`reprise/c2-corrige-delta-n-1219` n'existe pas sur origin (fetch : « couldn't find remote ref »). PilotBranche, graph.js et
Kontinuitaet.jsx n'ont pas été touchés ici.

## BESOIN COMPTE 1
Patchs 1, 2, 3 de ce dossier (`git apply --check` OK sur la branche). Le patch 3 touche `anschluss/` (zone compte 1) et
`zwilling/echt.js` (fenêtre P) ; il contient aussi la ligne c2 de `zwilling/reel.js`, qui ne peut pas partir seule.
