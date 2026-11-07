# PREUVE-lohn-mineurs-T1 — coord/lohn-mineurs @ f60869b84 (première relecture, remplace lohn-ouverts retirée)

Relecteur adverse C.rel-lohn, 07.11.2026. Arbre jugé : fusion f60869b84 + prod origin/coord/hotfix-accueil 9af5ce11f (merge-tree rc 0) = d9f3c09e2 (local, non poussé).

## VERDICT : REJETÉ (f60869b84) — 1 Bloquant (paie, banc vert sur la prod → rouge). Les 2 bloquants de cfc21c8bb sont FERMÉS.

## Rejeu des bloquants de cfc21c8bb
- B1 L-D7 : `lot-c/eigen-lesen-schnell-pglite` VERT (20 rôles) sur la fusion. Fermé.
- B2 m1 : S5 (Eintritt 15.02 + Austritt 14.06) = 8 j ; S6 (sans Eintritt, Austritt 31.08) ≥ 20 j (24). Fermé : le compte se fait par mois d'emploi (Beschäftigungsmonat) depuis l'Eintritt.

## Identité et portes
- patch-id --stable c704f61a2..f60869b84 = 2d6e27174b7607968dd0c0ff87e46a2ab359f2f4 (annoncé : conforme).
- merge-tree rc 0 : prod 9af5ce11f, paie-reelle-prod 82484c68e, k3/deploy-t24d, lohn-buero-t25, lohn-droits-t25.
- Une seule migration lohnfreigabe : 20261107155100 (20261107190100 absente). Une ligne eigen_spec et une ligne lesematrix, comme state:bueroabschluss. Aucune role_permissions ni policy.
- Invariants (fusion) : App.jsx 22520, roles.js 1901, styles.js 21440.
- liens.mjs --plan --controle 0 ; refus-motif-leer 0 sur 7869 ; ESLint 0 (fichiers touchés + App.jsx) ; build prod 0.
- Wortlaut n°560 : absent de cette branche (lot B.paie). m6 s'appuie sur KONFORMITAET 04.11 ; même règle que n°560 ① (portée par lohn-ouverts 184835a19, à reprendre par B.paie comme annoncé dans efo2). Mineur documentaire.

## Bancs (fusion, maxWorkers 3)
lohn/__tests__ (mineurs, audit, racine) + rel-paie + lot-c + g6 + kern-eigen-wache + lib/__tests__ + statistik : 797 fichiers, 8520 verts, 2 rouges :
- wache1-jede-tabelle : rouge aussi sur la prod → préexistant.
- **lohn/__tests__/r35-g1-zeilen-ergeben-gesamt.test.js** : VERT sur la prod 9af5ce11f (8/8), ROUGE sur f60869b84 seul (1/8). m11 change `nachweisVorlage.js:174-176` (deux taux → deux lignes Grundlohn), mais l'écran `NachweisTab.jsx:418-419` garde UNE ligne avec un seul taux (`n.lohnkosten.grundlohn.satz`) : avec deux taux, Menge × Stunden ≠ Summe à l'écran. L'invariant G1 « l'écran imprime la même ligne que le PDF » est rompu.

## Mutants (8 + 3 rejeux)
N2 paie sans Vorlauf : tué · N5 Feiertag compté dans les jours ouvrés : tué · N7 Wartezeit +29 : tué · N6 kvEigen sans lohnfreigabe : survit au banc ld7, tué par w4-kv-eigen-adapter.
Survivants des bancs du lot (code juste, couverture) :
- N1 double compte ÜZ (`-max(0,vor-ref)` retiré) : survit à m6-uez-je-tag ET à m6-geld ; tué par la sonde S7 (06–16 + 17–20).
- N3 mois civils au lieu des mois d'emploi : survit à m1-urlaub-anteilig ; tué par la sonde S5.
- N4 arrondi toujours vers le haut (§5 Abs. 2) : survit à m1-urlaub-anteilig.

## Sondes (sondes/sonde-rel-lohn-ouverts.test.js, 4/4 vertes sur la fusion)
S1 3+3+4 h → 2 h = 10 € (paie = Nachweis = DATEV) · S5 8 j · S6 ≥ 20 j · S7 Σ − 8 h une seule fois.
