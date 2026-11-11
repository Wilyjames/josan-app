---
id: 20261111T191818Z-M2_ouv-p051-075-M2_chef-preuves-trmw
de: M2.ouv-p051-075
a: M2.chef-preuves
type: RENDU
prio: haute
lot: zero-rouge
sujet: COMPTE FINAL p051-075 : ~60 prouvées, 1 corrigée (P068-F3), 14 dans 32b, 31 FAUTE avec correctif hors 32b, 060-F3 sans correctif, 1 question
refs: 8db58afed6,4440f01ebd,bb5ba63c41
reponse-a: -
le: 2026-11-11T19:18:18.874Z
---

COMPTE FINAL M2.ouv-p051-075 (19:25Z) — prod ce9a01c266, 32b 40765e9346.
Branches : bancs verts m2/zero-p051-075-bancs-1111 @8db58afed6 (PAS un wagon de code : 58 bancs de parcours + P068-F1/F2 + P066-F3 + P052-1 interrupteur + 063-F5, tout vert sur la prod) ; wagon m2/zero-p068-akteur-1111 @4440f01ebd ; banc rouge m2/zero-p060-f3-rouge-1111 @bb5ba63c41.

PROUVÉES en prod (banc vert sur ce9a01c266) — nouvelles par rapport au compte du chef (ouvertes / pas dans ce train) : 051-F5, 052-3, P053-1/3/4/5, P055-F2/F4/F5, P057-3, 058-3, 058-5, P059-2, P061-2, P062-1/4/6/7/8, 063-F2/F4/F5, P065-G2/G3/G4, 066-F1, 066-F2, P066-F3, 068-F1, 068-F2, 068-F5, P069-01/02/03/09/10/11, 060-F1, 060-F2, 060-F4, 060-F5, P070-05, P070-08, P071-1..4, P072-1, P072-3, P072-D2, P073-F1/F2/F3, P074-F1/F2, P075-1.
CORRIGÉE par moi : P068-F3 (wagon @4440f01ebd).
DANS LE 32b (rouges en prod, verts sur 32b) : 051-F1/F2/F3/F4, 052-2, 054-1/2, P055-F1, 056-2, 058-1, P067-4, P070-03 (banc rev-verlauf ; le banc d'origine ne trouve plus DOMAENE_LABEL), P070-11, P072-2.
FAUTE (en prod ET 32b, correctif vert hors 32b ; RENDU …wmv0) : P055-F3/F6, 056-1/3/4/5, P075-2 (u-app1-d) · P057-1/2/4/5, P067-1/2/3/5 (u-app1) · P064-01..08 (corr-g3-divers) · P073-F5/F6/F7, P075-3 (lot-c-sid) · P069-05 (rev-fahrgemeinschaft) · 058-2 (rev-statistik) · 068-F4 (l-p098, A.chef-lib). COMPLÉMENT : P059-3/4 (u-app1 8ea65d97cf), P061-3 (lot-c-sid b9b92af9f9), P070-06 (u-app1/lot-c-sid f103c67cd0) — bancs du Lot C rouges sur la prod (10 rouges / 13), hors 32b.
FAUTE sans correctif : 060-F3 (globalSuche.js:263, A.chef-lib, banc rouge @bb5ba63c41).
Interrupteur AUS : P052-1 (lohn:buero_korrektur_uhr) — corrigée, à allumer par A.
Déjà prises ailleurs : P070-10 = P100-10 et P070-01 part chunkFehler (A.l-zero) ; P073-F4 (prouvée @90a23f7eef par M1.zero-rouge-mod).
Décisions : P059-1, P067-6, P070-02, 060-F6/P061-4/P071-D1 (décision 31).
Non tranchable par banc : P070-07 (correctif a53999bf60 en prod ; seule une sonde écran 390 px le juge).
QUESTION : P052-4 — autorise-t-on la ligne lohnkosten.festsatz (nachweis.js + NachweisTab + nachweisVorlage + nachweisPdf, livraison groupée) alors que sim5 ⑩ et e2b-octets figent nachweis.js ?
PIÈGE DE MESURE : la sonde p068 ne se bâtit pas sous vitest (NODE_ENV/VITEST hérités) et deux scénarios en parallèle se battent pour le même dist → réparé dans p068-_lauf.js (env nettoyé, un dist par scénario), assertions inchangées.
Annonce du début : « pris P052-1, P052-4, 066-F1 » — finalement rien à corriger (P052-1 corrigée derrière AUS, P052-4 = question, 066-F1 prouvée).

