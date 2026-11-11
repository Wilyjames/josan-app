# PROFILS 1111 — Geschäftsführung / Admin, axe F (fonction + CSS) — M2.p-gf-f

Rôles du banc : `p-rolle-chefin@bank.test` (Geschäftsführung), `p-rolle-master@bank.test` (Administrator) — src/lib/roles.js.
Arbre mesuré : candidate du train 30 @2a8b95bc09. Local seulement (build de prod, monde PGlite, Chromium, réseau coupé hors 127.0.0.1, TZ=UTC).
Outils : `scripts/profils-1111/gf-f-lib.mjs` (harnais + sonde CSS), `gf-f-balayage.mjs` (tous les écrans du menu),
`gf-f-tableaux-hauteur.mjs` (tableaux à hauteur bornée, Wortlaut l.187), bancs `gf-f-*.rouge.mjs`.

## 1. Balayage CSS (passage 1) — 399 ouvertures
2 rôles × 3 tailles × 66/67 écrans. 0 débordement de page, 0 élément hors écran, 0 tableau large sans cadre qui défile.
Fautes : PR-gf-f-01 (champs < 16 px au téléphone, = PR-tl-f-01), PR-gf-f-02 (boutons de période bruts, Lohn-Monat), PR-gf-f-03 (texte en slate2, = PR-tl-f-02).

## 2. Fonction, écran par écran (passage 1)
(à remplir au fil du passage)
- master 1440, 67 écrans : menu, onglets, retour/avant — 0 erreur de l'app (gf-f-fonction.mjs).
- Rechargement → accueil : voulu (startAnsicht.js, Inhaber 05.11).
- CANDIDAT : seed.sql:160-162 rend rechte.write à GF + Teamleiter (voir RAPPORT).
