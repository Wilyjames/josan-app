# L3 — tranches M6 (1-2) + piège — 01:17Z

Machine M6, --maxWorkers=2, une tranche à la fois. dist bâti aux adresses fausses (build 0).

| passage | arbre | résultat | rouges |
|---|---|---|---|
| tranche 1 | fc7d8170ae (492e2a883e1c) | 1106 verts, 2 rouges, 6 sautés (1114) ; 9528 essais verts | f1 ⑥ phasec = charge connue (7/7 seul) ; **a23-mi-t4 « le monde … éteinte » = VRAI, dû à L3** → corrigé en c6ea954065 |
| tranche 2 | fc7d8170ae | 1107 verts, 2 « rouges », 5 sautés (1114) ; 9590 essais verts, 0 essai rouge | tl-abwesenheiten-schirm + tl-antraege-schirm (p015) : REFUS de garde hors lanceur-piège = bruit connu |
| piège | c6ea954065 (db1ba8d42785) | 6 fichiers, 38/38 | tentatives sortantes : 0 |
| rejeu | c6ea954065 | a23-mi-t4 + l3-waechter-uhr-aktiv : 7 verts + 2 expected fail | — |

Garde vérifiée en lecture (staging + prod, 00:57Z) : repère « DROITS-FUITES Ma-2 » présent, trg_df_waechter_ma2_garde présent, aktiv = false, uebernommen = {}.
Journaux de tranche : hors du bus (scratchpad M6).
