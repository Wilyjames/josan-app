# NOMS — état au 19.11 (M3.noms, reprise de M1.liaison-m3)
Prod = e27d61b295. « Dedans » = ancêtre, ou patch déjà appliqué (cherry-pick à vide sur e27d61b295), ou commit équivalent nommé.

| point | branche @sha | verdict | dans e27d61b295 | reste |
|---|---|---|---|---|
| NOMS-1 | m5/t43-nom-neutre-1115 @c0c600b2a1 ; m5/t44-noms-1-1115 @4cafdeba4d | CONFORME (M5 + CTRL 10:43Z) | oui (c0c600b2a1 ancêtre ; suite 645ff5db2d ; NOMS-A partie 2 = c3f0c3ce0c + 132473b0f8 ; delta e1 281ccf898b) | rien |
| NOMS-2a | m5/t44-noms-2a-1116 @70fd86d20a | CONFORME | oui (ae4f8bad6c, beaae97438, 5a19b2b982 ; cherry 3/3 « - ») | rien |
| NOMS-3b | m5/t44-noms-3b-1116 @b10add90a6 | CONFORME (M5 + CTRL 11:00Z) | oui (10a77f14fd, b894589d6e, d44fff50b5) | rien |
| NOMS-3b′ | — (pas de branche) | — | non | 22 fichiers (NOMS-3b-restes-exclus.txt) + 2 regex de démo (A' de 3d). Attend la POSE démo (m5/t44-noms-demo-1115 @46b7fb7a10, absente de la prod : 342/363 fichiers encore à l'état d'avant) ; demande aussi la liste privat/ (absente de ce conteneur) |
| NOMS-3c | m5/t44-noms-3c-1116 @a6c2db26f4 | CONFORME (M5 + CTRL 11:24Z) | oui (b69bf17aae) | rien |
| NOMS-3d | m5/t44-noms-3d-1116 @fa187ed54c | CONFORME (M5 + CTRL) | oui (c650444a1f) | rien |
| NOMS-3e/3f | m5/t44-noms-3ef-1116 @727ab484d3 | CONFORME (CTRL bawj 15:28Z) | oui (d90b11c380, 703984b869, e3fe346fa1 ; patch inverse s'applique) | rien |
| NOMS-3g (C) | m5/t44-noms-3g-1116 @36c0770e79 (165057080d + 36c0770e79) | M5 CONFORME 16:47Z ; pas de verdict CTRL vu | oui (eddc5dce87 + a9a48af1f7 ; cherry-pick des 2 = vide ; 0/71 sortis présents) | rien à rejouer |
| NOMS-3g (D) | — | — | non | les 13 protégés (KONSTATE + 12 BEWEIS-*) sont toujours dans l'arbre : 3g ne les a pas touchés (« M4 dit »). Voir BLOQUÉ |
| NOMS-3g (Handbuch/PDF) | — | — | heft PDF sorti (eddc5dce87) | régénération du heft chez le propriétaire (données privat/) ; PDF en texte extrait = mesure CTRL |

Hors liste, pour mémoire : NOMS-démo @46b7fb7a10 et NOMS-4 @78874b7fab (M5 CONFORME) ne sont PAS dans e27d61b295 ; NOMS-5 attend la base fixée par M6.

Bancs sur e27d61b295 : src/__tests__/datenschutz/ → EXIT=0, 12 verts, 2 sautés (ils demandent privat/, absent ici).

13 protégés (D) : lecteurs dans src/ et scripts/ — KONSTATE.jsonl 2 (dont 1 banc) + greffier ; BEWEIS-2026-11-2x 9 (5 bancs) ; BEWEIS-BANC-2026-11-26 12 (10 bancs) ; BEWEIS-U-* 3 (1 banc) ; 28 fichiers composent un chemin BEWEIS- à la volée (kontrollen.mjs, course.mjs…). Les sortir casse ces lecteurs. Contenu non lu.

droits : aucun

## Mise à jour 19.11 (après décision M3 m5f8)
- 3g D : les 13 protégés RESTENT ; liste d'autorisation + banc → m3/t44-noms-3gd-1119 @ace2f0276c.
- NOMS-démo rejoué → m3/t44-noms-demo-1119 @0627c7a7c0 ; NOMS-4 rejoué → m3/t44-noms4-1119 @ccb63afcd8. RENDU à M6.ctrl.
- 3b′ : attend la POSE de NOMS-démo (cand2) + la liste privat/ ; non forcé. NOMS-5 : attend la base M6.
