# BANCS SANS FILTRE DE PAIE — 19.12.2026 (V2-RACCORD, compte 2, 10:13Z)

Pour la fenêtre C (via COORD2). Méthode : 165 bancs lancés chacun seul sous `paie-garde.wache.mjs` (C, c-paie-scripts-1219),
UTC et Europe/Berlin, sur reprise/raccord-signaletor-barrel-1219 puis sur l'essai 3bacf4b2ad (résultats IDENTIQUES).
Est « sans filtre » un banc dont la wache refuse une lecture **faite par le code du banc lui-même** (readFileSync/readdir dans
le fichier de test, pas un import de l'app). Le nom du fichier de paie refusé est donné par la wache ; rien n'a été lu.
Cause commune : filtre sensible à la casse (/lohn/ sans i) → LohnAusgleichHinweis.jsx et maLohnSicht.js passent.

## A. Confirmés par la wache (lecture refusée dans le banc)

| banc | ligne (pile wache) | fichier refusé | état |
|---|---|---|---|
| src/__tests__/c2-cycles/_graphe.js (cycles-scenes-1219) | 96 | maLohnSicht.js | **CORRIGÉ RACCORD** 796a85c336 (/i + maLohnSicht), 9/9 UTC+Berlin |
| scripts/v10/lauf4/leser-anker-poser.mjs (quellenBaum, banc leser-anker-poser) | 114 | (tout src/) | **CORRIGÉ RACCORD** e6bbf65603 (PAIE_NAME /i avant lecture), 21/21 |
| src/modules/v2/propagation/__tests__/audit12-1219.test.js | 34 | LohnAusgleichHinweis.jsx | à C |
| src/__tests__/perf-0511/diagnose-register-projektion-lecteurs.test.jsx (lauf) | 1785 | LohnAusgleichHinweis.jsx | à C (signalé par B) |
| src/modules/v2/ansicht/ergebnis/__tests__/ergebnis-1218.test.jsx | 47 | LohnAusgleichHinweis.jsx | à C |
| src/__tests__/quellen-factice/factice-erreichbar-1219.test.js (lies) | 28 | maLohnSicht.js | à C |
| src/modules/v2/zeit/__tests__/maxalter-1219.test.js (gehe) | 91 | LohnAusgleichHinweis.jsx | à C |
| src/modules/v2/zeit/__tests__/neuberechnen-1219.test.js (lauf) | 134 | LohnAusgleichHinweis.jsx | à C |
| src/modules/v2/zeit/__tests__/zeit-audit13-1219.test.js (lauf) | 100 | LohnAusgleichHinweis.jsx | à C |
| src/modules/v2/zeit/__tests__/zeit.test.js (lauf) | 346 | LohnAusgleichHinweis.jsx | à C |
| src/modules/planspiel1215/host/pupitre/__tests__/pupitre-1217.test.jsx | 44 (readFileSync de toutes les migrations) | — | signalé par B, NON lancé → PLANSPIEL-3 |

## B. Refus au CHARGEMENT (import de l'app, pas un défaut de filtre) — 81 bancs, mêmes refus sur l'essai

lohnKontoProfile.js via src/lib/roles.js (61), refonte/lohn.js via src/styles/refonte/index.js (11), woche.js (4, dont
ba11-e1 et p92-index17 par import), lohnEinstellungenWirkung.js via urlaubRegel.js (2), autres (3). Les 3 vi.mock par nom
+ refonte/lohn.js lèvent les premiers refus, mais woche.js suit (exports inconnus, non bouchonnable sans lecture) :
**NON PROUVÉ** sous la wache. À trancher par C (bouchon woche ou opt-in).

## C. Candidats statiques (parcours de src/ sans motif lohn/PAIE dans le texte du banc) : 64, NON vérifiés

- src/__tests__/abmelden-nur-dieses-geraet.test.js
- src/__tests__/agenten-datumfeld.test.jsx
- src/__tests__/anrufen/anrufen-glocke-teilen-garde.test.js
- src/__tests__/audit-knopf-ohne-grund.test.js
- src/__tests__/charte4b.sweep-29-09.test.js
- src/__tests__/design.klassen-existieren.test.js
- src/__tests__/design.kontrast-kopfzeile.test.js
- src/__tests__/design.sektionen-koerper.test.js
- src/__tests__/interaktion.backup-portee.test.js
- src/__tests__/interaktion.cloche-tous-profils.test.js
- src/__tests__/interaktion.repository-surface.test.js
- src/__tests__/komm-zeitfeld.test.jsx
- src/__tests__/lauf4/heritage.test.js
- src/__tests__/m2-t17/t17-preuve-ein-profils-pglite.test.js
- src/__tests__/m8-demo-akte-semis-1122/hors-demo-inchange-1122.test.js
- src/__tests__/mobil-a/replis-statique.test.js
- src/__tests__/n145-eine-zusage-nennt-ihre-tat.test.js
- src/__tests__/n340-zwei-fragen-eine-nummer.test.js
- src/__tests__/p0.design-premium.test.js
- src/__tests__/parcours-040-1111/p040-02-chemins-client.test.js
- src/__tests__/perf-0311/diagnose-register.test.js
- src/__tests__/perf-0511/diagnose-register-projektion-lecteurs.test.jsx
- src/__tests__/q10-sombre-a11y-1213.test.js
- src/__tests__/r34-lese-aufrufe-pglite.test.js
- src/__tests__/r355-css-kommentare-build.test.js
- src/__tests__/rappels-push/push-einladung-team-m1.test.js
- src/__tests__/t36/importe-aufgeloest.test.js
- src/__tests__/team-dispo-server-k7/dispo-info-status-garde-pglite.test.js
- src/__tests__/umzug-d5/d5-schreibstellen.test.js
- src/__tests__/umzug-u3/kaskade-journal-schreib-zeile-pglite.test.js
- src/__tests__/umzug-u3/notifv2-schreib-zeile-pglite.test.js
- src/__tests__/umzug-u3/praesenz-schreib-zeile-pglite.test.js
- src/__tests__/umzug-u6/d6-schreibstellen.test.js
- src/__tests__/umzug/u1-eventlog-schreib-zeile-pglite.test.js
- src/__tests__/v10.ladewache-echter-geste.test.js
- src/__tests__/vt10f/g8/vt10f-client-update-und-kein-jetzt-senden.test.js
- src/__tests__/w4/q-seed-patch02-ohne-prod-wirkung.test.js
- src/__tests__/w4/r35-feld-waechter.test.js
- src/components/__tests__/m9-zahlfeld-vorher-exakt.test.jsx
- src/data/__tests__/r35-direkte-lesungen-gebuendelt.test.js
- src/lib/__tests__/a2-droits-03/verdienst-eigen-leer.test.js
- src/lib/__tests__/r35-archiv-nur-auf-abruf.test.js
- src/lib/__tests__/stammdaten.test.js
- src/lib/__tests__/wortlaut-374-der-tag-ohne-uhrzeit.test.js
- src/lib/tutorial/__tests__/kapitel-chaque-phrase-affichee-a-ses-cinq-langues.test.js
- src/lib/tutorial/__tests__/lauf4-k16-tutorial-integriert.test.js
- src/modules/dispoteam/__tests__/audit2-f2-kein-nacktes-lazy.test.jsx
- src/modules/dispoteam/__tests__/komm-rubriken.test.js
- src/modules/kraftstoff/__tests__/t04-porte-kraftstoff.test.js
- src/modules/material/__tests__/le-motif-dune-entorse-au-plan-ne-sinvente-pas.test.js
- src/modules/material/__tests__/n147-storno-ruft-die-echte-aktion.test.js
- src/modules/material/__tests__/n148-ein-fehlschlag-laesst-sich-melden.test.js
- src/modules/notifications/__tests__/r34-glocken-ohne-geste-inventar.test.js
- src/modules/projekte/__tests__/b3-cache-projekte-zwei-formen-1204.test.jsx
- src/modules/pwa/__tests__/e5-app-komplett.test.js
- src/modules/tagesbericht/__tests__/m9-stamm-echt.test.js
- src/modules/tutorial/__tests__/t33-ein-kapitel-je-domaene.test.js
- src/modules/v2/ansicht/__tests__/audit-04-05-1219.test.jsx
- src/modules/v2/personal/__tests__/antwort-wirkung-1219.test.js
- src/modules/v2/szenario/__tests__/arbeit11.test.js
- src/modules/v2/zeit/__tests__/maxalter-1219.test.js
- src/modules/zeitbefund/__tests__/z5-le-jour-vient-de-l-hote.test.js
- src/modules/zwillingRegler/__tests__/hotfix-regler-1213.test.jsx
- src/modules/zwillingRegler/__tests__/zwilling-keine-zyklen-1213.test.js
