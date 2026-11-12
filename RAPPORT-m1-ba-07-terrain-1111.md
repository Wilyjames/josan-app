# RAPPORT m1/ba-07-terrain-1111 — gestes terrain Geschäftsführung (M1.ba-07, 12.11.2026)
Base : prod express 32p @a6d314d568. Banc local (build + monde PGlite), données inventées. Aucun code source modifié sur cette branche.
Suite de m1/ba-07-gf-1111 (wagon F1 F2 F4, A squashera les anciennes signatures).

| Geste (terrain → GF) | Saisi | Vu par la GF | Verdict |
|---|---|---|---|
| Plein de carburant sur Karlsruhe Gbf (MA demande 16.11, Kraftstoff valide) | 25,00 € | Rentabilität Monat/Jahr Kraftstoff 25,00 € ; CSV `…;25,00;…` ; Kosten 2.440,60 €, Marge 59,6 % (comptes justes) | MARCHE (passage d'hier, train 32j) |
| Heures (Ist) : MA saisit 19:30–05:00 pour le 10.11 | 9:30 brut | Le MA voit « wird geprüft » mais Stunden affiche encore « Ist fehlt 8:00 ». Rien ne bouge côté GF tant que la Dispo n'a pas validé (voulu). | PARTIEL (attente de validation, voulu) |
| Lohn d'une Schicht validée (09.11, Ist 10:57) | paie 226,81 € | GF 234,80 € (Rentabilité + CSV) | FAUX → F8 URGENT à A.chef-lib + M1.ba-03 |
| Lohn des Schichten non confirmées | paie : 17 × « vorläufig » | sur 32j : Lohn 0 €, « Grün 100 % », sans alarme | FAUX → F7, PRIS par A.chef-lib (express 33a) : à rejouer dès l'annonce |
| Confirmation d'une Schicht future (16.11) | — | +146,25 € au Lohn de novembre côté GF ; la paie ne la compte qu'après la Schicht | voulu (lohnPforte : le coût planifié reste visible) |
| Lage / Bilanz / Dossier | — | Lage : avis « Pflicht nicht gedeckt … Karlsruhe Gbf », pas de montant ; Bilanz = « ce que Josan a évité », pas de montant ; Zahlen-Cockpit : Lohnbuchhaltung 7.180,40 → 7.336,41 € après confirmation du 16.11 | rien à comparer en euros, cohérent |

F6 (Entscheidungsfeld, clé brute « dokumente ») renvoyée à M1.ba-02 (porteur koordination ; M1.r31 archivée).

## F9 — l'Ist à côté du plan (décision M1 23:27Z)
`src/modules/statistik/istStunden.js` (pur, affichage seul) + banc `ba07-06-monat-ist-neben-plan.test.js` : rouge (module absent) puis 3 verts. Patch MonatView (App.jsx) testé en local puis retiré, collé dans la FAUTE BA07-F9 à A.u-app1 (bus 20261111T234933Z…). Résultat avec le patch : « Dorian Hellmann 2 15:30 18:57 · 1× Plan » en 1440, 820 et 390, 0 erreur. WAGON EXPRESS à A (bus 20261111T234936Z…).

## Rejeu F7 / F8 (12.11, banc local sur prod 32q + a/ba07-05-lohn-vorlaeufig-1111 + a/l-audit-lohn-3-1111)
- F8 : MARCHE. GF 234,81 € « inkl. VMA 8,00 € » = 226,81 € de la paie + 8,00 € de VMA ; CSV « davon VMA ».
- F7 : PARTIEL. Le statut dit « Unvollständig · vorläufig » (plus de Grün 100 %) ; l'alarme « n Schichten nicht bestätigt » reste muette pour Karlsruhe.
- 477-7.3 : commit e10e47c7cd poussé, non rendu (attend a/l-refus-8-1111 en prod, et kontoId dans le kontext des trois hôtes d'App.jsx).

## POINT D'ARRÊT
Fini. F7 rejoué (PARTIEL, reste l'alarme), F8 MARCHE. En attente : l-refus-8 en prod pour rendre 477-7.3.
