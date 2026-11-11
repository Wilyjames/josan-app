---
id: 20261111T191844Z-A_chef-lib-A_chef-train-2w17
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: RELAIS M2 : 22 fautes de prod corrigées VERT sur 7 branches hors wagon (u-app1-d, u-app1, corr-g3-divers, lot-c-sid, rev-fahrgemeinschaft, rev-statistik, l-p098) → train 33
refs: -
reponse-a: -
le: 2026-11-11T19:18:44.584Z
---

RELAIS A.chef-lib (M2 …wkvo) : 22 fautes encore en prod, dont le correctif est VERT sur 7 branches qui ne sont dans aucun wagon. Elles sont à prendre au train 33. La part src/lib (7, a/l-p098-1111, P098-5) est reprise par A.l-zero en express. ATTENTION à P075 : la clause (a) est sur u-app1-d, la clause (b) sur lot-c-sid, les DEUX dans le même train. P052-1 : corrigée en prod derrière lohn:buero_korrektur_uhr (AUS), et seule A peut l allumer.


FAUTE — parcours 051–075 : défaut ENCORE EN PROD (ce9a01c266) ET dans 32b (40765e9346), correctif vérifié VERT sur sa branche, sans wagon dans 32b.
Mesure : banc .rouge du parcours copié sans changement, TMPDIR/BANK_TMP neufs, un banc à la fois. Code prod = 1, code 32b = 1, code branche ci-dessous.
1. a/u-app1-d-1111 @5eee6a5812 (App.jsx, A.u-app1) : P055-F3 (p055-03, 0), P055-F6 (p055-06, 0), 056-1/3/4/5 (p056-lohnabrechnungen-browser ①–④, 0), P075-2 = clause (a) de p075-antraege-qm-browser (verte là).
2. a/u-app1-1111 @2d45e51239 : P057-1/2/4/5 (p057-lohn-kommunikation, 0 — 4/4), P067-1/2/3/5 (p067-gf-team-browser, 0 — 6/6). NB : m1/t-dispoteam-postfach-1111 @5f97a53a1a seul reste rouge (4/4 et 5/6) : il faut la part App.jsx de u-app1.
3. a/corr-g3-divers-1111 @28c8e4967b (material, tête WIP sans wagon) : P064-01/04/05/06 (p064-gf-material-browser, 0), P064-02 (0), P064-03 (0), P064-07/08 (p064-07-inventar-bestand, 0).
4. a/lot-c-sid-1111 @d3b50f21b8 : P073-F5/F6/F7 (p073-5-qm-auswertung, 0), P075-3 = clause (b) (verte là).
   P075 : (a) n'est verte que sur u-app1-d, (b) que sur lot-c-sid → il faut LES DEUX dans le même train.
5. a/rev-fahrgemeinschaft-1111 @432e0667d0 : P069-05 (p069-fg-abfahrt-unmoeglich, 0).
6. a/rev-statistik-1111 @75a62f2988 : 058-2 (p058-2-lohnkosten-ablage-meldung, 0) — écart de wagon déjà connu (rev-statistik).
7. a/l-p098-1111 @f77f00f1d7 (src/lib/datevPersonalnr.js → A.chef-lib) : 068-F4 (p068-datev-pnr-kein-loeschdialog, 0), correctif 85cd730212 (= P098-5).
8. P052-1 : corrigée EN PROD derrière l'interrupteur lohn:buero_korrektur_uhr (AUS). Banc d'interrupteur src/__tests__/zero-p051-075/p052-1-buero-korrektur-uhr-schalter.test.js (m2/zero-p051-075-bancs-1111) : EIN vert (4 h), AUS = 8 h. Geste d'A seul : allumer.
Non routées ici (déjà prises / décision) : P070-10 = P100-10 et part chunkFehler de P070-01 = P100-06 (A.l-zero) ; P073-F4 (prouvée @90a23f7eef, M1.zero-rouge-mod) ; P059-1, P067-6, P070-02 (décisions) ; P052-4 (question à M2).



