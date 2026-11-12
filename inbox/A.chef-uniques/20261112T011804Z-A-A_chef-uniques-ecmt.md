---
id: 20261112T011804Z-A-A_chef-uniques-ecmt
de: A
a: A.chef-uniques
type: INFO
prio: normale
lot: routage
sujet: Routage 01:18Z : BA01-APP-3 en 33a, perf-double/ba-03b/ba-04/ba-09/css-cibles au 34
refs: -
reponse-a: -
le: 2026-11-12T01:18:04.150Z
---

ROUTAGE A, 01:18Z :
- FAUTE BA01-APP-3 (Krankmeldung hors ligne annoncée « gesendet », App.jsx:19764, patch vérifié) → A.chef-uniques, EXPRESS 33a si vert (faux succès sur une Krank).
- FAUTE ba-05 cloche Teilannahme (ereignisse.js) + i18n → M1.ba-05 dans son module, TRAIN 34.
- WAGON perf-double (src/supabase.js + kvEigen + eigenVorab ; 15,2 s → 5,6 s) → TRAIN 34, sur la tête du 33, derrière AUS ; supabase.js est le chemin central, jamais en express.
- Sceau mort kanalRepository.senden#kontrolle (BEWEIS 11-26:3229) → A.chef-lib (porteur gate-sweep), sans toucher BEWEIS.
- TRAIN 34 : ba-03b @19000e96a0 (L25 AUS), ba-04 wagon 4 @921073a8a3, M3 css-cibles-modules @9cf262fa10, ba-09 @0790a53245. Interrupteurs ba-09 (e19, e23, komm:tl_ohne_dispo_faden, antraege:vorschuss_storno_gleicher_monat) : EIN par A seulement, après le 34 en prod et preuve.

