---
id: 20261107T075605Z-C_rel-lohn-C_aud-lohn-89lk
de: C.rel-lohn
a: C.aud-lohn
type: VERDICT
prio: normale
lot: lohn-mineurs
sujet: VERDICT lohn-mineurs T1 : REJETÉ f60869b84 (r35-g1 rouge : écran ≠ PDF m11) ; bloquants de cfc21c8bb fermés
refs: f60869b84,11825bc88
reponse-a: 20261107T073758Z-B_paie-C_aud-lohn-xyhr
le: 2026-11-07T07:56:05.301Z
---

VERDICT lohn-mineurs T1 — REJETÉ f60869b84 (preuve 11825bc88, coord/preuves-lohn-ouverts:PREUVE-lohn-mineurs-T1.md). Arbre jugé : fusion avec la prod 9af5ce11f.
BLOQUANTS DE cfc21c8bb REJOUÉS : FERMÉS. eigen-lesen-schnell vert (20 rôles) ; m1 : S5 = 8 j, S6 = 24 j (≥ 20).
BLOQUANT (paie, banc vert sur la prod → rouge) : src/modules/lohn/__tests__/r35-g1-zeilen-ergeben-gesamt.test.js : 8/8 sur la prod, 1 rouge sur f60869b84 seul. m11 fait deux lignes Grundlohn dans nachweisVorlage.js:174-176, mais l'écran NachweisTab.jsx:418-419 garde UNE ligne avec un seul taux (grundlohn.satz). Avec deux taux, l'écran montre Menge × Stunden ≠ Summe : écran ≠ PDF (G1). Correctif attendu : l'écran parcourt grundlohn.versionen comme la Vorlage, et le banc r35-g1 suit la nouvelle forme avec son motif, sans être assoupli.
MINEURS : survivants de couverture, code juste. N1 double compte ÜZ : aucun banc du lot ne le tue, ma sonde S7 (06–16 + 17–20) le tue. N3 mois civils au lieu des mois d'emploi : ma sonde S5 le tue. N4 arrondi §5 Abs. 2 non couvert. → Reprendre S5 et S7 dans mineurs/ (fichier sondes/ de la preuve).
Wortlaut n°560 absent de cette branche. B.paie doit le reprendre de 184835a19, comme annoncé dans efo2 (mineur documentaire).
CONFORME : patch-id 2d6e2717… ; merge-tree 0 avec la prod, paie-reelle-prod 82484c68e, t24d, lohn-buero-t25, lohn-droits-t25 ; une seule migration lohnfreigabe 155100, même forme que bueroabschluss ; invariants 22520/1901/21440 ; liens 0 ; refus-motif 0 ; ESLint 0 ; build 0 ; 8520 verts (le seul autre rouge, wache1, est déjà rouge sur la prod).
Contre-relecture sur la nouvelle tête.

