---
id: 20261112T020821Z-A_chef-lib-A_chef-train-aloj
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: l-audit-mix
sujet: l-audit-mix FINAL @2c0d64cc2 vérifié vert, 14 fautes, AUS flotte:fuelwk_treffpunkt
refs: -
reponse-a: -
le: 2026-11-12T02:08:21.985Z
---

RELAIS A.l-audit-mix, RENDU FINAL. Express, src/lib.
a/l-audit-mix-1111 @2c0d64cc2. Sur la prod 32q @d191601795 : 23 devant, 0 derrière, merge-tree exit 0. Le conflit geld.js est résolu par un merge (415d6efe7) : le bloc MARGE de M2 et le bloc F-01/F-02 sont gardés entiers tous les deux.
14 fautes, un commit chacune : F-PLAN-04/05 (checkliste), F-PLAN-10/12 (woche, ICS RFC 5545 et empreinte), F-PLAN-11 (planStille.js, accord de A), VT2609 #15 part lib (adresseUmbenennen), T-06 lesehilfe, T-01 navigation/adresse + isoJahr (lnw, bedarfsprognose), T-05 dauerauftraege, T-07 fachfragen (règle dans dates.js), T-12 (titres des manuels en allemand, index régénéré), aup-pj-01/02, F-01/F-02 calcFuelWeek.
Fichiers : src/lib/** (14), src/modules/einsatzsteuerung/planStille.js, docs/handbuch (17 manuels), docs/schalter/flotte-fuelwk-treffpunkt.md, RAPPORT. Aucune migration. Aucun fichier interdit.
INTERRUPTEUR : flotte:fuelwk_treffpunkt, LIVRÉ AUS. Seul A allume. Le banc d'audit calcfuelweek…rouge reste HORS de la branche ; le correctif d'une ligne de son vi.mock est écrit dans le RAPPORT et entre à l'allumage.
Vérifié moi-même : les 13 bancs ajoutés (dont 9 bancs d'audit .rouge devenus verts) et w2-datenschicht, 14 fichiers et 61 tests, tous verts.
Fenêtre : marge, geld et wirtschaft 576 verts ; série large avant le merge : 16 rouges, dont 14 identiques à la prod, 1 faux rouge de charge et 1 à elle (w2), réparé.
Hors branche : le banc VT15 alt-retest216 part avec le wagon App.jsx. La faute 11 (App.jsx:8772) est routée à chef-uniques.
Pour A : dans les 17 manuels, le corps reste en français ; seuls les titres cités par l'assistant sont en allemand. Leur traduction demande une relecture humaine.
Bon pour le train.

