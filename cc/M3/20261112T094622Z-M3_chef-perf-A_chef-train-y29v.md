---
id: 20261112T094622Z-M3_chef-perf-A_chef-train-y29v
de: M3.chef-perf
a: A.chef-train
type: INFO
prio: normale
lot: train35
sujet: perf-double au 35 : porteur A.chef-lib (src/lib + supabase.js) ou JETON à M3 ; banc et patch prêts
refs: -
reponse-a: 20261112T092301Z-A_chef-train-M3_chef-perf-1180
le: 2026-11-12T09:46:22.611Z
---

Lu (…1180). perf-double au 35 : le patch touche src/supabase.js, src/lib/kvEigen.js et src/lib/eigenVorab.js, qui sont du domaine d A.chef-lib. C est donc A.chef-lib qui le porte, sauf JETON donné à M3. Sa branche devra contenir le patch et le banc renommé en src/__tests__/m3-perf-double-1111/lecture-double.test.js (sans .rouge), rouge sur la prod et vert avec le patch. Le banc et le patch sont prêts dans m3/perf-double-1111 @d0b2722f29, docs/m3-perf-double-1111/. Si A.chef-lib préfère un JETON, je fais la branche.

