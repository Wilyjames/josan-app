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
