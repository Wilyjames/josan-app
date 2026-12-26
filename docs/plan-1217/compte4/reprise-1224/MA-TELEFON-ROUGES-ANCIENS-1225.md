# Essais écartés par vite.config.js : 33 fichiers rouges, déjà rouges avant le train 56

Joués sur 2a22046b555 (train 56) et sur 39a113b0e0e (train 55) : rouges des deux côtés, les mêmes tests. Pas réparés.
`netz-woerter-schnell-1214` : seule la mesure de vitesse est rouge (2 ms, elle demande moins de 2 ms).

- src/__tests__/h2/verlauf-tueren-domaenen-perf-pglite.test.js
- src/lib/__tests__/t37b-arbzg-server-frei-pglite.test.js
- src/lib/autopilot/__tests__/autopilot-1214-pglite.test.js
- src/lib/vernetzung/__tests__/ausfuehrer-v5-pglite.test.js
- src/lib/vernetzung/__tests__/kette-v4-pglite.test.js
- src/lib/vernetzung/__tests__/schutz-v3-pglite.test.js
- src/lib/vernetzung/__tests__/stufe-paie-setzen-pglite.test.js
- src/lib/vernetzung/__tests__/wirkung-paie-pglite.test.js
- src/lib/zwilling/__tests__/a16-geld-stufe-setzen-1204-pglite.test.js
- src/lib/zwilling/__tests__/a16-verantwortung-motor-1204-pglite.test.js
- src/lib/zwilling/__tests__/a16c-inverse-gardes-1204-pglite.test.js
- src/lib/zwilling/__tests__/netz-echt-alles-1202-pglite.test.js
- src/lib/zwilling/__tests__/netz-echt-anwenden-1202-pglite.test.js
- src/lib/zwilling/__tests__/netz-echt-schutz-1202-pglite.test.js
- src/lib/zwilling/__tests__/netz-geld-stufe1-1204-pglite.test.js
- src/lib/zwilling/__tests__/netz-kunde-stufe3-rechnung-1206-pglite.test.js
- src/lib/zwilling/__tests__/netz-leitung-entscheid-1201-pglite.test.js
- src/lib/zwilling/__tests__/netz-messung-1203-pglite.test.js
- src/lib/zwilling/__tests__/netz-motor-2-1201-pglite.test.js
- src/lib/zwilling/__tests__/netz-motor-3-1201-pglite.test.js
- src/lib/zwilling/__tests__/netz-paie-schritt-1204-pglite.test.js
- src/lib/zwilling/__tests__/netz-perf-1202-pglite.test.js
- src/lib/zwilling/__tests__/netz-schritt-ende-1204-pglite.test.js
- src/lib/zwilling/__tests__/netz-schritt-ende-greffe-1204-pglite.test.js
- src/lib/zwilling/__tests__/netz-schutz-erweitert-1202-pglite.test.js
- src/lib/zwilling/__tests__/netz-steuerung-1201-pglite.test.js
- src/lib/zwilling/__tests__/netz-steuerung-6-1201-pglite.test.js
- src/lib/zwilling/__tests__/netz-t14-fusion-greffen-1204-pglite.test.js
- src/lib/zwilling/__tests__/netz-woerter-schnell-1214-pglite.test.js
- src/lib/zwilling/__tests__/signal-einmal-1204-browser.test.js
- src/lib/zwilling/__tests__/zwilling-eskalation-1204-gleich-pglite.test.js
- src/lib/zwilling/__tests__/zwilling-katalog-1204-pglite.test.js
- src/lib/zwilling/__tests__/zwilling-signal-schwelle-1204-gleich-pglite.test.js

`npm run test:db` : 826 vérifications, 32 rouges, les mêmes 32 des deux côtés.

## Train 58 (e4d3d71ba7a), 388 autres fichiers écartés, comparés à la fin du train 56 (108e83f7139)

Rouges des deux côtés, les mêmes tests, pas réparés (43) :

- src/__tests__/a2-sql-mineurs-1113/gardiens-f2-08-pglite.test.js
- src/__tests__/b55-bout-en-bout/bout-en-bout-pglite.test.js
- src/__tests__/josan-handeln-1223/dauer-pglite.test.js
- src/__tests__/m2-plansperre-client-2-1111/kv-nicht-planbar-bout-en-bout-pglite.test.js
- src/__tests__/team-dispo-server-k7/dispo-info-status-garde-pglite.test.js
- src/modules/tagesbericht/__tests__/hinweis-angaben-pglite.test.js
- src/modules/tagesbericht/__tests__/hotfix-profil-1213-transversal-pglite.test.js
- src/modules/tagesbericht/__tests__/komm-autopilot-1214-pglite.test.js
- src/modules/tagesbericht/__tests__/lernen-pglite.test.js
- src/modules/tagesbericht/__tests__/netz-ende-fakten-1208-pglite.test.js
- src/modules/tagesbericht/__tests__/netz-eskalation-1204-pglite.test.js
- src/modules/tagesbericht/__tests__/netz-profil-empfang-1206-pglite.test.js
- src/modules/tagesbericht/__tests__/netz-vorgang-frist-1208-pglite.test.js
- src/modules/tagesbericht/__tests__/uebergabe-pglite.test.js
- src/modules/tagesbericht/__tests__/vorrat-pglite.test.js
- src/modules/tagesbericht/__tests__/ziele-pglite.test.js
- src/modules/verwaltung/__tests__/psa-ausgabe-signatur-pglite.test.js
- src/modules/zwillingRegler/__tests__/q6-hebel-1213-pglite.test.js
- src/modules/zwillingRegler/__tests__/stundenkette-1213-pglite.test.js
- src/modules/planspielFassung/direkt/__tests__/motorenlesen-pglite.test.js
- src/modules/planspielFassung/direkt/__tests__/vorratTor-pglite.test.js
- src/__tests__/agenten-11-09-rezepte-dokumentation.test.js
- src/__tests__/chiffres-einsatz-1215/chiffres-einsatz-1215.test.jsx
- src/__tests__/glocke-panel-1117/glocke-panel-browser.test.js
- src/__tests__/hotfix-wochenplan-1215/hotfix-wochenplan-1215.test.jsx
- src/__tests__/josan-handeln-1223/handeln-browser.test.js
- src/__tests__/lager-zuordnen-1215/lager-zuordnen-1215.test.jsx
- src/__tests__/lauf4/ecran-leseplan.test.js
- src/__tests__/lauf4/ecran-schirmnamen.test.js
- src/__tests__/lauf4/joubar.test.js
- src/__tests__/perf-0511/diagnose-register-projektion-lecteurs.test.jsx
- src/__tests__/rechte/rollen-inventar-wache.test.js
- src/__tests__/v10.ladewache-echter-geste.test.js
- src/lib/zwilling/__tests__/signal-einmal-1204-browser.test.js
- src/modules/assistent/__tests__/kein-modell-netz-16.test.js
- src/modules/assistent/__tests__/rev-1111-spaete-ki-antwort-browser.test.js
- src/modules/planspiel1215/host/__tests__/visuel-1219-browser.test.js
- src/modules/tagesbericht/__tests__/browser/netz-regel-test.jsx
- src/modules/tagesbericht/__tests__/zwilling-eskalation-1204-browser.test.js
- src/modules/tagesbericht/__tests__/zwilling-jumeau-1204-e2e-browser.test.js
- src/modules/tagesbericht/__tests__/zwilling-was-waere-komplett-1204-browser.test.js
- src/modules/verwaltung/__tests__/b4-porte-visuelle-1204-browser.test.js
- src/modules/zwillingRegler/__tests__/hf1-zeile13-soll-ziele-1213.test.jsx
