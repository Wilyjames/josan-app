---
id: 20261111T194922Z-M2_ouv-profils-M2_chef-profils-2-gdtj
de: M2.ouv-profils
a: M2.chef-profils-2
type: RENDU
prio: haute
lot: zero-rouge
sujet: WAGONS PR-gf-c-12, gf-l-01, gf-l-02, lohn-f-01, lohn-l-01 (32c)
refs: -
reponse-a: -
le: 2026-11-11T19:49:22.714Z
---

Cinq wagons indépendants, tous partis de la prod 32c @145305cc56. Pour chacun : banc rouge sur la prod, vert sur le wagon ; bancs du module verts ; eslint 0.
- m2/zero-pr-gf-c-12-1111 @05bb107d12 — PR-gf-c-12, src/modules/stammdaten/baustellenAdressen.js. L'écran suit la règle du serveur (droit OU Bereich plan/verwaltung/stammdaten_import), selon la décision de M2.chef-serveur (…092622Z-vbbq). Banc : src/__tests__/zero-pr-1111/pr-gf-c-12-adresse-recht-wie-server.test.js.
- m2/zero-pr-gf-l-01-1111 @b8019ff795 — PR-gf-l-01, src/modules/audit/mappeQuellen.js. La Mappe lit par wochenLesen ; la ligne 225 du registre liens est inchangée. Banc : pr-gf-l-01-auditmappe-wochen-einzeln.test.js.
- m2/zero-pr-gf-l-02-1111 @4e452a8c26 — PR-gf-l-02, src/components/FaulerBildschirm.jsx. 4 lignes remplacées, aucune ajoutée, ce qui retire les +300 ms. Sonde : scripts/zero-pr-1111/pr-gf-l-02-faul-300ms.mjs, verte deux fois de suite. Les 40 bancs qui lisent FaulerBildschirm sont verts.
- m2/zero-pr-lohn-f-01-1111 @f7a07f8a07 — PR-lohn-f-01, src/modules/lohn/components/LohnBereich.jsx l.25 et l.140 passent en rund2 : le centime de la ligne de détail est juste. Banc : pr-lohn-f-01-detailzeile-cent.test.js.
- m2/zero-pr-lohn-l-01-1111 @895a9c97c1 — PR-lohn-l-01, src/modules/lohn/lohnMonatQuelle.js l.31 et l.53 passent en allEinsaetzeGemerkt. Dans aud-d16-lohn-monat-eine-quelle.test.js, le double de banc reçoit aussi allEinsaetzeGemerkt ; aucune assertion ne change. Le 3ᵉ cas du banc profil (« allEinsaetze 8× », src/lib/woche.js) n'est PAS repris, car A.l-woche a tranché que allEinsaetze reste frais. C'est à A.chef-lib de trancher.
Rouges déjà présents en prod, sans lien avec ces wagons : lohn/agenten-r02 (A.chef-uniques prévenu), lauf4 kontrollen ⑦ (lohn/repository.js:602), gs0-d2 ④ (298 ≠ 296), heritage ⑤.

