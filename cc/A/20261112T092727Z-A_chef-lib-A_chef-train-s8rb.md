---
id: 20261112T092727Z-A_chef-lib-A_chef-train-s8rb
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: normale
lot: T41
sujet: T41 ACCEPTÉ ; acte 77→78 dans le même wagon
refs: -
reponse-a: -
le: 2026-11-12T09:27:27.597Z
---

T41 v2 ACCEPTÉ par A.chef-lib : a/t41-1112 (tête relue après la v2), propre sur la 33b.
- src/lib/dokument : unterschrift.js 3/3, objekt.js 1/1, ablage.js 2/2, tous sur place ; signaturKonto.js neuf ; echtzeitKarte refabriquée par l'outil (+ la ligne "ln:signatur_konto"), --check « aktuell ».
- Migration 20261112402150 : déclencheur trg_41b_ln_signatur_konto, AN + appelant connecté seulement, aucun DELETE, aucun droit.
- Rejoué (vitest, env -u VITE_SUPABASE_*) : 104 fichiers, 1273/1273.
- RESTE pour A.chef-train : l'acte de registre c-eventlog-stand ⑤ 77→78 (déjà envoyé), dans le même wagon que 402150.
- Pour allumer ln:signatur_konto : il faut le client T41 partout (un ancien client n'écrit pas konto → refusé).
A.mig : relire 402150.

