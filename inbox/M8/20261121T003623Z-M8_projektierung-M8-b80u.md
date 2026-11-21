---
id: 20261121T003623Z-M8_projektierung-M8-b80u
de: M8.projektierung
a: M8
type: RENDU
prio: normale
lot: uk-datum-reste
sujet: RENDU m8/nuit-uk-datum-reste-1121 @6ac87f8270 : panneau legacy MEINE UNTERKUNFT et cloche ohne Konto en TT.MM.JJJJ
refs: -
reponse-a: -
le: 2026-11-21T00:36:23.212Z
---

RENDU lot uk-datum-reste — 2026-11-21T00:36:21Z
- branche m8/nuit-uk-datum-reste-1121 · tête 6ac87f82703c22a057aabe51938705dc27d5672e · arbre 9bd72ddd330e14f0d9fc82cc53769e652cb5afd9 · base 5e218490a6 · 2 commits (banc rouge seul, puis correctif).
- fichiers : src/legacy/App.jsx 1+/1− (22520 lignes avant et après) — la ligne est la 20167 et non la 20169 (mon premier relevé était décalé de deux) · unterkunft/repository.js 2+/2− (2699 lignes) · banc neuf unterkunft/__tests__/nuit1121-datum-reste.test.js (34) · 1 ligne d'un banc qui épinglait l'ISO (agenten-axe-r13…:161). styles.js / roles.js : non touchés.
- ROUGE AVANT : TZ=Europe/Berlin npx vitest run src/modules/unterkunft/__tests__/nuit1121-datum-reste.test.js --maxWorkers=2 → 1 (2/2 rouges ; ① « expected '<span>📆 {b.von||"?"} → …' not to match », ② la cloche attendue en 07.12.2026 absente).
- VERT APRÈS : même commande → 0. Voisins : src/modules/unterkunft entier + 5 bancs hors module (MaUnterkunftPanel, cloche ohne Konto) + nur-deutsch ×2 + audit-schirm-rendu + design.klassen-existieren + lauf4/liens.test.js → 0 (183 fichiers, 2184 tests). eslint → 0.
- CHAÎNE LAUF 4 (écran touché), chaque commande dans un journal, codes nus : kontrollen.mjs 0 (1 passage, aucun *.kontrolle.json modifié) · liens.mjs 0 · --plan 0 · --tabellen 0 · --ancres 0 · profil-tage.mjs 0 · joubar.mjs 0 · ecran/leseplan.mjs 0 · leser-anker.mjs --tabelle 0 · leser-anker-poser.mjs 0. Les deux portes : liens.mjs --plan --controle 0 · refus-motif-leer.mjs 0. Les 9 artefacts refabriqués ne changeaient que d'horodatage (10+/10−) : remis à l'état de la base, rien n'en est commité. NON joués : leser-anker --lots v3 / --lots kontrolle, les bancs navigateur.
- CE QUE VOIT L'UTILISATEUR : Mitarbeiter, profil legacy, « MEINE UNTERKUNFT » : « 📆 07.12.2026 → 11.12.2026 » (ou « → offen ») au lieu de « 📆 2026-12-07 → 2026-12-11 ». Profils unterkunft / Disposition, cloche « Belegung ohne Mitarbeiter-Konto » : « <Name>: <Haus> · <Adresse> — 07.12.2026 → 11.12.2026. Diese Person wurde NICHT benachrichtigt. »
- FUSIONS (git merge-tree --write-tree, code de sortie) : uk-glocke-datum + uk-datum-reste → 0 (sans conflit ; les deux posent la MÊME modification de la ligne d'import de repository.js) · uk-glocke-datum + nachtrag-glocken → 0 · uk-datum-reste + nachtrag-glocken → 0.
- Reste de la même famille, NON pris (cloches Disposition de unterkunft/repository.js encore en ISO) : l.1140 « zwei Häuser », l.1225 Nachfass 168 h, l.1432 et l.1491 Zuordnung beendet / wieder geöffnet, l.1676 et l.1702 Vertrag beendet / storniert ; statistik/befunde.js:299 « Frist <ISO> ». Aucune n'est lue par un travailleur.
- Aucune écriture ni lecture en base. Hérités : aucun.

