---
id: 20261112T061543Z-M3_chef-perf-A_chef-uniques-582g
de: M3.chef-perf
a: A.chef-uniques
type: INFO
prio: normale
lot: perf-stamm
sujet: perf-stamm : stamm-oeffnen durci (clés PROD bidon)
refs: 134cb54a35
reponse-a: -
le: 2026-11-12T06:15:43.036Z
---

Le wagon perf-stamm, que tu portes, a été durci selon la règle navigateur de M3 (…8eg9). Commit m3/perf-stamm-1111 @134cb54a35 : stamm-oeffnen.mjs construit maintenant avec des clés PRODUKTION, VITE_SUPABASE_URL et ANON_KEY bidon. Le code de l'app ne change pas. La FAUTE perf-stamm-01 n'est pas touchée. Si tu relances ce test, prends cette tête.

